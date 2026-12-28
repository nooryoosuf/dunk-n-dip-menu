export const BRAND = {
  name: 'Dunk N Dip',
  tagline: 'Your Next Food Obsession Starts Here',
  location: 'Malé, Maldives',
  copyright: '© 2026 Dunk N Dip. All Rights Reserved',
  logos: {
    primary: 'https://dunkndip.mv/wp-content/uploads/2025/05/dunkndip-1-png.webp',
    wordmark: 'https://dunkndip.mv/wp-content/uploads/2025/06/dunk-1024x154.png',
  },
  contact: {
    viberNumber: '+9607693383',
    viberDisplay: '+960 769-3383',
    viberUrl: 'viber://chat?number=+9607693383',
    phoneLegacy: '+960 333-0505',
    phoneLegacyUrl: 'tel:+9603330505',
    mapsUrl: 'https://maps.app.goo.gl/iyiCs5V45CWHkjsg6',
    mapsEmbedUrl: 'https://maps.google.com/maps?q=Dunk%20n%20Dip&t=m&z=16&output=embed&iwloc=near',
  },
  ordering: {
    male: {
      label: "Malé Delivery & Pickup",
      channel: 'Viber',
      detail: '+960 769-3383',
      url: 'viber://chat?number=+9607693383',
    },
    hulhumale: [
      {
        name: 'Avas Food',
        area: "Hulhumalé Phase 1 & 2",
        url: 'http://onelink.to/avas',
      },
      {
        name: 'Eatzy',
        area: "Hulhumalé Phase 1 & 2",
        url: 'http://onelink.to/cyfb8r',
      },
    ],
  },
  socials: {
    instagram: 'https://www.instagram.com/dunkndip.mv/',
    facebook: 'https://www.facebook.com/dunkndip.mv',
    tiktok: 'https://www.tiktok.com/discover/dunk-n-dip-maldives',
    viber: 'viber://chat?number=+9607693383',
  },
  editorialCopy: {
    crowdFavourites: 'Our Crowd Favourites',
    dessertsHeading: 'Sweeten Your Mood',
    dessertsBody:
      'From Belgian chocolate brownies to Biscoff cheesecakes, warm waffles, Trayzy bakes, and signature mini donut boxes—our dessert game is strong.',
    pizzasHeading: 'Crust Goals, Cheese Dreams',
    pizzasBody:
      'Our signature pizzas are made from fresh dough and loaded with rich, bold flavours—available whole or as custom Half & Half combinations.',
    savoryHeading: 'Loaded, Toasted & Saucy',
    savoryBody:
      "Whether you're team burger, freshly baked kebab, toasted submarine, or dirty loaded fries, we’ve got the flavour that fits your craving.",
    packsHeading: 'Share the Love',
    packsBody:
      'Party? Movie night? Weekend treat? Our special platters and party packs are made for moments that matter.',
    locationBody:
      "Looking for your next dessert fix? Visit Dunk N Dip at our cozy spot in Malé. Whether you're craving our signature Belgian chocolate creations or a savory bite, we're right around the corner.",
  },
} as const;
