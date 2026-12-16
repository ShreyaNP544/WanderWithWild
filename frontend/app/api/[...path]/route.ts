/** Only reached while there is no backend: otherwise next.config.ts sends /api there first. */
const unavailable = () =>
  Response.json({ message: 'This is a preview. Accounts and bookings will open soon.' }, { status: 503 });

export { unavailable as DELETE, unavailable as GET, unavailable as PATCH, unavailable as POST, unavailable as PUT };
