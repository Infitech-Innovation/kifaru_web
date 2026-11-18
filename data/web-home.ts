export type HomeProperty = {
  id: number;
  name: string;
  slug: string;
  location: string;
  country: string;
  description: string;
  image: string;
  images: string[];
};

export type GalleryItem = {
  id: number;
  title: string;
  image: string;
  wide?: boolean;
};

export type TeamMember = {
  name: string;
  title: string;
  quote: string;
  image: string;
};

export type Testimonial = {
  quote: string;
  author: string;
  location: string;
  property: string;
  image: string;
};

// export const homeProperties: HomeProperty[] = [
//   {
//     id: 1,
//     name: "Ocean Kifaru",
//     slug: "ocean-kifaru",
//     location: "Nyali",
//     country: "Kenya",
//     description:
//       "A coastal retreat shaped for slow mornings, focused work, and meaningful gatherings by the ocean.",
//     image: "/images/nyali.webp",
//     images: [
//       "/images/nyali.webp",
//       "/images/contactbg-1.webp",
//       "/amenities/pool.webp",
//     ],
//   },
//   {
//     id: 2,
//     name: "Msambweni Kifaru",
//     slug: "msambweni-kifaru",
//     location: "Msambweni",
//     country: "Kenya",
//     description:
//       "Private, quiet, and immersive, made for families, founders, and teams looking for space to reconnect.",
//     image: "/images/msabweni.webp",
//     images: [
//       "/images/msabweni.webp",
//       "/images/contactbg-3.webp",
//       "/amenities/out.webp",
//     ],
//   },
//   {
//     id: 3,
//     name: "Kifaru Tech & Bed",
//     slug: "kifaru-tech-bed",
//     location: "Mombasa",
//     country: "Kenya",
//     description:
//       "A base for impact travelers who need comfort, connectivity, local knowledge, and dependable care.",
//     image: "/images/kifaru-about.webp",
//     images: [
//       "/images/kifaru-about.webp",
//       "/images/hero-bg.webp",
//       "/images/jet_skiing.webp",
//     ],
//   },
//   {
//     id: 4,
//     name: "Kifaru Garden House",
//     slug: "kifaru-garden-house",
//     location: "Diani",
//     country: "Kenya",
//     description:
//       "A lush garden hideaway for slow workdays, private dinners, and restorative coastal routines.",
//     image: "/amenities/out.webp",
//     images: [
//       "/amenities/out.webp",
//       "/amenities/unique.webp",
//       "/images/contactbg-2.webp",
//     ],
//   },
//   {
//     id: 5,
//     name: "Kifaru Culture House",
//     slug: "kifaru-culture-house",
//     location: "Old Town",
//     country: "Kenya",
//     description:
//       "A heritage-inspired stay close to art, food, stories, and the living rhythm of the coast.",
//     image: "/amenities/ma-cultural.webp",
//     images: [
//       "/amenities/ma-cultural.webp",
//       "/images/aboutbg.webp",
//       "/images/rhino.webp",
//     ],
//   },
//   {
//     id: 6,
//     name: "Kifaru Pool Residence",
//     slug: "kifaru-pool-residence",
//     location: "Vipingo",
//     country: "Kenya",
//     description:
//       "A relaxed poolside residence made for family stays, group retreats, and warm evenings together.",
//     image: "/amenities/pool.webp",
//     images: [
//       "/amenities/pool.webp",
//       "/images/contactbg-1.webp",
//       "/amenities/massage.webp",
//     ],
//   },
//   {
//     id: 7,
//     name: "Kifaru Wellness Villa",
//     slug: "kifaru-wellness-villa",
//     location: "Kilifi",
//     country: "Kenya",
//     description:
//       "A quiet wellness-focused villa with restorative spaces, soft privacy, and attentive local support.",
//     image: "/amenities/massage.webp",
//     images: [
//       "/amenities/massage.webp",
//       "/amenities/coastal.webp",
//       "/images/contactbg-3.webp",
//     ],
//   },
//   {
//     id: 8,
//     name: "Kifaru Coast House",
//     slug: "kifaru-coast-house",
//     location: "Watamu",
//     country: "Kenya",
//     description:
//       "A bright coastal base for ocean days, creative planning sessions, and effortless movement around town.",
//     image: "/amenities/coastal.webp",
//     images: [
//       "/amenities/coastal.webp",
//       "/images/jet_skiing.webp",
//       "/amenities/unique.webp",
//     ],
//   },
// ];

// export const galleryItems: GalleryItem[] = [
//   {
//     id: 1,
//     title: "Ocean Mornings",
//     image: "/images/contactbg-1.webp",
//     wide: true,
//   },
//   { id: 2, title: "Coastal Energy", image: "/amenities/coastal.webp" },
//   { id: 3, title: "Poolside Pause", image: "/amenities/pool.webp" },
//   {
//     id: 4,
//     title: "Cultural Access",
//     image: "/amenities/ma-cultural.webp",
//     wide: true,
//   },
//   { id: 5, title: "Outdoor Living", image: "/amenities/out.webp" },
//   { id: 6, title: "Water Adventure", image: "/images/jet_skiing.webp" },
//   { id: 7, title: "Private Comfort", image: "/amenities/unique.webp", wide: true },
//   { id: 8, title: "Restorative Care", image: "/amenities/massage.webp" },
// ];

export const teamMembers: TeamMember[] = [
  {
    name: "Olivier Vanden Eynde",
    title: "Partner",
    quote:
      "A pioneer in development cooperation, combining social impact with entrepreneurship across Europe and Kenya.",
    image: "/images/georges.webp",
  },
  {
    name: "Debbie",
    title: "Partner",
    quote:
      "A builder of ventures with a deep commitment to hospitality, finance, and human-centered opportunity.",
    image: "/images/aboutbg.webp",
  },
  {
    name: "Alexander",
    title: "Junior",
    quote:
      "A born global voice shaped by Amsterdam, Brussels, and Mombasa, fluent in diverse cultures and perspectives.",
    image: "/images/contactbg-2.webp",
  },
  {
    name: "Victor Georges Vanden",
    title: "Junior",
    quote:
      "A cross-cultural connector bringing curiosity, warmth, and a global outlook to the Kifaru experience.",
    image: "/images/Victor.webp",
  },
];

// export const testimonials: Testimonial[] = [
//   {
//     quote:
//       "Kifaru handled the details before we even knew we needed them. The stay felt personal, calm, and deeply considered.",
//     author: "Amara Otieno",
//     location: "Kenya",
//     property: "Ocean Kifaru",
//     image: "/images/testimonial-float.webp",
//   },
//   {
//     quote:
//       "The house gave our team privacy and focus, while the local support made every movement effortless.",
//     author: "Jonas Meyer",
//     location: "Belgium",
//     property: "Msambweni Kifaru",
//     image: "/images/contactbg-3.webp",
//   },
//   {
//     quote:
//       "It was more than accommodation. It was a soft landing into the coast, the community, and the purpose of our trip.",
//     author: "Nia Roberts",
//     location: "United Kingdom",
//     property: "Kifaru Tech & Bed",
//     image: "/images/hero-bg.webp",
//   },
//   {
//     quote:
//       "Everything felt beautifully coordinated, from arrival support to quiet recommendations that made the coast feel familiar.",
//     author: "Maya Janssen",
//     location: "Netherlands",
//     property: "Kifaru Garden House",
//     image: "/amenities/out.webp",
//   },
//   {
//     quote:
//       "Our family had enough space to be together and enough privacy to truly rest. That balance is rare.",
//     author: "Brian Mwangi",
//     location: "Kenya",
//     property: "Kifaru Pool Residence",
//     image: "/amenities/pool.webp",
//   },
//   {
//     quote:
//       "The team understood the rhythm of our trip. We could work, host guests, and still feel completely at ease.",
//     author: "Sofia Laurent",
//     location: "France",
//     property: "Ocean Kifaru",
//     image: "/images/contactbg-1.webp",
//   },
//   {
//     quote:
//       "Kifaru made the logistics disappear. Transport, timing, food, and local guidance were all handled with care.",
//     author: "Daniel Okafor",
//     location: "Nigeria",
//     property: "Kifaru Coast House",
//     image: "/amenities/coastal.webp",
//   },
//   {
//     quote:
//       "It felt like staying somewhere with a point of view. Beautiful, grounded, and connected to real people.",
//     author: "Elena Rossi",
//     location: "Italy",
//     property: "Kifaru Culture House",
//     image: "/amenities/ma-cultural.webp",
//   },
//   {
//     quote:
//       "The space gave us clarity. Our leadership retreat was productive without ever feeling rushed or corporate.",
//     author: "Peter Van Dijk",
//     location: "Belgium",
//     property: "Msambweni Kifaru",
//     image: "/images/msabweni.webp",
//   },
//   {
//     quote:
//       "From the first message, the experience felt personal. We were remembered, anticipated, and cared for.",
//     author: "Aisha Khan",
//     location: "United Arab Emirates",
//     property: "Kifaru Wellness Villa",
//     image: "/amenities/massage.webp",
//   },
//   {
//     quote:
//       "The property was calm, but never isolated. We had access to everything we needed, exactly when we needed it.",
//     author: "Noah Williams",
//     location: "United States",
//     property: "Kifaru Tech & Bed",
//     image: "/images/kifaru-about.webp",
//   },
//   {
//     quote:
//       "A refined stay without stiffness. The hospitality felt warm, intelligent, and deeply human.",
//     author: "Lina Abdalla",
//     location: "Tanzania",
//     property: "Ocean Kifaru",
//     image: "/images/contactbg-2.webp",
//   },
//   {
//     quote:
//       "We came for a short break and left with new ideas, new friends, and a better sense of the coast.",
//     author: "Thomas Reed",
//     location: "United Kingdom",
//     property: "Kifaru Coast House",
//     image: "/images/jet_skiing.webp",
//   },
//   {
//     quote:
//       "The house was elegant, but the real luxury was how easy everything felt. Nothing was overdone.",
//     author: "Grace Wanjiru",
//     location: "Kenya",
//     property: "Kifaru Garden House",
//     image: "/amenities/unique.webp",
//   },
//   {
//     quote:
//       "Kifaru connected us to local culture in a way that felt respectful, relaxed, and genuinely memorable.",
//     author: "Mateo Alvarez",
//     location: "Spain",
//     property: "Kifaru Culture House",
//     image: "/images/aboutbg.webp",
//   },
//   {
//     quote:
//       "The support team gave us confidence to host partners, move around, and focus on the purpose of the trip.",
//     author: "Hannah Becker",
//     location: "Germany",
//     property: "Kifaru Tech & Bed",
//     image: "/images/hero-bg.webp",
//   },
//   {
//     quote:
//       "Our stay had space for recovery, reflection, and conversation. It was exactly what our team needed.",
//     author: "Joseph Njoroge",
//     location: "Kenya",
//     property: "Kifaru Wellness Villa",
//     image: "/amenities/massage.webp",
//   },
//   {
//     quote:
//       "The coastal setting was stunning, but the consistency of care is what made us want to return.",
//     author: "Claire Dubois",
//     location: "France",
//     property: "Msambweni Kifaru",
//     image: "/images/contactbg-3.webp",
//   },
//   {
//     quote:
//       "Kifaru felt like a trusted base, not just accommodation. That changed the whole quality of our visit.",
//     author: "Samuel Mensah",
//     location: "Ghana",
//     property: "Kifaru Pool Residence",
//     image: "/amenities/pool.webp",
//   },
//   {
//     quote:
//       "Every recommendation had context. We experienced more because the team understood what mattered to us.",
//     author: "Priya Shah",
//     location: "India",
//     property: "Kifaru Coast House",
//     image: "/amenities/coastal.webp",
//   },
//   {
//     quote:
//       "The villa gave us beauty, privacy, and practical support. It was polished without losing warmth.",
//     author: "Marc De Smet",
//     location: "Belgium",
//     property: "Kifaru Garden House",
//     image: "/amenities/out.webp",
//   },
//   {
//     quote:
//       "We could feel the intention behind the details. Kifaru made the stay both easy and meaningful.",
//     author: "Fatima Ali",
//     location: "Morocco",
//     property: "Ocean Kifaru",
//     image: "/images/nyali.webp",
//   },
//   {
//     quote:
//       "The best part was the balance: beautiful spaces, reliable support, and room to shape our own days.",
//     author: "Oliver Smith",
//     location: "Canada",
//     property: "Kifaru Culture House",
//     image: "/amenities/ma-cultural.webp",
//   },
//   {
//     quote:
//       "For a working retreat, it had the right mix of privacy, connectivity, and inspiring surroundings.",
//     author: "Leah Kimani",
//     location: "Kenya",
//     property: "Kifaru Tech & Bed",
//     image: "/images/kifaru-about.webp",
//   },
// ];
