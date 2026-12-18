import { useState } from 'react';
import type { FormEvent } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { Reservation, SiteConfig } from '../types/cafe.ts';

interface ReservationSectionProps {
  siteConfig: SiteConfig;
  onReservationCreated: (reservation: Reservation) => void;
}

export function ReservationSection({ siteConfig, onReservationCreated }: ReservationSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [guests, setGuests] = useState('2');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('18:30');
  const [interest, setInterest] = useState('Coffee & Dining Table');
  const [specialRequest, setSpecialRequest] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedReservation, setConfirmedReservation] = useState<Reservation | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !phone.trim() || !date || !time) {
      setError('Please fill in your name, email, phone, date, and preferred time.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          guests: Number(guests),
          date,
          time,
          interest,
          specialRequest: specialRequest.trim(),
        }),
      });
      const data = (await response.json()) as { reservation?: Reservation; error?: string };
      if (!response.ok || !data.reservation) {
        setError(data.error || 'Could not submit reservation. Please try again.');
        return;
      }

      setConfirmedReservation(data.reservation);
      onReservationCreated(data.reservation);
      setName('');
      setEmail('');
      setPhone('');
      setSpecialRequest('');
    } catch {
      setError('Unable to reach the reservation desk right now. Please try again shortly.');
    } finally {
      setSubmitting(false);
    }
  };

  const mapQuery = encodeURIComponent(`${siteConfig.address}, ${siteConfig.city}`);

  return (
    <section id="contact" className="py-16 lg:py-24 bg-[#FFF8EF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-sm font-medium text-[#5C3A21] mb-2">
            Visit Us or Book Online · {siteConfig.city}
          </p>
          <h2
            className="font-heading font-bold text-[#30251F] tracking-tight"
            style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}
          >
            Reserve Your Table &amp; Connect With Us
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Side: Editable Contact Details */}
          <div className="lg:col-span-5 rounded-2xl bg-white border border-[#D8BFA3]/60 p-7 sm:p-8 shadow-sm space-y-6">
            <div>
              <h3 className="font-heading text-xl font-bold text-[#30251F]">
                {siteConfig.brandName} · {siteConfig.city}
              </h3>
              <p className="mt-1.5 text-sm text-[#30251F]/75">
                {siteConfig.tagline} Walk-ins are always welcome, and reservations hold your preferred seating.
              </p>
            </div>

            <div className="space-y-4 pt-2 border-t border-[#D8BFA3]/40">
              <div className="flex items-start gap-3.5">
                <MapPin className="w-5 h-5 text-[#5C3A21] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-medium text-[#5C3A21]">Cafe Address</p>
                  <p className="text-sm text-[#30251F] mt-0.5">
                    {siteConfig.address}, {siteConfig.city}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone className="w-5 h-5 text-[#5C3A21] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-medium text-[#5C3A21]">Mobile Number</p>
                  <a
                    href={`tel:${siteConfig.phone.replace(/[^+\d]/g, '')}`}
                    className="text-sm text-[#30251F] hover:text-[#5C3A21] underline-offset-2 hover:underline mt-0.5 inline-block tabular-nums"
                  >
                    {siteConfig.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail className="w-5 h-5 text-[#5C3A21] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-medium text-[#5C3A21]">Email Address</p>
                  <a
                    href={`mailto:${siteConfig.email}`}
                    className="text-sm text-[#30251F] hover:text-[#5C3A21] underline-offset-2 hover:underline mt-0.5 inline-block"
                  >
                    {siteConfig.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Clock className="w-5 h-5 text-[#5C3A21] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-medium text-[#5C3A21]">Opening Hours</p>
                  <p className="text-sm text-[#30251F] mt-0.5">{siteConfig.weekdayHours}</p>
                  <p className="text-sm text-[#30251F]">{siteConfig.weekendHours}</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#D8BFA3]/40 flex flex-wrap items-center gap-3">
              <a
                href={`https://wa.me/${siteConfig.whatsappNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
                  'Hello Kahani Cafe! I would like to inquire about a table reservation.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#5C3A21] text-white text-xs font-medium hover:bg-[#D9A441] hover:text-[#30251F] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Desk</span>
              </a>
              <a
                href={siteConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2.5 rounded-lg border border-[#D8BFA3] text-xs font-medium text-[#30251F] hover:border-[#5C3A21] transition-colors"
              >
                Instagram
              </a>
              <a
                href={siteConfig.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2.5 rounded-lg border border-[#D8BFA3] text-xs font-medium text-[#30251F] hover:border-[#5C3A21] transition-colors"
              >
                Facebook
              </a>
            </div>
          </div>

          {/* Right Side: Validated Table Reservation & Lead Generation Form */}
          <div className="lg:col-span-7 rounded-2xl bg-white border border-[#D8BFA3]/60 p-7 sm:p-8 shadow-sm">
            <h3 className="font-heading text-xl font-bold text-[#30251F] mb-1">
              Table Reservation &amp; Inquiry Form
            </h3>
            <p className="text-sm text-[#30251F]/75 mb-6">
              Submit your booking details below. Every request is saved directly to our Cafe CRM desk.
            </p>

            {confirmedReservation && (
              <div
                role="status"
                className="mb-6 p-4 rounded-xl bg-[#FFF8EF] border border-[#D9A441] text-[#30251F]"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#5C3A21] shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-heading font-bold text-[#5C3A21]">
                      Reservation Request Received ({confirmedReservation.id})
                    </p>
                    <p className="mt-1">
                      Thank you, {confirmedReservation.name}. Your table for{' '}
                      <span className="tabular-nums font-medium">{confirmedReservation.guests}</span> guests on{' '}
                      <span className="tabular-nums font-medium">{confirmedReservation.date}</span> at{' '}
                      <span className="tabular-nums font-medium">{confirmedReservation.time}</span> is logged in our host desk.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mb-6 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="res-name" className="block text-xs font-medium text-[#5C3A21] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="res-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ananya Sharma"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF8EF]/60 border border-[#D8BFA3] text-sm text-[#30251F] focus:outline-none focus:border-[#5C3A21]"
                  />
                </div>
                <div>
                  <label htmlFor="res-email" className="block text-xs font-medium text-[#5C3A21] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    id="res-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF8EF]/60 border border-[#D8BFA3] text-sm text-[#30251F] focus:outline-none focus:border-[#5C3A21]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="res-phone" className="block text-xs font-medium text-[#5C3A21] mb-1.5">
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    id="res-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98110 55199"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF8EF]/60 border border-[#D8BFA3] text-sm text-[#30251F] focus:outline-none focus:border-[#5C3A21]"
                  />
                </div>
                <div>
                  <label htmlFor="res-guests" className="block text-xs font-medium text-[#5C3A21] mb-1.5">
                    Number of Guests *
                  </label>
                  <select
                    id="res-guests"
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF8EF]/60 border border-[#D8BFA3] text-sm text-[#30251F] focus:outline-none focus:border-[#5C3A21]"
                  >
                    {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((num) => (
                      <option key={num} value={num}>
                        {num} {num === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="res-date" className="block text-xs font-medium text-[#5C3A21] mb-1.5">
                    Reservation Date *
                  </label>
                  <input
                    id="res-date"
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF8EF]/60 border border-[#D8BFA3] text-sm text-[#30251F] focus:outline-none focus:border-[#5C3A21]"
                  />
                </div>
                <div>
                  <label htmlFor="res-time" className="block text-xs font-medium text-[#5C3A21] mb-1.5">
                    Preferred Time *
                  </label>
                  <input
                    id="res-time"
                    type="time"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF8EF]/60 border border-[#D8BFA3] text-sm text-[#30251F] focus:outline-none focus:border-[#5C3A21]"
                  />
                </div>
                <div>
                  <label htmlFor="res-interest" className="block text-xs font-medium text-[#5C3A21] mb-1.5">
                    Customer Interest
                  </label>
                  <select
                    id="res-interest"
                    value={interest}
                    onChange={(e) => setInterest(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF8EF]/60 border border-[#D8BFA3] text-sm text-[#30251F] focus:outline-none focus:border-[#5C3A21]"
                  >
                    <option value="Coffee & Dining Table">Coffee &amp; Dining Table</option>
                    <option value="Private Celebration">Private Celebration</option>
                    <option value="Business Meeting">Business Meeting</option>
                    <option value="Event Catering Inquiry">Event Catering Inquiry</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="res-notes" className="block text-xs font-medium text-[#5C3A21] mb-1.5">
                  Special Request
                </label>
                <textarea
                  id="res-notes"
                  rows={3}
                  value={specialRequest}
                  onChange={(e) => setSpecialRequest(e.target.value)}
                  placeholder="Window seat, birthday dessert note, allergy preference..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF8EF]/60 border border-[#D8BFA3] text-sm text-[#30251F] focus:outline-none focus:border-[#5C3A21]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-6 rounded-lg bg-[#5C3A21] text-white font-semibold text-sm sm:text-base shadow-md hover:bg-[#D9A441] hover:text-[#30251F] transition-colors duration-200 disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Confirming Request...' : 'Reserve Your Table'}
              </button>
            </form>
          </div>
        </div>

        {/* Bottom: Google Maps Integration */}
        <div className="mt-10 rounded-2xl overflow-hidden border border-[#D8BFA3]/60 bg-white shadow-sm">
          <div className="px-6 py-4 border-b border-[#D8BFA3]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-heading text-base font-bold text-[#30251F]">
                Find Kahani Cafe on Google Maps
              </h3>
              <p className="text-xs text-[#30251F]/70">
                {siteConfig.address}, {siteConfig.city}
              </p>
            </div>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-[#5C3A21] hover:text-[#D9A441] underline"
            >
              Open Directions in Google Maps
            </a>
          </div>
          <div className="w-full h-80 sm:h-96 bg-[#D8BFA3]/20">
            <iframe
              title={`Map of ${siteConfig.brandName} in ${siteConfig.city}`}
              src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

        {/* Plan Your Visit Guide */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-7 rounded-2xl bg-white border border-[#D8BFA3]/60">
            <h3 className="font-heading text-lg font-bold text-[#30251F]">
              Private Celebrations &amp; Groups
            </h3>
            <p className="mt-2 text-sm text-[#30251F]/80 leading-relaxed">
              Hosting a birthday brunch, book club, or team lunch? Reserve tables for up to 12 guests online or call our host desk directly for custom dessert platters.
            </p>
          </div>
          <div className="p-7 rounded-2xl bg-white border border-[#D8BFA3]/60">
            <h3 className="font-heading text-lg font-bold text-[#30251F]">
              Work-Friendly Morning Lounge
            </h3>
            <p className="mt-2 text-sm text-[#30251F]/80 leading-relaxed">
              Enjoy calm morning playlists, comfortable walnut seating, natural window light, and dependable Wi-Fi while sipping single-origin pours.
            </p>
          </div>
          <div className="p-7 rounded-2xl bg-white border border-[#D8BFA3]/60">
            <h3 className="font-heading text-lg font-bold text-[#30251F]">
              Instant WhatsApp &amp; Desk Support
            </h3>
            <p className="mt-2 text-sm text-[#30251F]/80 leading-relaxed">
              Need last-minute seating adjustments or allergen details? Reach us anytime during cafe hours at{' '}
              <span className="font-medium text-[#5C3A21] tabular-nums">{siteConfig.phone}</span>.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
