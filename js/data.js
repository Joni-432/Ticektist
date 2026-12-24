/* Ticketist demo catalog — dates follow the product demo (today = 29 Oct 2026). */
window.TICKETIST = window.TICKETIST || {};

TICKETIST.TODAY = "2026-10-29";
TICKETIST.FEE = 0.05;
TICKETIST.PASSWORD = "Ticketist2026";

TICKETIST.categories = [
  { id: "music", name: "Music", slug: "music", icon: "♪", blurb: "Concerts, live sets and gigs from local and international a…", upcoming: 2, live: 3, order: 1 },
  { id: "festivals", name: "Festivals", slug: "festivals", icon: "▲", blurb: "Multi-day celebrations of music, culture and community.", upcoming: 2, live: 2, order: 2 },
  { id: "tech", name: "Tech & Business", slug: "tech-business", icon: "◈", blurb: "Conferences, summits and startup events for builders and le…", upcoming: 3, live: 6, order: 3 },
  { id: "workshops", name: "Workshops", slug: "workshops", icon: "▣", blurb: "Hands-on classes and masterclasses to level up your skills.", upcoming: 3, live: 4, order: 4 },
  { id: "sports", name: "Sports", slug: "sports", icon: "⚑", blurb: "Races, matches and sporting experiences for fans and athlet…", upcoming: 2, live: 3, order: 5 },
  { id: "comedy", name: "Comedy", slug: "comedy", icon: "☺", blurb: "Stand-up nights, improv and comedy shows.", upcoming: 1, live: 2, order: 6 },
  { id: "networking", name: "Networking", slug: "networking", icon: "◎", blurb: "Meet founders, professionals and communities.", upcoming: 2, live: 2, order: 7 },
  { id: "nightlife", name: "Nightlife", slug: "nightlife", icon: "☾", blurb: "Parties, club nights and rooftop sessions.", upcoming: 2, live: 3, order: 8 },
  { id: "arts", name: "Arts & Culture", slug: "arts-culture", icon: "◉", blurb: "Exhibitions, film, theatre and cultural heritage.", upcoming: 2, live: 3, order: 9 },
  { id: "food", name: "Food & Drink", slug: "food-drink", icon: "♨", blurb: "Tastings, food fairs and culinary experiences.", upcoming: 1, live: 1, order: 10 }
];

TICKETIST.organizers = [
  { id: "kth", name: "Kosovo Tech Hub", initials: "KT", owner: "Driton Gashi", email: "organizer@ticketist.com", city: "Prishtina", since: "2016", applied: "May 21, 2026", status: "approved", events: 8, sold: 1212, revenue: 17415, bio: "Kosovo Tech Hub builds the country's tech community through summits, demo days and meetups. Since 2016 we have connected thousands of developers, founders and students." },
  { id: "plp", name: "Prishtina Live Productions", initials: "PL", owner: "Besa Morina", email: "besa@prishtinalive.com", city: "Prishtina", since: "2018", applied: "May 21, 2026", status: "approved", events: 7, sold: 1853, revenue: 43144, bio: "Concert promoter behind the biggest live music nights in Prishtina — from intimate jazz sessions to arena shows." },
  { id: "upc", name: "Urban Pulse Collective", initials: "UP", owner: "Arben Kelmendi", email: "arben@urbanpulse.com", city: "Prishtina", since: "2020", applied: "May 21, 2026", status: "approved", events: 4, sold: 608, revenue: 7863, bio: "A collective of DJs, designers and party people curating club nights and rooftop sessions." },
  { id: "lla", name: "LearnLab Academy", initials: "LL", owner: "Teuta Rexhepi", email: "teuta@learnlab.academy", city: "Prishtina", since: "2019", applied: "May 21, 2026", status: "approved", events: 3, sold: 210, revenue: 4200, bio: "Hands-on workshops for developers, designers and curious beginners." },
  { id: "dcl", name: "Dukagjini Culture Lab", initials: "DC", owner: "Liridona Dukagjini", email: "liridona@culturelab.org", city: "Peja", since: "2026", applied: "Oct 26, 2026", status: "pending", events: 1, sold: 0, revenue: 0, bio: "Independent cultural organization from Peja producing film screenings, exhibitions and heritage tours." },
  { id: "run", name: "Run Kosovo", initials: "RK", owner: "Arta Berisha", email: "hello@runkosovo.org", city: "Prishtina", since: "2017", applied: "May 21, 2026", status: "approved", events: 2, sold: 398, revenue: 6100, bio: "Community races and sports nights across Kosovo." },
  { id: "crc", name: "Comedy Roast Kosovo", initials: "CR", owner: "Genta D.", email: "hello@comedyroast.xk", city: "Prishtina", since: "2021", applied: "May 21, 2026", status: "approved", events: 2, sold: 149, revenue: 1192, bio: "Stand-up nights and comedy roasts in Prishtina." }
];

TICKETIST.users = [
  { id: "arta", role: "attendee", first: "Arta", last: "Krasniqi", name: "Arta Krasniqi", email: "attendee@ticketist.com", phone: "+383 45 222 333", city: "Prishtina", initials: "AK", memberSince: "May 2026", bookings: 8, joined: "May 12, 2026", lastLogin: "1 d ago", status: "active" },
  { id: "driton", role: "organizer", first: "Driton", last: "Gashi", name: "Driton Gashi", email: "organizer@ticketist.com", phone: "+383 44 100 200", city: "Prishtina", initials: "DG", orgId: "kth", memberSince: "May 2026" },
  { id: "lena", role: "admin", first: "Lena", last: "Hoxha", name: "Lena Hoxha", email: "admin@ticketist.com", phone: "+383 44 000 111", city: "Prishtina", initials: "LH", memberSince: "Jan 2026" },
  { id: "albin", role: "attendee", first: "Albin", last: "Musliu", name: "Albin Musliu", email: "albin.musliu@example.com", city: "Prishtina", initials: "AM", bookings: 12, spent: 353.85, joined: "Jun 30, 2026", lastLogin: "3 d ago", status: "active" },
  { id: "katrina", role: "attendee", first: "Katrina", last: "Dervishi", name: "Katrina Dervishi", email: "katrina.dervishi@example.com", city: "Prishtina", initials: "KD", bookings: 19, spent: 1318.80, joined: "Jun 29, 2026", lastLogin: "1 d ago", status: "active" },
  { id: "yilka", role: "attendee", first: "Yllka", last: "Hoxha", name: "Yllka Hoxha", email: "yllka.hoxha@example.com", city: "Prishtina", initials: "YH", bookings: 18, spent: 535.50, joined: "Jun 28, 2026", lastLogin: "2 d ago", status: "active" },
  { id: "gresa", role: "attendee", first: "Gresa", last: "Thaci", name: "Gresa Thaci", email: "gresa.thaci@example.com", city: "Mitrovica", initials: "GT", bookings: 17, spent: 728.70, joined: "Jun 27, 2026", lastLogin: "2 d ago", status: "active" },
  { id: "dren", role: "attendee", first: "Dren", last: "Krasniqi", name: "Dren Krasniqi", email: "dren.krasniqi@example.com", city: "Prishtina", initials: "DK", bookings: 14, spent: 362.25, joined: "Jun 27, 2026", lastLogin: "1 d ago", status: "active" },
  { id: "ilir", role: "attendee", first: "Ilir", last: "Morina", name: "Ilir Morina", email: "ilir.morina@example.com", city: "Ferizaj", initials: "IM", bookings: 14, spent: 385.35, joined: "Jun 27, 2026", lastLogin: "1 d ago", status: "active" },
  { id: "teuta", role: "organizer", first: "Teuta", last: "Rexhepi", name: "Teuta Rexhepi", email: "teuta@learnlab.academy", city: "Prishtina", initials: "TR", bookings: 0, spent: 0, joined: "Jun 26, 2026", lastLogin: "2 d ago", status: "active" },
  { id: "trim", role: "attendee", first: "Trim", last: "Mustafa", name: "Trim Mustafa", email: "trim.mustafa@example.com", city: "Ferizaj", initials: "TM", bookings: 22, spent: 1086.75, joined: "Jun 26, 2026", lastLogin: "2 d ago", status: "active" },
  { id: "trim2", role: "attendee", first: "Trim", last: "Sopi", name: "Trim Sopi", email: "trim.sopi@example.com", city: "Ferizaj", initials: "TS", bookings: 20, spent: 0, joined: "Jun 26, 2026", lastLogin: "3 d ago", status: "active" },
  { id: "gresa2", role: "attendee", first: "Gresa", last: "Zeqiri", name: "Gresa Zeqiri", email: "gresa.zeqiri@example.com", city: "Prishtina", initials: "GZ", bookings: 16, spent: 849.45, joined: "Jun 25, 2026", lastLogin: "3 d ago", status: "active" }
];

function ev(partial) {
  return Object.assign({
    status: "published",
    featured: false,
    soldOut: false,
    city: "Prishtina",
    country: "Kosovo",
    lat: 42.6629,
    lng: 21.1655,
    going: 0,
    views: 800,
    reviews: [],
    included: [],
    tickets: []
  }, partial);
}

TICKETIST.events = [
  ev({
    id: "museum-night", title: "Ethnographic Museum Night Tour", category: "arts", organizerId: "dcl",
    image: "assets/img/museum.jpg", date: "2026-10-29", start: "19:00", end: "21:00",
    venue: "Emin Gjiku Ethnographic Museum", address: "Rr. Iljaz Agushi, Prishtina",
    priceFrom: 5, going: 36, left: 24, badge: "ONLY 24 LEFT",
    summary: "An after-hours walk through Kosovo's ethnographic collection.",
    description: "Join a guided night tour of the Emin Gjiku Ethnographic Museum. Hear stories behind traditional dress, household objects and city life in old Prishtina.",
    included: ["Guided tour", "Welcome drink", "Museum booklet"],
    tickets: [{ id: "std", name: "Standard", price: 5, qty: 60, sold: 36, desc: "Museum night tour entry" }]
  }),
  ev({
    id: "tech-summit", title: "Kosovo Tech Summit 2026", category: "tech", organizerId: "kth",
    image: "assets/img/summit.jpg", cover: "assets/img/cover-summit.jpg", featured: true,
    date: "2026-10-30", start: "09:00", end: "18:00",
    venue: "Palace of Youth and Sports", address: "Rr. Agim Ramadani, Prishtina",
    priceFrom: 15, going: 636, views: 3253,
    summary: "The largest technology conference in Kosovo — 40 speakers, 3 stages and 1,000+ builders under one roof.",
    description: "Kosovo Tech Summit brings together developers, founders, investors and product people from across the Balkans and the diaspora for one full day of talks, workshops and networking.\n\nThis year's program is built around three stages: Build (engineering and AI), Grow (product, marketing and startups) and Lead (leadership and the future of work in the region).",
    included: ["Access to all three stages and the expo area", "Lunch, coffee and refreshments throughout the day", "The official after-party at the summit terrace (VIP)", "Recordings of every talk after the event"],
    note: "Doors open at 08:30. Bring a photo ID — tickets are checked at the entrance with your digital QR code.",
    tickets: [
      { id: "early", name: "Early Bird", price: 10, qty: 100, sold: 100, desc: "Limited launch price for the first 100 tickets.", soldOut: true },
      { id: "ga", name: "General Admission", price: 15, qty: 600, sold: 469, available: 131, desc: "Full-day access to every stage and the expo." },
      { id: "vip", name: "VIP", price: 35, qty: 80, sold: 68, available: 12, desc: "Front-row seating, speaker lounge and after-party access." }
    ]
  }),
  ev({
    id: "standup", title: "Stand-Up Night Prishtina", category: "comedy", organizerId: "crc",
    image: "assets/img/standup.jpg", date: "2026-11-01", start: "20:00", end: "22:30",
    venue: "Oda Theatre", address: "Oda Theatre, Prishtina",
    priceFrom: 8, going: 149,
    summary: "A night of local stand-up in the heart of Prishtina.",
    description: "Five comics, one stage, and a room that laughs loudly. Doors open at 19:30.",
    included: ["Reserved seat", "Welcome drink"],
    tickets: [{ id: "std", name: "Standard", price: 8, qty: 180, sold: 149, desc: "Show ticket" }]
  }),
  ev({
    id: "urban-nights", title: "Urban Nights", category: "nightlife", organizerId: "upc",
    image: "assets/img/urban.jpg", date: "2026-11-02", start: "22:00", end: "04:00",
    venue: "Zone Club", address: "Zone Club, Prishtina",
    priceFrom: 5, going: 303,
    summary: "Club night with resident DJs and guest selectors.",
    description: "Urban Nights returns to Zone Club with a stacked lineup and a late finish.",
    included: ["Entry", "Cloakroom"],
    tickets: [{ id: "pre", name: "Pre-sale", price: 5, qty: 400, sold: 303, desc: "Advance entry" }]
  }),
  ev({
    id: "web-workshop", title: "Web Development Workshop", category: "workshops", organizerId: "lla",
    image: "assets/img/workshop.jpg", date: "2026-11-03", start: "10:00", end: "16:00",
    venue: "LearnLab Campus", address: "LearnLab Campus, Prishtina",
    priceFrom: 20, going: 27, left: 3, badge: "ONLY 3 LEFT",
    summary: "A practical day of modern front-end development.",
    description: "Build a small product page from scratch with HTML, CSS and JavaScript. Laptops required.",
    included: ["Workshop materials", "Lunch", "Certificate"],
    tickets: [{ id: "std", name: "Standard", price: 20, qty: 30, sold: 27, desc: "Workshop seat" }]
  }),
  ev({
    id: "women-tech", title: "Women in Tech Networking Breakfast", category: "networking", organizerId: "kth",
    image: "assets/img/networking.jpg", date: "2026-11-05", start: "08:30", end: "10:30",
    venue: "Dit' e Nat'", address: "Dit' e Nat', Prishtina",
    priceFrom: 0, going: 35, left: 15, badge: "ONLY 15 LEFT",
    summary: "Breakfast, talks and introductions for women building in tech.",
    description: "A relaxed morning of conversation, mentoring and community.",
    included: ["Breakfast", "Networking session"],
    tickets: [{ id: "free", name: "General", price: 0, qty: 50, sold: 35, desc: "Free breakfast ticket" }]
  }),
  ev({
    id: "prishtina-live", title: "Prishtina Live", category: "music", organizerId: "plp",
    image: "assets/img/prishtina-live.jpg", featured: true,
    date: "2026-11-06", start: "20:30", end: "23:30",
    venue: "Palace of Youth and Sports — Red Hall", address: "Palace of Youth and Sports, Prishtina",
    priceFrom: 12, going: 897,
    summary: "The city's biggest live music night of the autumn.",
    description: "A full evening of live bands in the Red Hall.",
    included: ["Standing entry", "Cloakroom"],
    tickets: [{ id: "ga", name: "General Admission", price: 12, qty: 1000, sold: 897, desc: "Standing ticket" }]
  }),
  ev({
    id: "neon-rooftop", title: "Neon Rooftop Party", category: "nightlife", organizerId: "upc",
    image: "assets/img/neon.jpg", soldOut: true, badge: "SOLD OUT",
    date: "2026-11-08", start: "21:00", end: "02:00",
    venue: "Sky Terrace Prishtina", address: "Sky Terrace Prishtina, Prishtina",
    priceFrom: 15, going: 150,
    summary: "Sold-out rooftop party above the city.",
    description: "Neon lights, city views and a late DJ set.",
    included: ["Rooftop entry"],
    tickets: [{ id: "ga", name: "General Admission", price: 15, qty: 150, sold: 150, soldOut: true, desc: "Rooftop entry" }]
  }),
  ev({
    id: "ai-future", title: "AI & Future Technologies", category: "workshops", organizerId: "lla",
    image: "assets/img/ai-future.jpg", featured: true,
    date: "2026-11-09", start: "13:00", end: "18:00",
    venue: "Innovation Centre Kosovo", address: "Innovation Centre Kosovo, Prishtina",
    priceFrom: 30, going: 86,
    summary: "Talks and demos on applied AI for product teams.",
    description: "An afternoon of practical sessions on AI tools, ethics and shipping real products.",
    included: ["Talks", "Workshop lab", "Coffee"],
    tickets: [{ id: "std", name: "Standard", price: 30, qty: 120, sold: 86, desc: "Conference seat" }]
  }),
  ev({
    id: "football", title: "Kosovo Football Night", category: "sports", organizerId: "run",
    image: "assets/img/football.jpg", date: "2026-11-11", start: "19:45", end: "22:00",
    venue: "Fadil Vokrri Stadium", address: "Fadil Vokrri Stadium, Prishtina",
    priceFrom: 5, going: 500,
    summary: "A night match under the lights at Fadil Vokrri Stadium.",
    description: "Come support the home side. Family stands and supporter sections available.",
    included: ["Match ticket"],
    tickets: [{ id: "std", name: "Standard", price: 5, qty: 800, sold: 500, desc: "Match entry" }]
  }),
  ev({
    id: "startup-demo", title: "Startup Prishtina Demo Day", category: "tech", organizerId: "kth",
    image: "assets/img/digital.jpg", date: "2026-11-13", start: "17:00", end: "20:00",
    venue: "Innovation Centre Kosovo", address: "Innovation Centre Kosovo, Prishtina",
    priceFrom: 10, going: 154,
    summary: "Founders pitch the next wave of Kosovo startups.",
    description: "Watch twelve teams demo, then meet them over drinks.",
    included: ["Demo access", "Networking"],
    tickets: [{ id: "ga", name: "General Admission", price: 10, qty: 290, sold: 154, desc: "Demo day ticket" }]
  }),
  ev({
    id: "wine-fair", title: "Prishtina Wine & Food Fair", category: "food", organizerId: "plp",
    image: "assets/img/wine.jpg", date: "2026-11-14", start: "12:00", end: "20:00",
    venue: "Grand Hotel Prishtina — Exhibition Hall", address: "Grand Hotel Prishtina, Prishtina",
    priceFrom: 18, going: 155,
    summary: "Tastings from Kosovo wineries and local kitchens.",
    description: "A full day of wine, food and producer conversations.",
    included: ["Tasting glass", "Entry"],
    tickets: [{ id: "std", name: "Standard", price: 18, qty: 250, sold: 155, desc: "Fair entry" }]
  }),
  ev({
    id: "jazz-fortress", title: "Jazz Evenings at the Fortress", category: "music", organizerId: "plp",
    image: "assets/img/jazz.jpg", city: "Prizren", lat: 42.209, lng: 20.739,
    date: "2026-11-20", start: "19:30", end: "22:00",
    venue: "Prizren Fortress Amphitheatre", address: "Prizren Fortress Amphitheatre, Prizren",
    priceFrom: 12, going: 48,
    summary: "An open-air jazz evening above Prizren.",
    description: "Local and regional jazz ensembles on the fortress stage.",
    included: ["Seat", "Program"],
    tickets: [{ id: "std", name: "Standard", price: 12, qty: 120, sold: 48, desc: "Concert ticket" }]
  }),
  ev({
    id: "founders-coffee", title: "Founders & Coffee", category: "networking", organizerId: "kth",
    image: "assets/img/networking.jpg", date: "2026-11-24", start: "09:00", end: "11:00",
    venue: "Soma Book Station", address: "Soma Book Station, Prishtina",
    priceFrom: 0, going: 22,
    summary: "Informal coffee for founders and operators.",
    description: "No pitches, just conversation.",
    included: ["Coffee"],
    tickets: [{ id: "free", name: "General", price: 0, qty: 40, sold: 22, desc: "Free meetup" }]
  }),
  ev({
    id: "marathon", title: "Prishtina Marathon", category: "sports", organizerId: "run",
    image: "assets/img/marathon.jpg", featured: true,
    date: "2026-11-30", start: "08:00", end: "14:00",
    venue: "Mother Teresa Boulevard — Start Line", address: "Mother Teresa Boulevard, Prishtina",
    priceFrom: 10, going: 398,
    summary: "The city marathon along Mother Teresa Boulevard.",
    description: "Full marathon, half marathon and 10K races through central Prishtina.",
    included: ["Race bib", "Finisher medal", "Water stations"],
    tickets: [{ id: "std", name: "Standard", price: 10, qty: 900, sold: 398, desc: "Race entry" }]
  }),
  ev({
    id: "blockchain", title: "Blockchain Basics Meetup", category: "tech", organizerId: "kth",
    image: "assets/img/workshop.jpg", status: "pending",
    date: "2026-12-02", start: "18:00", end: "20:00",
    venue: "Kosovo Tech Hub", address: "Kosovo Tech Hub, Prishtina",
    priceFrom: 0, going: 0,
    summary: "A beginner meetup on wallets, keys and public ledgers.",
    description: "Submitted for review.",
    tickets: [{ id: "free", name: "General", price: 0, qty: 80, sold: 0, desc: "Free meetup" }]
  }),
  ev({
    id: "digital-future", title: "Digital Future Conference", category: "tech", organizerId: "kth",
    image: "assets/img/digital.jpg", featured: true, city: "Prizren", lat: 42.2139, lng: 20.7397,
    date: "2026-12-07", start: "09:30", end: "17:00",
    venue: "Hotel Theranda Conference Hall", address: "Hotel Theranda, Prizren",
    priceFrom: 25, going: 123,
    summary: "A day of product, design and digital policy talks.",
    description: "Regional speakers on the future of digital work.",
    included: ["Talks", "Lunch"],
    tickets: [{ id: "std", name: "Standard", price: 25, qty: 360, sold: 123, desc: "Conference ticket" }]
  }),
  ev({
    id: "peja-mountain", title: "Peja Mountain Fest", category: "festivals", organizerId: "plp",
    image: "assets/img/pop-live.jpg", featured: true, city: "Peja", lat: 42.659, lng: 20.288,
    date: "2026-12-27", start: "12:00", end: "23:00",
    venue: "Rugova Valley Stage", address: "Rugova Valley, Peja",
    priceFrom: 20, going: 100,
    summary: "A winter mountain festival with live music.",
    description: "Outdoor stages, local food and mountain air.",
    included: ["Festival wristband"],
    tickets: [{ id: "ga", name: "General Admission", price: 20, qty: 500, sold: 100, desc: "Festival entry" }]
  }),
  ev({
    id: "summer-beats", title: "Summer Beats Festival", category: "festivals", organizerId: "plp",
    image: "assets/img/summer-beats.jpg", featured: true,
    date: "2027-06-15", start: "16:00", end: "23:30",
    venue: "Germia Park Main Stage", address: "Germia Park Main Stage, Prishtina",
    priceFrom: 39, going: 429,
    summary: "The summer festival everyone is already booking.",
    description: "Two stages, food village and a late headline set in Germia Park.",
    included: ["Festival wristband", "Access to both stages"],
    tickets: [{ id: "ga", name: "General Admission", price: 39, qty: 2000, sold: 429, desc: "Festival entry" }]
  }),
  ev({
    id: "rugova-walk", title: "Rugova Heritage Photo Walk", category: "arts", organizerId: "dcl",
    image: "assets/img/museum.jpg", status: "pending", city: "Peja",
    date: "2026-11-22", start: "10:00", end: "14:00",
    venue: "Rugova Canyon", address: "Rugova Canyon, Peja",
    priceFrom: 0, going: 0,
    summary: "A guided photo walk through Rugova heritage sites.",
    description: "Submitted for review.",
    tickets: [{ id: "free", name: "General", price: 0, qty: 25, sold: 0, desc: "Walk ticket" }]
  }),
  ev({
    id: "summit-2027", title: "Kosovo Tech Summit 2027", category: "tech", organizerId: "kth",
    image: "assets/img/summit.jpg", status: "draft",
    date: "2027-10-28", start: "09:00", end: "18:00",
    venue: "Palace of Youth and Sports", address: "Rr. Agim Ramadani, Prishtina",
    priceFrom: 15, going: 0,
    summary: "Next year's summit, still in draft.",
    description: "Draft event.",
    tickets: [{ id: "ga", name: "General Admission", price: 15, qty: 150, sold: 0, desc: "Summit ticket" }]
  }),
  ev({
    id: "comedy-roast", title: "Comedy Roast Kosovo", category: "comedy", organizerId: "crc",
    image: "assets/img/standup.jpg", status: "ended",
    date: "2026-10-18", start: "20:00", end: "22:30",
    venue: "Oda Theatre", address: "Oda Theatre, Prishtina",
    priceFrom: 8, going: 149,
    summary: "A sold-out roast night in Prishtina.",
    description: "Past comedy roast.",
    tickets: [{ id: "std", name: "Standard", price: 8, qty: 180, sold: 149, desc: "Show ticket" }]
  }),
  ev({
    id: "autumn-sounds", title: "Autumn Sounds Concert", category: "music", organizerId: "plp",
    image: "assets/img/hero-concert.jpg", cover: "assets/img/cover-autumn.jpg", status: "ended",
    date: "2026-10-16", start: "20:00", end: "23:00",
    venue: "National Theatre of Kosovo", address: "National Theatre of Kosovo, Prishtina",
    priceFrom: 10, going: 273, rating: 4.6, reviewCount: 14,
    summary: "An orchestral evening of film scores and modern classics.",
    description: "The Kosovo Philharmonic performed a programme of the most loved film scores — from epic adventures to quiet love themes — in the National Theatre.",
    tickets: [{ id: "std", name: "Standard", price: 10, qty: 300, sold: 273, desc: "Concert ticket" }],
    reviews: [
      { initials: "AS", name: "Albin S.", date: "Oct 18, 2026", stars: 4, title: "Really good", body: "Very good event overall. The venue got a bit crowded at the peak, but the experience was excellent." },
      { initials: "YG", name: "Yllka G.", date: "Oct 18, 2026", stars: 5, title: "Loved every minute", body: "The team clearly cares about details. Highly recommended." },
      { initials: "GA", name: "Gresa A.", date: "Oct 18, 2026", stars: 5, title: "Unforgettable night", body: "One of the best events I have been to in Prishtina. Perfect organization from entry to exit." },
      { initials: "LB", name: "Lumbardha B.", date: "Oct 18, 2026", stars: 4, title: "Great experience", body: "Learned a lot and met interesting people. Would love a bit more time for Q&A.", reply: { from: "Prishtina Live Productions", body: "Thank you so much for coming and for the kind words — see you at the next one!" } },
      { initials: "AK", name: "Arta K.", date: "Oct 18, 2026", stars: 5, title: "Goosebumps all night", body: "The orchestra sounded incredible and the film score medley was beautiful. Seats were comfortable and entry was super quick with the QR ticket." },
      { initials: "BM", name: "Blerta M.", date: "Oct 18, 2026", stars: 5, title: "Absolutely worth it", body: "Great atmosphere, great people and everything ran on time. Already waiting for the next one!" }
    ]
  }),
  ev({
    id: "devfest", title: "DevFest Prishtina", category: "tech", organizerId: "kth",
    image: "assets/img/summit.jpg", status: "ended",
    date: "2026-10-03", start: "09:00", end: "18:00",
    venue: "Innovation Centre Kosovo", address: "Innovation Centre Kosovo, Prishtina",
    priceFrom: 10, going: 240,
    summary: "A community conference for developers.",
    description: "Past DevFest edition.",
    tickets: [{ id: "ga", name: "General Admission", price: 10, qty: 300, sold: 240, desc: "Conference ticket" }]
  })
];

TICKETIST.homeReviews = [
  { initials: "GD", name: "Genta D.", event: "Comedy Roast Kosovo", title: "Top quality", body: "Professional setup, amazing content and the QR check-in took two seconds." },
  { initials: "UB", name: "Uran B.", event: "Comedy Roast Kosovo", title: "Unforgettable night", body: "One of the best events I have been to in Prishtina. Perfect organization from entry to exit." },
  { initials: "ZS", name: "Zgjim S.", event: "Comedy Roast Kosovo", title: "Unforgettable night", body: "One of the best events I have been to in Prishtina. Perfect organization from entry to exit." }
];

TICKETIST.seedBookings = [
  { id: "TK-U7XPAURS", userId: "arta", eventId: "tech-summit", status: "confirmed", items: [{ type: "General Admission", qty: 2, price: 15 }, { type: "VIP", qty: 1, price: 35 }], total: 68.25, refundable: false },
  { id: "TK-8G8V8K7G", userId: "arta", eventId: "standup", status: "confirmed", items: [{ type: "Standard", qty: 2, price: 8 }], total: 16.80, refundable: true },
  { id: "TK-7NY6FAZR", userId: "arta", eventId: "urban-nights", status: "confirmed", items: [{ type: "Pre-sale", qty: 2, price: 5 }], total: 16.80, refundable: true },
  { id: "TK-3PEK8KQZ", userId: "arta", eventId: "ai-future", status: "confirmed", items: [{ type: "Standard", qty: 1, price: 30 }], total: 31.52, refundable: true },
  { id: "TK-H9R6A7B", userId: "arta", eventId: "comedy-roast", status: "cancelled", items: [{ type: "Standard", qty: 1, price: 8 }], total: 8.40, refundable: false },
  { id: "TK-PAST01", userId: "arta", eventId: "autumn-sounds", status: "confirmed", items: [{ type: "General Admission", qty: 2, price: 18 }], total: 37.80, refundable: false },
  { id: "TK-PAST02", userId: "arta", eventId: "devfest", status: "confirmed", items: [{ type: "General Admission", qty: 2, price: 10 }], total: 21.00, refundable: false },
  { id: "TK-PAST03", userId: "arta", eventId: "comedy-roast", status: "confirmed", items: [{ type: "Standard", qty: 1, price: 8 }], total: 8.40, refundable: false }
];

TICKETIST.seedTickets = [
  { id: "005410", bookingId: "TK-U7XPAURS", eventId: "tech-summit", userId: "arta", type: "General Admission", code: "QPLM-A1B2-C3D4-E5F6", checkedIn: false },
  { id: "005411", bookingId: "TK-U7XPAURS", eventId: "tech-summit", userId: "arta", type: "General Admission", code: "HJKL-MNPQ-RSTU-VWXY", checkedIn: false },
  { id: "005412", bookingId: "TK-U7XPAURS", eventId: "tech-summit", userId: "arta", type: "VIP", code: "FQVY-BHCF-AXY7-9U3H", checkedIn: false },
  { id: "005420", bookingId: "TK-8G8V8K7G", eventId: "standup", userId: "arta", type: "Standard", code: "STND-UP01-PRIS-HTIN", checkedIn: false },
  { id: "005421", bookingId: "TK-8G8V8K7G", eventId: "standup", userId: "arta", type: "Standard", code: "STND-UP02-PRIS-HTIN", checkedIn: false },
  { id: "005430", bookingId: "TK-7NY6FAZR", eventId: "urban-nights", userId: "arta", type: "Pre-sale", code: "URBN-NITE-0001-AAAA", checkedIn: false },
  { id: "005431", bookingId: "TK-7NY6FAZR", eventId: "urban-nights", userId: "arta", type: "Pre-sale", code: "URBN-NITE-0002-BBBB", checkedIn: false },
  { id: "005440", bookingId: "TK-3PEK8KQZ", eventId: "ai-future", userId: "arta", type: "Standard", code: "AIFU-TURE-0001-CCCC", checkedIn: false },
  { id: "005301", bookingId: "TK-PAST01", eventId: "autumn-sounds", userId: "arta", type: "General Admission", code: "PAST-AUTM-0001-DDDD", checkedIn: true },
  { id: "005302", bookingId: "TK-PAST01", eventId: "autumn-sounds", userId: "arta", type: "General Admission", code: "PAST-AUTM-0002-EEEE", checkedIn: true },
  { id: "005303", bookingId: "TK-PAST02", eventId: "devfest", userId: "arta", type: "General Admission", code: "PAST-DEVF-0001-FFFF", checkedIn: true },
  { id: "005304", bookingId: "TK-PAST02", eventId: "devfest", userId: "arta", type: "General Admission", code: "PAST-DEVF-0002-GGGG", checkedIn: true },
  { id: "005305", bookingId: "TK-PAST03", eventId: "comedy-roast", userId: "arta", type: "Standard", code: "PAST-ROST-0001-HHHH", checkedIn: true }
];

TICKETIST.favorites = ["wine-fair", "jazz-fortress", "marathon", "digital-future", "summer-beats"];

TICKETIST.notifications = [
  { id: "n1", title: "Booking confirmed", body: "Your booking TK-3PEK8KQZ for AI & Future Technologies is confirmed. 1 ticket is ready in your wallet.", time: "2 d ago", unread: true, kind: "booking" },
  { id: "n2", title: "Booking confirmed", body: "Your booking TK-7NY6FAZR for Urban Nights is confirmed.", time: "3 d ago", unread: false, kind: "booking" },
  { id: "n3", title: "Booking cancelled", body: "Your booking TK-H9R6A7B for Comedy Roast Kosovo was cancelled. A refund is on the way.", time: "Oct 21, 2026", unread: false, kind: "cancel" },
  { id: "n4", title: "Event updated", body: "Kosovo Tech Summit 2026: the VIP after-party has moved to the summit terrace.", time: "1 d ago", unread: true, kind: "event" },
  { id: "n5", title: "Reminder: Kosovo Tech Summit 2026", body: "Starts tomorrow at Palace of Youth and Sports (Fri, Oct 30 · 09:00). Have your QR ticket ready.", time: "1 min ago", unread: true, kind: "reminder" }
];

TICKETIST.guestlist = [
  { name: "Arta Krasniqi", email: "attendee@ticketist.com", type: "VIP", code: "FQVY-BHCF-AXY7-9U3H", event: "Kosovo Tech Summit 2026", purchased: "Oct 28, 2026 18:27", status: "valid" },
  { name: "Arta Krasniqi", email: "attendee@ticketist.com", type: "General Admission", code: "NKRZ-E7AS-XAGU-X54Q", event: "Kosovo Tech Summit 2026", purchased: "Oct 28, 2026 18:27", status: "checked", checkedAt: "Oct 28, 18:29" },
  { name: "Zana Kastrati", email: "zana.kastrati@example.com", type: "General Admission", code: "LL28-FZVF-3666-GBST", event: "Kosovo Tech Summit 2026", purchased: "Oct 28, 2026 11:19", status: "valid" },
  { name: "Zana Kastrati", email: "zana.kastrati@example.com", type: "General Admission", code: "434F-65HH-R36X-9WEL", event: "Kosovo Tech Summit 2026", purchased: "Oct 28, 2026 11:19", status: "valid" },
  { name: "Zana Kastrati", email: "zana.kastrati@example.com", type: "General Admission", code: "PA7H-Y7RX-NWTT-CLCC", event: "Kosovo Tech Summit 2026", purchased: "Oct 28, 2026 11:19", status: "valid" },
  { name: "Orges Morina", email: "orges.morina@example.com", type: "Standard", code: "LDXR-P372-3GCE-7BAH", event: "Digital Future Conference", purchased: "Oct 28, 2026 07:50", status: "valid" },
  { name: "Leutrim Rexhepi", email: "leutrim.rexhepi@example.com", type: "General Admission", code: "4RSU-E6DQ-3RGU-WAVV", event: "Kosovo Tech Summit 2026", purchased: "Oct 28, 2026 05:47", status: "valid" },
  { name: "Leutrim Rexhepi", email: "leutrim.rexhepi@example.com", type: "General Admission", code: "8QA3-Q9MV-G6XN-DRUC", event: "Kosovo Tech Summit 2026", purchased: "Oct 28, 2026 05:47", status: "valid" },
  { name: "Lumbardha Hoxha", email: "lumbardha.hoxha@example.com", type: "General Admission", code: "ULEY-E49P-LCFA-4VPY", event: "Kosovo Tech Summit 2026", purchased: "Oct 28, 2026 03:01", status: "valid" }
];

TICKETIST.orgReviews = [
  { initials: "MZ", name: "Mimoza Zeqiri", date: "Oct 5, 2026", event: "DevFest Prishtina", stars: 5, title: "Absolutely worth it", body: "Great atmosphere, great people and everything ran on time. Already waiting for the next one!" },
  { initials: "VK", name: "Visar Kastrati", date: "Oct 5, 2026", event: "DevFest Prishtina", stars: 5, title: "Top quality", body: "Professional setup, amazing content and the QR check-in took two seconds." },
  { initials: "LS", name: "Lumbardha Shala", date: "Oct 5, 2026", event: "DevFest Prishtina", stars: 4, title: "Great experience", body: "Learned a lot and met interesting people. Would love a bit more time for Q&A." },
  { initials: "MM", name: "Mimoza Mustafa", date: "Oct 5, 2026", event: "DevFest Prishtina", stars: 5, title: "Great experience", body: "Learned a lot." }
];

TICKETIST.activity = [
  { who: "Lena Hoxha", initials: "LH", text: "Logged in", time: "just now", action: "auth.login" },
  { who: "Driton Gashi", initials: "DG", text: "Logged in", time: "just now", action: "auth.login" },
  { who: "Driton Gashi", initials: "DG", text: "Logged in", time: "2 min ago", action: "auth.login" },
  { who: "Driton Gashi", initials: "DG", text: "Logged in", time: "2 min ago", action: "auth.login" },
  { who: "Arta Krasniqi", initials: "AK", text: "Booked 2 tickets for Kosovo Tech Summit 2026", time: "4 min ago", action: "booking.created" },
  { who: "Arta Krasniqi", initials: "AK", text: "Logged in", time: "5 min ago", action: "auth.login" },
  { who: "Liridona Dukagjini", initials: "LD", text: "Submitted event Rugova Heritage Photo Walk for review", time: "1 d ago", action: "event.submitted" },
  { who: "Driton Gashi", initials: "DG", text: "Submitted event Blockchain Basics Meetup for review", time: "1 d ago", action: "event.submitted" }
];
