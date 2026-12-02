/**
 * Bar crawl routes. Each stop points at a nightlife place by id, in walking order.
 * `ride` marks a leg that is better done by Uber or Bolt than on foot.
 */
export const CRAWLS = [
  {
    id: 'long-street', name: 'Long Street Classic', area: 'CBD',
    bestTime: 'Fri or Sat, start 8pm',
    tagline: 'Cheap beers, balconies and a dance floor to finish. The rite of passage.',
    stops: [
      { placeId: 'neighbourhood', tip: 'Grab a balcony table and a round to warm up.' },
      { placeId: 'beerhouse', tip: 'Split a tasting tray so everyone tries something new.' },
      { placeId: 'fiction', tip: 'Cross the road for a dance once the DJ gets going.' },
      { placeId: 'waiting-room', tip: 'End on the roof deck with the city lights and late DJs.' },
    ],
  },
  {
    id: 'bree-cocktails', name: 'Bree & Wale Cocktail Trail', area: 'CBD',
    bestTime: 'Any night, start at sunset',
    tagline: 'Rooftop sundowners into hidden bars and proper cocktails.',
    stops: [
      { placeId: 'tjing-tjing', tip: 'Arrive for sunset on the roof.' },
      { placeId: 'openwine', tip: 'One glass of something local before the spirits start.' },
      { placeId: 'gin-bar', tip: 'Walk through the chocolate shop to find the courtyard.' },
      { placeId: 'mothers-ruin', tip: 'Ask the bar for a South African gin you have not tried.' },
      { placeId: 'orphanage', tip: 'The busiest stop. Order the house specials.' },
    ],
  },
  {
    id: 'kloof-street', name: 'Kloof Street Downhill', area: 'Gardens',
    bestTime: 'Thu to Sat, start with dinner at 7pm',
    tagline: 'Dinner and drinks under Table Mountain, then downhill into town.',
    stops: [
      { placeId: 'yours-truly', tip: 'A quick beer in the courtyard to kick off.' },
      { placeId: 'asoka', tip: 'Share tapas around the tree and stay for the DJ.' },
      { placeId: 'kloof-street-house', tip: 'Cocktails in the garden. Book if you want to eat.' },
      { placeId: 'waiting-room', tip: 'A short walk down to Long Street for the late part.' },
    ],
  },
  {
    id: 'waterfront', name: 'Waterfront Harbour Hop', area: 'V&A Waterfront',
    bestTime: 'Sat afternoon into evening',
    tagline: 'Harbour views, Belgian beer and a beach club to end on.',
    stops: [
      { placeId: 'bascule', tip: 'Start smart with a whisky on the marina.' },
      { placeId: 'den-anker', tip: 'Belgian beers and a bowl of mussels to line the stomach.' },
      { placeId: 'mitchells', tip: 'Pub round with whatever sport is on.' },
      { placeId: 'shimmy', tip: 'Book a table on weekends.', ride: true },
    ],
  },
  {
    id: 'atlantic-sunset', name: 'Atlantic Sunset Strip', area: 'Clifton & Camps Bay',
    bestTime: 'Summer, from 3pm until after sunset',
    tagline: 'Beach bars along the Atlantic, timed for the sunset.',
    stops: [
      { placeId: 'bungalow', tip: 'Afternoon drinks on the terrace.' },
      { placeId: 'paranga', tip: 'A glass of bubbly on the beachfront.', ride: true },
      { placeId: 'cafe-caprice', tip: 'Join the crowd spilling onto the pavement.' },
      { placeId: 'chinchilla', tip: 'Up on the roof in time for the sun to drop.' },
    ],
  },
  {
    id: 'woodstock-brews', name: 'Woodstock Brewery Run', area: 'Woodstock',
    bestTime: 'Saturday, from 11am',
    tagline: 'Market food and craft beer in the old industrial east side.',
    stops: [
      { placeId: 'old-biscuit-mill', tip: 'Eat your way round the Saturday market first.' },
      { placeId: 'woodstock-brewery', tip: 'Order a tasting tray to share.' },
      { placeId: 'devils-peak', tip: 'End on the terrace with a burger.', ride: true },
    ],
  },
];
