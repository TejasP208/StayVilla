import { Webhook } from 'npm:standardwebhooks@1.0.0';

function failure(status: number, message: string) {
  return Response.json({ error: { http_code: status, message } }, { status });
}

Deno.serve(async request => {
  if (request.method !== 'POST') return failure(405, 'POST required');

  const secret = Deno.env.get('SEND_SMS_HOOK_SECRET');
  if (!secret) return failure(503, 'SMS hook is not configured');

  let payload: { user?: { phone?: string }; sms?: { otp?: string } };
  try {
    const verifier = new Webhook(secret.replace(/^v1,whsec_/, ''));
    payload = verifier.verify(await request.text(), Object.fromEntries(request.headers)) as typeof payload;
  } catch {
    return failure(401, 'Invalid hook signature');
  }

  const phone = payload?.user?.phone?.replace(/^\+/, '');
  const otp = payload?.sms?.otp;
  if (typeof phone !== 'string' || !/^91[0-9]{10}$/.test(phone) ||
      typeof otp !== 'string' || !/^[0-9]{6}$/.test(otp)) {
    return failure(400, 'A valid Indian phone number and verification code are required');
  }

  const apiKey = Deno.env.get('TWOFACTOR_API_KEY');
  const template = Deno.env.get('TWOFACTOR_OTP_TEMPLATE');
  if (!apiKey || !template) return failure(503, 'SMS provider is not configured');

  try {
    const response = await fetch('https://2factor.in/API/V1/OTP/SEND', {
      method: 'POST',
      headers: { 'X-API-Key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ to: '+' + phone, template_name: template, var1: otp }),
      signal: AbortSignal.timeout(3000),
      redirect: 'error',
    });
    const result = response.ok ? await response.json() : null;
    if (result?.status !== 'sent') {
      console.error('2Factor did not accept the SMS request', response.status);
      return failure(502, 'Could not send the verification code');
    }
    return Response.json({});
  } catch {
    console.error('2Factor SMS request failed');
    return failure(502, 'Could not send the verification code');
  }
});
