# WanderWithWild

Find treks, expeditions and camps, book a place, and share the story afterwards.

| Folder | What it is |
| --- | --- |
| `frontend/` | Next.js (App Router), TypeScript, Tailwind CSS, daisyUI, GSAP |
| `backend/` | NestJS REST API, TypeScript, Mongoose |
| Database | MongoDB |

## Run it

You need Node.js 24.15 or newer (or 22.22.3+) and MongoDB running locally (or a connection string).

```sh
npm install
cp backend/.env.example backend/.env   # then set JWT_SECRET, see the comment in the file
npm run seed                           # the club's current trips and a demo login
npm run dev
```

Open http://localhost:3000. The API runs on port 4000; the browser reaches it through Next.js at `/api`.

Demo login: `demo@example.com` / `trek-demo-123`.

## Commands

| Command | Does |
| --- | --- |
| `npm run dev` | Both apps, reloading on change |
| `npm test` | API tests, in a temporary database that is deleted afterwards |
| `npm run lint` | ESLint and type checks |
| `npm run build` | Production builds |
| `npm run seed` | Adds missing trips, and the demo login on a local database. Existing records are left alone |

## Pages

| Route | Page |
| --- | --- |
| `/` | Landing page |
| `/explore` | Upcoming trips, with search and filters |
| `/trek/[slug]` | Trip details, reviews and booking |
| `/archive` | Past expeditions and recent reviews |
| `/community` | Stories, likes and comments |
| `/booking/[id]` | Payment and confirmation |
| `/account` | Bookings, past adventures, your stories, profile |
| `/user/[username]` | Public profile |
| `/login`, `/register`, `/forgot-password` | Account access, with emailed codes |
| `/about` | About us and the founder |

## Accounts

Signing up and resetting a password both need a 6-digit code sent by email. The account is created only after the code is confirmed, so every account has a working email.

- A code works once, for 10 minutes, with at most 5 guesses.
- A new code can be sent after a minute, up to 3 emails per request and 10 requests per address per day.
- Codes are stored as keyed hashes and deleted once used.
- Without `SMTP_HOST` in `backend/.env`, development prints the codes in the terminal. For real emails, fill in the `SMTP_` settings (for Gmail: `smtp.gmail.com` and an app password).

Logging in sets a 7-day session cookie. Resetting a password does not end sessions already open on other devices.

## Trips

The trips in `backend/src/seed-data.ts` come from the club's Instagram posts. The posts give no prices, seat counts, difficulty or distances, so those fields are empty and the pages leave them out. A trip without a price and seat counts can't be booked online: its page shows WhatsApp and phone contacts (`frontend/lib/contacts.ts`) instead. An admin panel for editing trips is planned.

## How booking works

1. Booking takes the seats in one atomic database write, so a date can't be oversold.
2. The seats are held for `BOOKING_HOLD_MINUTES`. Unpaid holds expire and the seats go back on sale.
3. Paying confirms the booking. **Payments are a mock**: with `PAYMENT_PROVIDER=mock` nothing is charged, and any other value turns payment off. A real gateway goes in `backend/src/bookings/bookings.service.ts` (`pay`).

Only people with a confirmed booking on a finished trip can review it or write a story about it.

## Credits

The landing page is adapted from [overstory-studio-landing](https://kedhar.pages.dev) by Kedhareswer Naidu (MIT).

Photos are the club's own, supplied by the team or taken from its Instagram posts, except one: the trees at the bottom of the landing page (`canopy-dusk.jpg` and `canopy-dusk-tall.jpg`) are Adobe Stock #303147850. Check the licence before publishing the site or this repository.
