'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ShieldCheck,
  Check,
  Phone,
  Star,
  Mail,
  Award,
  KeyRound,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { BookstayLogo } from '@/components/BookstayLogo';

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';
  const redirectTo = /^\/(?![\/\\])/.test(redirect) ? redirect : '/';
  const googleReturn = searchParams.get('oauth') === 'google';
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [method, setMethod] = useState<'phone' | 'email'>('phone');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  function finishLogin(accessToken: string) {
    // Let the sync request finish even if the guest navigates immediately.
    void fetch('/api/sign-in-sync', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
      keepalive: true,
    }).catch(() => {
      // A sync failure does not invalidate the Supabase session.
    });
    setSuccess(true);
    router.replace(redirectTo);
  }

  useEffect(() => {
    if (!googleReturn) return;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      if (!data.session) {
        setError('Google sign-in did not complete. Please try again.');
        return;
      }
      finishLogin(data.session.access_token);
    });
    return () => { active = false; };
  // Run once on the Google redirect.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [googleReturn]);

  const handleSendOtp = async (event?: React.FormEvent) => {
    event?.preventDefault();
    setError('');
    const digits = phoneNumber.replace(/[^0-9]/g, '');
    const phone = digits.length === 10 ? '+91' + digits : '+' + digits;
    if (method === 'phone' && !/^\+91[0-9]{10}$/.test(phone)) {
      setError('Enter a 10-digit Indian mobile number.');
      return;
    }
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp(method === 'phone' ? { phone } : { email: email.trim() });
      if (error) throw error;
      setPhoneNumber(phone);
      setOtp('');
      setOtpSent(true);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not send the code.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.verifyOtp(method === 'phone'
        ? { phone: phoneNumber, token: otp, type: 'sms' }
        : { email: email.trim(), token: otp, type: 'email' });
      if (error || !data.session) throw error ?? new Error('Could not verify the code.');
      finishLogin(data.session.access_token);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not verify the code.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAlternateLogin = async (provider: 'google' | 'email') => {
    setError('');
    if (provider === 'email') {
      setMethod(method === 'email' ? 'phone' : 'email');
      setOtpSent(false);
      setOtp('');
      return;
    }
    const callback = new URL('/login', window.location.origin);
    callback.searchParams.set('oauth', 'google');
    callback.searchParams.set('redirect', redirectTo);
    const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: callback.toString() } });
    if (error) setError(error.message);
  };

  return (
    <div className="login-page-root">
      {/* NAVBAR */}
      <header className="prop-navbar">
        <div className="prop-navbar-inner">
          <div className="prop-nav-left">
            <Link href="/" className="prop-back-link">
              <ArrowLeft size={16} />
              <span className="header-label-full">Back to Bookstay</span><span className="header-label-short">Home</span>
            </Link>
          </div>

          <Link href="/" className="prop-brand" aria-label="Bookstay home">
            <BookstayLogo variant="dark" height={52} />
          </Link>

          <div className="prop-nav-right">
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="login-main-container">
        <div className="login-split-card">
          {/* ==============================
              LEFT SIDE: WELCOME BRANDING
             ============================== */}
          <div className="login-welcome-side">
            <div className="login-welcome-content">
              <h1>Welcome to <br />Bookstay</h1>
              <p>
                Sign in to save your favourite stays, manage bookings and plan your Maharashtra getaway.
              </p>

              <div className="login-welcome-perks">
                <div className="login-perk-item">
                  <div className="login-perk-icon">
                    <Award size={18} />
                  </div>
                  <div>
                    <strong>24/7 Dedicated Concierge</strong>
                    <span>Help with your stay and Maharashtra getaway</span>
                  </div>
                </div>

                <div className="login-perk-item">
                  <div className="login-perk-icon">
                    <Star size={18} />
                  </div>
                  <div>
                    <strong>Member-Only Rates</strong>
                    <span>Save up to 15% on luxury villa bookings</span>
                  </div>
                </div>

                <div className="login-perk-item">
                  <div className="login-perk-icon">
                    <ShieldCheck size={18} />
                  </div>
                  <div>
                    <strong>100% Verified Properties</strong>
                    <span>Every estate personally hand-inspected</span>
                  </div>
                </div>
              </div>

              <div className="login-welcome-quote">
                <p>Stays and sightseeing across Maharashtra.</p>
                <span>— The Bookstay way</span>
              </div>
            </div>
          </div>

          {/* ==============================
              RIGHT SIDE: PHONE + OTP LOGIN
             ============================== */}
          <div className="login-form-side">
            <div className="login-form-inner">
              {success ? (
                <div className="login-success-state">
                  <div className="success-icon-badge">
                    <Check size={32} />
                  </div>
                  <h3>Welcome Back!</h3>
                  <p>Redirecting you to your luxury experience…</p>
                </div>
              ) : (
                <>
                  <div className="login-form-header">
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '10px' }}>
                      <BookstayLogo variant="dark" height={64} />
                    </div>
                    <h2>Sign In to Bookstay</h2>
                    <p>{method === 'email' ? 'Enter your email address to receive a one-time code.' : 'Enter your mobile number to receive a one-time code.'}</p>
                  </div>

                  {error && <p role="alert">{error}</p>}
                  {!otpSent ? (
                    /* STEP 1: Enter Phone Number */
                    <form onSubmit={handleSendOtp} className="login-actual-form">
                      <div className="form-field">
                        <label htmlFor="signin-address">{method === 'email' ? 'Email address' : 'Mobile number'}</label>
                        <div className="input-with-icon">
                          {method === 'email' ? <Mail size={16} className="input-icon" aria-hidden="true" /> : <Phone size={16} className="input-icon" aria-hidden="true" />}
                          <input
                            id="signin-address"
                            type={method === 'email' ? 'email' : 'tel'}
                            autoComplete={method === 'email' ? 'email' : 'tel'}
                            placeholder={method === 'email' ? 'you@example.com' : '+91 98765 43210'}
                            value={method === 'email' ? email : phoneNumber}
                            onChange={event => method === 'email' ? setEmail(event.target.value) : setPhoneNumber(event.target.value)}
                            required
                            autoFocus
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="prop-confirm-reservation-btn login-submit-btn"
                        disabled={isLoading}
                      >
                        {method === 'email' ? <Mail size={17} aria-hidden="true" /> : <Phone size={17} aria-hidden="true" />}
                        <span>{isLoading ? 'Sending OTP…' : 'Send OTP'}</span>
                      </button>
                    </form>
                  ) : (
                    /* STEP 2: Enter OTP */
                    <form onSubmit={handleVerifyOtp} className="login-actual-form">
                      <div className="otp-sent-notice">
                        <Check size={14} />
                        <span>OTP sent to <strong>{method === 'email' ? email : phoneNumber}</strong></span>
                        <button
                          type="button"
                          className="otp-change-btn"
                          onClick={() => { setOtpSent(false); setOtp(''); }}
                        >
                          Change
                        </button>
                      </div>

                      <div className="form-field">
                        <label>Enter 6-Digit OTP</label>
                        <div className="input-with-icon">
                          <KeyRound size={16} className="input-icon" />
                          <input
                            type="text"
                            inputMode="numeric"
                            placeholder="• • • • • •"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            required
                            maxLength={6}
                            autoFocus
                            className="otp-input-field"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="prop-confirm-reservation-btn login-submit-btn"
                        disabled={isLoading || otp.length !== 6}
                      >
                        <Check size={17} />
                        <span>{isLoading ? 'Verifying…' : 'Verify & Sign In'}</span>
                      </button>

                      <button
                        type="button"
                        className="resend-otp-btn"
                        disabled={isLoading} onClick={() => void handleSendOtp()}
                      >
                        Didn&apos;t receive the code? <strong>Resend OTP</strong>
                      </button>
                    </form>
                  )}

                  {/* DIVIDER */}
                  <div className="login-divider-row">
                    <span>or sign in with</span>
                  </div>

                  {/* ALTERNATE SIGN-IN OPTIONS */}
                  <div className="alt-signin-row">
                    <button
                      type="button"
                      className="alt-signin-btn"
                      onClick={() => handleAlternateLogin('google')}
                      disabled={isLoading}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" fill="#4285F4"/>
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.96 10.96 0 001 12c0 1.77.42 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                      </svg>
                      <span>Google</span>
                    </button>

                    <button
                      type="button"
                      className="alt-signin-btn"
                      onClick={() => handleAlternateLogin('email')}
                      disabled={isLoading}
                    >
                      {method === 'email' ? <Phone size={18} aria-hidden="true" /> : <Mail size={18} aria-hidden="true" />}
                      <span>{method === 'email' ? 'Phone' : 'Email'}</span>
                    </button>
                  </div>

                  <p className="login-terms-note">
                    By continuing, you agree to Bookstay&apos;s{' '}
                    <a href="/terms">Terms of Service</a> &amp; <a href="/privacy">Privacy Policy</a>.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
