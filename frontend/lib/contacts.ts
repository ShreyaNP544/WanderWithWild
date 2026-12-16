/** The club's booking numbers, as published in its Instagram posts. */
export const CONTACTS = [
  { name: 'Sagar', phone: '9049599996' },
  { name: 'Atharva', phone: '8879843941' },
  { name: 'Rupesh', phone: '9370392904' },
];

export const whatsapp = (message: string) =>
  `https://wa.me/91${CONTACTS[0].phone}?text=${encodeURIComponent(message)}`;
