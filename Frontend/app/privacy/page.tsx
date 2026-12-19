import { PolicyPage } from '@/components/PolicyPage';

export const metadata = {
  title: 'Privacy Policy | Bookstay',
  description: 'How Bookstay uses account and reservation information and how to make a privacy request.',
  alternates: { canonical: 'https://bookstays.in/privacy' },
};

export default function Privacy() {
  return <PolicyPage title="Privacy Policy">
    <p>This policy explains how Bookstay handles personal information when you visit bookstays.in, sign in, arrange a stay or contact our team.</p>
    <h2>Accounts and Google sign-in</h2>
    <p>When you sign in with Google, Google shares your account identifier, email address and available profile information such as your name and profile photo. Bookstay uses these details through Supabase to verify your identity, display your profile and connect you with your bookings. Google handles your Google password.</p>
    <h2>Bookings and messages</h2>
    <p>We use your name, email, phone number, selected property, dates, guest count, booking status and requests to arrange the stay, contact you about changes and resolve issues. If you book for others, share their details only with permission. Reviews you submit for publication may be visible to other guests.</p>
    <h2>Browser storage and security</h2>
    <p>The site uses browser storage to remember sign-in sessions and booking details. Clearing site data may sign you out or remove locally saved information. Hosting services may process IP addresses, browser details and request logs to deliver the site and investigate errors or abuse. Sign out on shared devices.</p>
    <h2>Who receives information</h2>
    <p>We share relevant reservation and contact details with the property team to arrange your stay. Cloudflare provides hosting and Supabase provides authentication and data storage. If you contact us through WhatsApp, WhatsApp processes your messages under its own privacy policy. We may disclose records when required by law.</p>
    <h2>Retention and your choices</h2>
    <p>We keep account and booking information as needed to provide the service, maintain transaction records, resolve disputes and meet legal obligations. Contact us below to request access, correction, deletion or account closure. We may need to verify your identity and explain which records must be retained.</p>
    <p>You can revoke access in your <a href="https://myaccount.google.com/connections">Google Account connections</a>. Revoking access stops future access through that connection. To delete information already held by Bookstay, contact us separately.</p>
  </PolicyPage>;
}
