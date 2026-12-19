import { PolicyPage } from '@/components/PolicyPage';

export const metadata = {
  title: 'Terms of Service | Bookstay',
  description: 'Booking, cancellation and guest responsibilities for stays arranged through Bookstay.',
  alternates: { canonical: 'https://bookstays.in/terms' },
};

export default function Terms() {
  return <PolicyPage title="Terms of Service">
    <p>These terms apply when you use bookstays.in to explore properties, request a booking or manage a stay. Please read them alongside the property rules and rate conditions for your chosen stay.</p>
    <h2>Your account</h2>
    <p>Provide accurate contact and guest details, keep sign-in codes private and tell us if you suspect unauthorised use. Only make bookings you are authorised to make. Do not submit false reservations or interfere with the site or other accounts.</p>
    <h2>Reservations and prices</h2>
    <p>Check the property, dates, guest count, total price, taxes, fees and payment schedule before booking. Availability and rates may change while you browse. A booking request is confirmed when you receive confirmation for the selected stay. Check that confirmation and report any errors promptly.</p>
    <h2>Changes, cancellations and refunds</h2>
    <p>The cancellation deadlines, charges and refund conditions shown for your chosen rate apply to your booking, subject to applicable law. If the conditions are unclear, ask our concierge before paying. To request a change or cancellation, use the WhatsApp link in My Bookings or contact us below with your reference. Ask for confirmation of the change and any refund due.</p>
    <h2>During your stay</h2>
    <p>Follow the property’s check-in and check-out times, occupancy limits, identification requirements and house rules. Share these rules with your group. Report damage, safety concerns or differences from the listing to the property team and our concierge promptly so we can help.</p>
    <h2>Reviews and privacy</h2>
    <p>Base reviews on your own experience. Leave out private information about other people and only share content you have permission to publish. Our <a href="/privacy">Privacy Policy</a> explains how we handle your details.</p>
    <h2>Updates and disputes</h2>
    <p>We publish revisions here with an updated date. Keep your booking confirmation as a record of the terms agreed for your stay. If a problem remains unresolved, contact us with the details and the outcome you seek. These terms do not limit rights that cannot be excluded under applicable law.</p>
  </PolicyPage>;
}
