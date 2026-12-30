// Category thumbnails. These replace the stock photos stored in Supabase,
// some of which showed Berat, Gjirokastër and other places away from Saranda.
const CATEGORY_PHOTOS = {
  restaurants: '/images/lekuresi-castle.jpg',
  'hotels-stays': '/images/coast-hotels.jpg',
  beaches: '/images/ksamil-jetty.jpg',
  'bars-nightlife': '/images/sunset.jpg',
  'things-to-do': '/images/blue-eye.jpg',
  cafes: '/images/palm-seafront.jpg',
  shopping: '/images/promenade.jpg',
  services: '/images/saranda-bay.jpg'
};

const toCard = (src) => src?.replace(/^\/images\/([a-z-]+\.jpg)$/, '/images/cards/$1');

export const categoryPhoto = (cat) => toCard(CATEGORY_PHOTOS[cat.slug] || cat.image_url);

const BY = { name: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0/' };
const BYSA2 = { name: 'CC BY-SA 2.0', url: 'https://creativecommons.org/licenses/by-sa/2.0/' };
const BYSA4 = { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' };
const file = (name) => `https://commons.wikimedia.org/wiki/File:${name}`;

// Wikimedia Commons photos. Their licenses require this credit: keep each entry while its photo is in use.
export const PHOTO_CREDITS = [
  { image: '/images/cards/ksamil-jetty.jpg', title: 'Jetty at Ksamil', author: 'Cannm01', license: BYSA4, source: file('Ksamill-1.jpg') },
  { image: '/images/cards/blue-eye.jpg', title: 'The Blue Eye spring', author: 'my_cottage', license: BYSA2, source: file('Blue_Eye_Albania_2016_Syri_i_kalter.jpg') },
  { image: '/images/cards/lekuresi-castle.jpg', title: 'Lëkurësi Castle', author: 'Shkurte ramushi', license: BYSA4, source: file('Kalaja_e_Lekursit_01.JPG') },
  { image: '/images/cards/palm-seafront.jpg', title: 'The coastline of Saranda', author: 'Amanda Truscott', license: BYSA2, source: file('Saranda_Albania_2016.jpg') },
  { image: '/images/cards/saranda-bay.jpg', title: 'City of Saranda', author: 'Gary Bembridge', license: BY, source: file('CIty_of_Saranda_Albania_2016.jpg') },
  { image: '/images/cards/town-beach.jpg', title: 'Town beach and promenade, Saranda', author: 'Artur Malinowski', license: BY, source: file('Saranda_Albania_Promenade_2016.jpg') }
];
