export type WhyChooseItem = {
  title: string;
  description: string;
  icon: string;
};

export type AmenityItem = {
  title: string;
  description: string;
  image: string;
};

export const whyChooseItems: WhyChooseItem[] = [
  {
    title: "Luxury & Comfort Focused",
    description:
      "Guests experience the comfort of consistent, sustainable standards across all properties.",
    icon: "/icons/kifaru-comfort.png",
  },
  {
    title: "Flexible Dining Experiences",
    description:
      "Ensuring authentic, nourishing food and beverage experiences rooted in local culture.",
    icon: "/icons/kifaru-dining.png",
  },
  {
    title: "Personal Coaching Professionals",
    description:
      "Including life coaches, business coaches, and inspirational role models.",
    icon: "/icons/kifaru-coaching-icon.png",
  },
  {
    title: "Unique Homes",
    description:
      "Whether you seek a peaceful sanctuary or a sophisticated space to entertain.",
    icon: "/icons/kifaru-homes.png",
  },
  {
    title: "Reliable & Ethical Mobility Solutions",
    description:
      "Purpose-driven mobility solutions delivering trust, responsibility, and long-term impact.",
    icon: "/icons/kifaru-transport.png",
  },
  {
    title: "Effortless & Human-centered",
    description: "It is a living network of spaces, people, and purpose.",
    icon: "/icons/kifaru-human-centered.png",
  },
];

export const amenityItems: AmenityItem[] = [
  {
    title: "Coworking & co-growing spaces",
    description:
      "A bold coworking environment that takes you out of your comfort zone and into a creative journey.",
    image: "/amenities/coworking.webp",
  },
  {
    title: "WaterSport",
    description:
      "Time on the water through sailing, kitesurfing, surfing, and coastal experiences.",
    image: "/amenities/strandsport.webp",
  },
  {
    title: "Coastal Retreats",
    description:
      "Peaceful beachfront escapes where soft waves, warm sands, and endless horizons create timeless moments.",
    image: "/amenities/coastal.webp",
  },
  {
    title: "African wine tastings & curated events",
    description:
      "African tastings, intimate gatherings, and curated cultural experiences designed to delight the senses.",
    image: "/images/contactbg-3.webp",
  },
  {
    title: "Cultural Art & Heritage Spaces",
    description:
      "Spaces celebrating local artistry, storytelling, heritage, and meaningful exchange.",
    image: "/amenities/ma-cultural.webp",
  },
];
