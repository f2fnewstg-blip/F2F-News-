export const BRAND = {
  name: "F2F News Channel",
  tagline: "FACTS 2 FACE",
  colors: {
    navy: "#071B55",
    deep: "#06143D",
    red: "#ED101B",
    bright: "#0755D9",
    white: "#FFFFFF",
    light: "#EEF2FA",
    body: "#1A2033",
  },
  logo: "/images/f2f-logo.png",
  logoDark: "/images/f2f-logo-dark.png",
  favicon: "/favicon.ico",
  /** Public Google Maps share link for the Ameerpet mail branch. */
  mapsUrl: "https://maps.app.goo.gl/NGBSzxu6UA2UXixa9",
} as const;

export const BRANCH_ADDRESS =
  "Mail branch: 6-3-788/9, lane, beside Sri Krishna Sweets, opp. Value Zone Mall Road, Sri Ganesh Nagar, Punjagutta Officers Colony, Ameerpet, Hyderabad, Telangana 500082";

export const BRANCH_MAPS_EMBED =
  "https://www.google.com/maps?q=" +
  encodeURIComponent(
    "6-3-788/9, beside Sri Krishna Sweets, opp. Value Zone Mall Road, Sri Ganesh Nagar, Punjagutta Officers Colony, Ameerpet, Hyderabad, Telangana 500082",
  ) +
  "&hl=en&z=17&output=embed";

/** Channel leadership shown on About Us. */
export const LEADERSHIP = [
  {
    name: "Gaddala Thirupathi Rao",
    role: "CEO / Managing Director",
    image: "/images/gaddala-thirupathi-rao.png",
    bio: "Leading F2F News Channel with a focus on factual Telugu journalism and responsible digital broadcasting.",
  },
  {
    name: "Dasari Guresh",
    role: "Director / Managing Partner",
    image: "/images/dasari-guresh.png",
    bio: "Guiding channel strategy and partnerships to strengthen F2F News Channel’s reach across Telugu audiences.",
  },
  {
    name: "Sri Ram",
    role: "Director",
    image: "/images/sri-ram.png",
    bio: "Supporting channel direction and operations to deliver timely, factual news for Telugu viewers and readers.",
  },
  {
    name: "Gaddala Nagamani",
    role: "Director / Managing Partner",
    image: "/images/gaddala-nagamani.png",
    bio: "Contributing to leadership and management of F2F News Channel with a focus on growth and community trust.",
  },
  {
    name: "Gandu Sandhya",
    role: "Director / Designer",
    image: "/images/gandu-sandhya.png",
    bio: "Leading design and creative direction for F2F News Channel’s digital and visual identity.",
  },
] as const;

/** Newsroom staff shown on About Us. */
export const NEWSROOM_TEAM = [
  {
    name: "Gandu Prashanth",
    role: "Hyderabad Staff Reporter",
    image: "/images/gandu-prashanth.png",
    bio: "Covering Hyderabad news and ground reports for F2F News Channel.",
  },
  {
    name: "N. Hari Prasad",
    role: "Cameraman & Network In-charge",
    image: "/images/n-hari-prasad.png",
    bio: "Handling camera operations and network support for F2F News Channel coverage.",
  },
] as const;

export const DEFAULT_CATEGORIES = [
  { name: "తెలంగాణ", nameen: "Telangana", slug: "telangana", sortorder: 1 },
  { name: "ఆంధ్రప్రదేశ్", nameen: "Andhra Pradesh", slug: "andhra-pradesh", sortorder: 2 },
  { name: "జాతీయ వార్తలు", nameen: "National", slug: "national", sortorder: 3 },
  { name: "అంతర్జాతీయ వార్తలు", nameen: "International", slug: "international", sortorder: 4 },
  { name: "రాజకీయాలు", nameen: "Politics", slug: "politics", sortorder: 5 },
  { name: "సినిమా", nameen: "Cinema", slug: "cinema", sortorder: 6 },
  { name: "క్రీడలు", nameen: "Sports", slug: "sports", sortorder: 7 },
  { name: "వ్యాపారం", nameen: "Business", slug: "business", sortorder: 8 },
  { name: "టెక్నాలజీ", nameen: "Technology", slug: "technology", sortorder: 9 },
  { name: "ఆరోగ్యం", nameen: "Health", slug: "health", sortorder: 10 },
  { name: "క్రైమ్", nameen: "Crime", slug: "crime", sortorder: 11 },
  { name: "విద్య", nameen: "Education", slug: "education", sortorder: 12 },
] as const;

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/latest-news", label: "Latest News" },
  { href: "/categories", label: "Categories" },
  { href: "/videos", label: "Videos" },
  { href: "/live", label: "Live TV" },
  { href: "/about-us", label: "About Us" },
  { href: "/contact-us", label: "Contact" },
  { href: "/advertise-with-us", label: "Advertise" },
] as const;

export const AD_POSITIONS = [
  { value: "home_top", label: "Home — top" },
  { value: "home_mid", label: "Home — mid page" },
  { value: "sidebar", label: "Sidebar" },
  { value: "article_bottom", label: "Article — below content" },
  { value: "footer", label: "Footer" },
] as const;

export type AdPosition = (typeof AD_POSITIONS)[number]["value"];

export const PAGE_SIZE = 12;
export const ADMIN_PAGE_SIZE = 20;
