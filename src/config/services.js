export const services = [
  {
    id: 'self-drive',
    name: 'Self-drive car hire',
    requestable: false,
    price: 'From KES 3,000 per day',
    description:
      'Choose a car, pick your dates and book online. The deposit and balance are paid at pickup.',
  },
  {
    id: 'airport-transfer',
    name: 'Airport transfers',
    requestable: true,
    price: 'Guide price: from KES 3,500',
    description:
      'Pickups and drop-offs at the airport, on time, with a clean and comfortable car.',
  },
  {
    id: 'chauffeur',
    name: 'Chauffeur-driven hire',
    requestable: true,
    price: 'Guide price: from KES 8,000 per day',
    description:
      'A professional driver for business trips, tours, shopping or a day out, by the hour or by the day.',
  },
  {
    id: 'wedding',
    name: 'Wedding cars',
    requestable: true,
    price: 'Quote on request',
    description:
      'Decorated bridal cars and convoy vehicles, with ribbons, flowers and a chauffeur.',
  },
  {
    id: 'birthday',
    name: 'Birthday and celebration cars',
    requestable: true,
    price: 'Quote on request',
    description:
      'Arrive in style for birthdays, anniversaries and parties, with optional decorations.',
  },
  {
    id: 'funeral',
    name: 'Funeral and burial transport',
    requestable: true,
    price: 'Quote on request',
    description:
      'Respectful transport for the family and mourners to the church, funeral home or burial site.',
  },
  {
    id: 'graduation',
    name: 'Graduation cars',
    requestable: true,
    price: 'Quote on request',
    description:
      'A car and driver for the graduate and family on the big day, with photo-ready decoration.',
  },
  {
    id: 'custom',
    name: 'Custom and decorated cars',
    requestable: true,
    price: 'Quote on request',
    description:
      'Tell us the occasion and the look you want, such as colours, flowers, ribbons, balloons or signage, and we will quote for it.',
  },
];

export function getRequestableServices() {
  return services.filter((s) => s.requestable);
}