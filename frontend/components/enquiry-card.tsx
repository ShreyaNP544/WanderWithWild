import { MessageCircle, Phone } from 'lucide-react';
import { CONTACTS, whatsapp } from '@/lib/contacts';
import { dateRange, rupees } from '@/lib/format';
import type { Expedition } from '@/lib/types';

/** Stands in for the booking form until the trip has a price and seat counts. */
export function EnquiryCard({ expedition }: { expedition: Expedition }) {
  const { title, price, departures, durationDays } = expedition;
  const dates = departures.map((departure) => dateRange(departure.date, durationDays));
  return (
    <section aria-label="Book this trip" className="panel grid gap-5 p-6">
      <p>
        <span className="muted block text-sm">Per person</span>
        <span className="text-3xl font-bold">{price == null ? 'Price on request' : rupees(price)}</span>
      </p>
      {dates.length > 0 ? (
        <div>
          <h2 className="muted text-sm">{dates.length > 1 ? 'Upcoming dates' : 'Date'}</h2>
          <ul className="mt-1 grid gap-1 font-semibold">
            {dates.map((label) => (
              <li key={label}>{label}</li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="muted">There are no upcoming dates for this trip yet. Ask us about the next one.</p>
      )}
      <a
        href={whatsapp(`Hi! I'd like to know more about ${title}${dates.length === 1 ? ` (${dates[0]})` : ''}.`)}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-primary"
      >
        <MessageCircle size={18} aria-hidden /> Ask on WhatsApp
      </a>
      <div className="border-t border-base-content/10 pt-4">
        <h2 className="muted text-sm">Or call to book</h2>
        <ul className="mt-2 grid gap-2">
          {CONTACTS.map(({ name, phone }) => (
            <li key={phone}>
              <a href={`tel:+91${phone}`} className="flex items-center gap-2.5 hover:text-primary">
                <Phone size={16} className="text-primary" aria-hidden /> {name}
                <span className="ml-auto tabular-nums">{phone}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
