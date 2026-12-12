"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Listing = { id: string; name: string; kind: string; location: string; description: string; sleeping: string; amenities: string[]; house_rules: string[]; photos: string[]; check_in: string; check_out: string; meal_rate: number };
type Room = { id: string; name: string; units: number; capacity: number; nightly_rate: number };
type Night = { room_id: string; night: string; rate: number; available: number; meal_included: boolean };
type Reservation = { id: string; check_in: string; check_out: string; status: string; property_id: string; stay_total: number; meal_total: number };
const inr = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

async function photos(listings: Listing[]) {
  const paths = listings.flatMap(listing => listing.photos).filter(path => !path.startsWith("/"));
  if (!paths.length) return listings;
  const { data } = await supabase.storage.from("partner-photos").createSignedUrls(Array.from(new Set(paths)), 600);
  const urls = new Map(data?.map(item => [item.path, item.signedUrl]));
  return listings.map(listing => ({ ...listing, photos: listing.photos.flatMap(path => {
    if (path.startsWith("/villas/soulstone/")) return [path];
    const url = urls.get(path);
    return url ? [url] : [];
  }) }));
}

async function requestId(details: object) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(details)));
  const key = "bookstay-partner-order:" + Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, "0")).join("");
  const previous = localStorage.getItem(key);
  if (previous) return previous;
  const id = crypto.randomUUID();
  localStorage.setItem(key, id);
  return id;
}

export default function SharedStays() {
  const params = useSearchParams();
  const id = params.get("property");
  const history = params.get("bookings") === "1";
  const [listings, setListings] = useState<Listing[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Reservation[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [guestCount, setGuestCount] = useState(1);
  const [meal, setMeal] = useState(false);
  const [nights, setNights] = useState<Night[] | null>(null);
  const [selection, setSelection] = useState<Record<string, number>>({});
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const mobile = "+91" + phone;
  const [sent, setSent] = useState<{ phone: string; type: "sms" | "phone_change" } | null>(null);
  const [verified, setVerified] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [reservation, setReservation] = useState<Reservation | null>(null);

  useEffect(() => {
    let current = true;
    setLoaded(false);
    setError("");
    setNights(null);
    setSelection({});
    setReservation(null);
    setMeal(false);
    async function load() {
      const listingsQuery = supabase.from("portal_properties").select("*").eq("published", true).order("name");
      const result = await (id ? listingsQuery.eq("id", id) : listingsQuery);
      if (result.error) throw result.error;
      const enriched = await photos(result.data as Listing[]);
      const roomResult = id ? await supabase.from("portal_room_types").select("id,name,units,capacity,nightly_rate").eq("property_id", id).order("name") : null;
      if (roomResult?.error) throw roomResult.error;
      let rows: Reservation[] = [];
      if (history) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Sign in to view shared reservations.");
        const { data, error } = await supabase.from("portal_reservations").select("id,check_in,check_out,status,property_id,stay_total,meal_total")
          .eq("actor", user.id).eq("source", "online").order("check_in", { ascending: false });
        if (error) throw error;
        rows = data;
      }
      if (!current) return;
      setListings(enriched);
      setRooms(roomResult?.data ?? []);
      setBookings(rows);
    }
    void load().catch((reason: { message: string }) => { if (current) setError(reason.message); })
      .finally(() => { if (current) setLoaded(true); });
    return () => { current = false; };
  }, [id, history]);

  const listing = id ? listings.find(item => item.id === id) : undefined;
  const stayLength = (Date.parse(end) - Date.parse(start)) / 86400000;
  const chosen = rooms.filter(room => selection[room.id] > 0);
  const limits = new Map(rooms.map(room => {
    const rows = nights?.filter(night => night.room_id === room.id) ?? [];
    return [room.id, rows.length === stayLength ? Math.min(room.units, ...rows.map(night => night.available)) : 0];
  }));
  const selectedNights = nights?.filter(night => selection[night.room_id] > 0) ?? [];
  const capacity = chosen.reduce((total, room) => total + room.capacity * selection[room.id], 0);
  const stays = selectedNights.reduce((sum, night) => sum + night.rate * selection[night.room_id], 0);
  const allMealsIncluded = selectedNights.length > 0 && selectedNights.every(night => night.meal_included);
  const food = meal && !allMealsIncluded ? guestCount * (listing?.meal_rate ?? 0) : 0;
  const canReserve = Boolean(listing && nights && chosen.length && guestCount >= 1 && guestCount <= capacity &&
    chosen.every(room => selection[room.id] <= (limits.get(room.id) ?? 0)));

  async function run(task: () => Promise<void>) {
    setBusy(true);
    setError("");
    try { await task(); }
    catch (reason) { setError(typeof reason === "object" && reason && "message" in reason ? String(reason.message) : "Please try again."); }
    finally { setBusy(false); }
  }

  return <main className="container mx-auto max-w-5xl px-4 py-10">
    <nav className="mb-6 flex gap-6" aria-label="Stays"><Link href="/">Bookstay</Link><Link href="/shared-stays">Browse stays</Link><Link href="/shared-stays?bookings=1">Shared reservations</Link></nav>
    {error && <p className="my-4 rounded border border-red-300 p-3" role="alert">{error}</p>}
    {!loaded ? <p role="status">Loading stays…</p> : history ?
      <section><h1 className="mb-6 text-3xl font-semibold">Shared reservations</h1>
        {bookings.map(b => <article className="mb-3 rounded border p-4" key={b.id}>
          <h2 className="font-semibold">{listings.find(p => p.id === b.property_id)?.name ?? b.property_id}</h2>
          <p>{b.check_in} to {b.check_out} · {b.status} · {inr(Number(b.stay_total) + Number(b.meal_total))}</p><small>Reference {b.id}</small>
        </article>)}
        {!bookings.length && !error && <p>No shared reservations yet.</p>}
      </section> : !id ? <section>
      <h1 className="mb-6 text-3xl font-semibold">Find a stay</h1>
      <div className="grid gap-4 sm:grid-cols-2">{listings.map(p => <article className="overflow-hidden rounded border" key={p.id}>
        {p.photos[0] && <img className="aspect-video w-full object-cover" src={p.photos[0]} alt={p.name} />}
        <div className="p-4"><h2 className="text-xl font-semibold"><Link href={"/shared-stays?property=" + p.id}>{p.name}</Link></h2><p>{p.location}</p></div>
      </article>)}</div>
      {!listings.length && !error && <p>No published stays are available.</p>}
    </section> : !listing ? <p>This stay is unavailable.</p> : <>
      <h1 className="text-3xl font-semibold">{listing.name}</h1><p className="mb-4">{listing.location}</p>
      {listing.photos.length > 0 && <div className="mb-6 flex snap-x gap-3 overflow-x-auto" aria-label="Property photos">
        {listing.photos.map((src, index) => <img key={src + index} src={src} alt={listing.name + " photo " + (index + 1)} className="aspect-video w-4/5 max-w-xl shrink-0 snap-start rounded object-cover" />)}
      </div>}
      <p>{listing.description}</p><p>{listing.sleeping}</p>
      <details className="my-4"><summary>Amenities and house rules</summary>
        <p>Check-in {listing.check_in.slice(0,5)} · Check-out {listing.check_out.slice(0,5)}</p>
        <ul className="list-disc pl-5">{[...listing.amenities, ...listing.house_rules].map((item, i) => <li key={i}>{item}</li>)}</ul>
      </details>
      {reservation ? <section className="rounded border p-4" aria-live="polite">
        <h2 className="font-semibold">Reservation {reservation.status}</h2><p>Reference {reservation.id}</p>
        <p>Bookstay will contact you about confirmation and payment.</p>
      </section> : <section className="rounded border p-4">
        <h2 className="mb-4 text-xl font-semibold">Check availability</h2>
        <form className="flex flex-wrap items-end gap-4" onSubmit={event => {
          event.preventDefault();
          void run(async () => {
            if (stayLength < 1 || stayLength > 366 || start < today()) throw new Error("Choose a stay of 1 to 366 nights starting today or later.");
            const { data, error } = await supabase.rpc("partner_calendar", { p_property: listing.id, p_start: start, p_end: end });
            if (error) throw error;
            setNights(data);
            setSelection(listing.kind === "villa" && rooms[0] && data.every((n: Night) => n.available > 0) ? { [rooms[0].id]: 1 } : {});
          });
        }}>
          <label className="grid gap-1">Check-in<input className="rounded border p-2" type="date" value={start} min={today()} required onChange={e => { setStart(e.target.value); setNights(null); }} /></label>
          <label className="grid gap-1">Check-out<input className="rounded border p-2" type="date" value={end} min={start} required onChange={e => { setEnd(e.target.value); setNights(null); }} /></label>
          <label className="grid gap-1">Guests<input className="rounded border p-2" type="number" min={1} required value={guestCount} onChange={e => setGuestCount(Number(e.target.value))} /></label>
          <button className="rounded border p-2" disabled={busy}>Check dates</button>
        </form>
        {nights && <div className="mt-5 space-y-3">
          {rooms.map(room => {
            const rate = nights.filter(n => n.room_id === room.id).reduce((sum, night) => sum + night.rate, 0);
            const limit = limits.get(room.id) ?? 0;
            return <div key={room.id} className="flex flex-wrap items-center justify-between gap-3 border-b pb-2">
              <div><b>{room.name}</b><p>{limit ? inr(rate) + " per unit for the stay" : "Unavailable for these dates"} · {room.capacity} guests per unit</p></div>
              {listing.kind === "hotel" && <label>{room.name} quantity <input className="w-20 rounded border p-2" type="number" min="0" max={limit} value={selection[room.id] ?? 0} onChange={e => setSelection(previous => ({ ...previous, [room.id]: Math.min(limit, Math.max(0, Math.floor(Number(e.target.value)))) }))} /></label>}
            </div>;
          })}
          {listing.meal_rate > 0 && <label><input type="checkbox" checked={meal} onChange={e => setMeal(e.target.checked)} /> Add meals ({inr(listing.meal_rate)} per guest per stay where meals are extra)</label>}
          {chosen.length > 0 && <p>Stay {inr(stays)} · Meals {inr(food)} · <b>Total {inr(stays + food)}</b></p>}
          {chosen.length > 0 && guestCount > capacity && <p>Choose enough rooms for {guestCount} guests.</p>}
        </div>}
        {canReserve && <form className="mt-5 grid max-w-md gap-3" onSubmit={event => {
          event.preventDefault();
          void run(async () => {
            if (verified !== mobile) throw new Error("Verify your mobile number first.");
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("Verify your mobile number again.");
            const details = { p_property: listing.id, p_source: "online", p_start: start, p_end: end, p_name: name.trim(), p_phone: mobile,
              p_guests: guestCount, p_meal: meal, p_rooms: Object.fromEntries(chosen.map(room => [room.id, selection[room.id]])) };
            const { data, error } = await supabase.rpc("partner_reserve", { ...details, p_request: await requestId({ user: user.id, ...details }), p_expected_total: stays + food });
            if (error) throw error;
            setReservation(data);
          });
        }}>
          <label className="grid gap-1">Guest name<input className="rounded border p-2" required value={name} onChange={e => setName(e.target.value)} /></label>
          <label className="grid gap-1">Indian mobile number (+91)<input className="rounded border p-2" type="tel" pattern="[0-9]{10}" required value={phone} onChange={e => setPhone(e.target.value.replace(/[^0-9]/g, "").slice(0,10))} /></label>
          {verified !== mobile && <button type="button" className="rounded border p-2" disabled={busy || phone.length !== 10} onClick={() => void run(async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user?.phone?.replace(/^\+/, "") === mobile.slice(1) && user.phone_confirmed_at) { setVerified(mobile); return; }
            const result = user ? await supabase.auth.updateUser({ phone: mobile }) : await supabase.auth.signInWithOtp({ phone: mobile });
            if (result.error) throw result.error;
            setSent({ phone: mobile, type: user ? "phone_change" : "sms" });
          })}>Send verification code</button>}
          {verified !== mobile && sent?.phone === mobile && <>
            <label className="grid gap-1">Verification code<input className="rounded border p-2" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={e => setCode(e.target.value)} /></label>
            <button type="button" className="rounded border p-2" disabled={busy} onClick={() => void run(async () => {
              const { error } = await supabase.auth.verifyOtp({ phone: mobile, token: code, type: sent.type });
              if (error) throw error;
              setVerified(mobile);
            })}>Verify mobile</button>
          </>}
          <button className="rounded bg-black p-2 text-white disabled:opacity-50" disabled={busy || verified !== mobile}>Request reservation</button>
        </form>}
      </section>}
    </>}
  </main>;
}
