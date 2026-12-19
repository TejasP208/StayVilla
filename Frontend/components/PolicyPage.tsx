import { BookstayLogo } from '@/components/BookstayLogo';
import styles from './PolicyPage.module.css';

export function PolicyPage({ title, children }: { title: string, children: React.ReactNode }) {
  return <main className={styles.page}>
    <article>
      <a href="/" aria-label="Bookstay home"><BookstayLogo height={52} /></a>
      <header>
        <h1>{title}</h1>
        <p>Last updated 19 December 2026</p>
      </header>
      {children}
      <h2>Contact Bookstay</h2>
      <p>For questions, complaints or requests, <a href="https://wa.me/918755426644">message our concierge on WhatsApp</a> at +91 87554 26644. Include your booking reference if relevant. Never send passwords, one-time codes or full payment details.</p>
      <nav aria-label="Site links"><a href="/">Home</a><a href="/privacy">Privacy Policy</a><a href="/terms">Terms of Service</a></nav>
    </article>
  </main>;
}
