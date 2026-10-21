import { 
  Camera, 
  Video, 
  Megaphone, 
  Globe, 
  Smartphone, 
  Palette, 
  Sparkles, 
  Building2, 
  Award, 
  Calendar, 
  Layers, 
  ShieldCheck, 
  Flame, 
  Share2, 
  Search, 
  Laptop, 
  Users 
} from "lucide-react";

const rawApiUrl = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
const hostBase = rawApiUrl.endsWith("/api") ? rawApiUrl.slice(0, -4) : rawApiUrl;
export const API_BASE = hostBase ? `${hostBase}/api` : "/api";
export const WHATSAPP_NUMBER = "917579595048";
export const WHATSAPP_MESSAGE = "Hi! I visited your website and I'm interested in discussing an agency project / service. Can we connect?";

// Comprehensive Agency Service Pillars
export const AGENCY_SERVICE_PILLARS = [
  {
    id: "media-production",
    tab: "Photography & Video",
    title: "Photography, Videography & Film Production",
    badge: "MEDIA PRODUCTION",
    tagline: "Professional visual content for weddings, events, advertisements, and commercial projects.",
    icon: Camera,
    accent: "from-[#e8a020] to-[#f5c269]",
    services: [
      { name: "Wedding Films & Photography", desc: "Wedding photography, cinematic films, pre-wedding shoots, and candid photography." },
      { name: "Commercial & Advertising Films", desc: "Promotional videos, product photography, brand films, and advertising content." },
      { name: "Live Events & Multi-Camera Production", desc: "Photography, videography, and multi-camera coverage for concerts, conferences, and live events." }
    ]
  },
  {
    id: "events-management",
    tab: "Event Management",
    title: "Event Planning & Management",
    badge: "EVENT SERVICES",
    tagline: "Planning, coordination, and media coverage for cultural festivals, corporate events, and private celebrations.",
    icon: Calendar,
    accent: "from-[#f5c269] to-[#e8a020]",
    services: [
      { name: "Cultural Festivals & Public Events", desc: "Event planning, coordination, and coverage for festivals and public celebrations." },
      { name: "Corporate Events & Conferences", desc: "Event coordination, stage arrangements, and media coverage for business events and conferences." },
      { name: "Private Events & Celebrations", desc: "Planning and coordination for weddings, anniversaries, private parties, and special occasions." }
    ]
  },
  {
    id: "digital-marketing",
    tab: "Digital Marketing",
    title: "Social Media & Digital Marketing",
    badge: "DIGITAL MARKETING",
    tagline: "Digital marketing and content services to help businesses build their online presence and reach their target audience.",
    icon: Megaphone,
    accent: "from-[#e8a020] to-[#b37010]",
    services: [
      { name: "Social Media Content & Reels", desc: "Short-form videos, social media creatives, and content planning for digital platforms." },
      { name: "Digital Advertising", desc: "Paid advertising campaigns on platforms such as Google and Meta, with performance tracking." },
      { name: "Public Relations & Influencer Marketing", desc: "Influencer collaborations, promotional campaigns, and digital brand communication." }
    ]
  },
  {
    id: "web-app-tech",
    tab: "Web & App Development",
    title: "Website & Mobile App Development",
    badge: "TECHNOLOGY SERVICES",
    tagline: "Websites and mobile applications designed around business requirements, usability, and performance.",
    icon: Laptop,
    accent: "from-[#b37010] to-[#e8a020]",
    services: [
      { name: "Website & Web Application Development", desc: "Business websites, custom web applications, and content management systems." },
      { name: "Mobile App Development", desc: "Mobile application development for Android and iOS, based on project requirements." },
      { name: "Search Engine Optimization (SEO)", desc: "Technical SEO, on-page optimization, and local SEO to improve search visibility." }
    ]
  }
];

// Fallback legacy services array for backwards compatibility
export const SERVICES = [
  { 
    id: "wedding",
    icon: Camera, 
    title: "Wedding Photography & Films", 
    badge: "WEDDINGS",
    description: "Wedding photography, cinematic films, pre-wedding shoots, and candid photography.",
    location: "MATHURA & PAN-INDIA"
  },
  { 
    id: "pre-wedding",
    icon: Camera, 
    title: "Pre-Wedding & Couple Shoots", 
    badge: "COUPLE SHOOTS",
    description: "Pre-wedding and couple photography at locations suited to each shoot.",
    location: "MATHURA & PAN-INDIA"
  },
  { 
    id: "events",
    icon: Video, 
    title: "Event Photography & Videography", 
    badge: "EVENTS",
    description: "Photo and video coverage for cultural events, celebrations, and corporate gatherings.",
    location: "MATHURA & PAN-INDIA"
  },
  { 
    id: "marketing",
    icon: Megaphone, 
    title: "Digital Marketing & Social Media", 
    badge: "DIGITAL MARKETING",
    description: "Social media management, content creation, reels, and digital advertising.",
    location: "MATHURA & PAN-INDIA"
  },
  { 
    id: "tech",
    icon: Laptop, 
    title: "Website & App Development", 
    badge: "WEB & APP DEVELOPMENT",
    description: "Website and mobile application development based on business requirements.",
    location: "MATHURA & PAN-INDIA"
  }
];

// Major Cultural & Institutional Projects
export const MAJOR_PROJECTS = [
  {
    id: "braj-raj-utsav-2025",
    title: "Braj Raj Utsav 2025",
    client: "Brajteerth Vikas Parishad",
    subtitle: "Event Coverage · Photography · Reel Production · Social Media Management",
    category: "Cultural Festival",
    location: "Mathura–Vrindavan, Uttar Pradesh",
    badge: "Cultural Festival",
    year: "2025",
    tags: ["Event Coverage", "Photography", "Reel Production", "Social Media Management"],
    summary: "Event photography, multiple reels, and social media page management for Braj Raj Utsav 2025, documenting the festival’s cultural programmes and celebrations over 14 days.",
    buttonText: "Discuss a Similar Project",
    image: "/uploads/1792600714833-355183.jpg"
  },
  {
    id: "janmashtami-2025-krishnotsav",
    title: "Janmashtami 2025 – Krishnotsav",
    client: "Brajteerth Vikas Parishad",
    subtitle: "Event Coverage · Photography · Reel Production",
    category: "Cultural & Religious Festival",
    location: "Mathura, Uttar Pradesh",
    badge: "Cultural & Religious Festival",
    year: "2025",
    tags: ["Event Coverage", "Photography", "Reel Production"],
    summary: "Photography and multiple reels documenting Janmashtami and Krishnotsav celebrations as part of an event-coverage assignment for Brajteerth Vikas Parishad.",
    buttonText: "Discuss a Similar Project",
    image: "/uploads/1792604496028-141035.jpg"
  },
  {
    id: "rangotsav-2026-braj-holi",
    title: "Rangotsav 2026 — Braj Holi",
    client: "Brajteerth Vikas Parishad",
    subtitle: "Government Event Coverage",
    category: "Cultural Festival",
    location: "Barsana · Nandgaon · Vrindavan",
    badge: "Cultural Festival",
    year: "2026",
    tags: ["Cultural Festival", "Government Event Coverage", "Photography & Videography", "Reel Production"],
    summary: "Event photography, videography, and multiple reels documenting Holi celebrations across the Braj region as part of a government event-coverage assignment for Brajteerth Vikas Parishad.",
    buttonText: "Discuss a Similar Project",
    image: "/uploads/1792604345268-373132.jpg"
  },
  {
    id: "ayodhya-deepotsav-2024",
    title: "Ayodhya Deepotsav 2024",
    client: "Uttar Pradesh Tourism",
    subtitle: "Government Event Coverage · Photography · Reel Production",
    category: "Cultural Festival",
    location: "Ayodhya, Uttar Pradesh",
    badge: "Cultural Festival",
    year: "2024",
    tags: ["Government Event Coverage", "Photography", "Reel Production"],
    summary: "Event photography and multiple reels covering Ayodhya’s Deepotsav celebrations for Uttar Pradesh Tourism as part of a government tourism assignment.",
    buttonText: "Discuss a Similar Project",
    image: "/uploads/1792603802700-201427.mov"
  },
  {
    id: "dev-deepawali-2025",
    title: "Dev Deepawali 2025",
    client: "Uttar Pradesh Tourism",
    subtitle: "Government Event Coverage · Photography · Reel Production",
    category: "Cultural & Religious Festival",
    location: "Varanasi, Uttar Pradesh",
    badge: "Cultural & Religious Festival",
    year: "2025",
    tags: ["Government Event Coverage", "Photography", "Reel Production"],
    summary: "Event photography and multiple reels documenting the Dev Deepawali celebrations in Varanasi for Uttar Pradesh Tourism as part of a government tourism assignment.",
    buttonText: "Discuss a Similar Project",
    image: "/uploads/dev-deepawali-2025.jpg"
  }
];

// Featured Personalities Coverage
export const FEATURED_PERSONALITIES = [
  {
    id: "yogi-adityanath",
    name: "Yogi Adityanath ji",
    badge: "Public Event",
    description: "Event photography and videography featuring Shri Yogi Adityanath.",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&h=300&fit=crop&crop=faces&q=85"
  },
  {
    id: "hema-malini",
    name: "Hema Malini",
    badge: "Public Figure",
    description: "Event coverage featuring Smt. Hema Malini.",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&h=300&fit=crop&crop=faces&q=85"
  },
  {
    id: "kanhaiya-mittal",
    name: "Kanhaiya Mittal",
    badge: "Live Performance",
    description: "Live performance photography and videography featuring Kanhaiya Mittal.",
    image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop&q=85"
  },
  {
    id: "simar-kaur",
    name: "Simar Kaur",
    badge: "Live Performance",
    description: "Live performance photography and videography featuring Simar Kaur.",
    image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=300&h=300&fit=crop&q=85"
  },
  {
    id: "ram-nath-kovind",
    name: "Shri Ram Nath Kovind",
    badge: "Former President of India",
    description: "Event coverage featuring Shri Ram Nath Kovind, former President of India.",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop&crop=faces&q=85"
  }
];

// Detailed Case Studies
export const CASE_STUDIES = [
  {
    id: "cs-braj-raj",
    title: "Braj Raj Utsav 2025",
    client: "Cultural Festival",
    timeline: "14-Day Event",
    metrics: ["14-Day Event", "65+ Reels Created", "Photography & Social Media Management"],
    brief: "Photography and videography coverage, social media content creation, and page management throughout the festival.",
    execution: "Created 65+ reels, captured event photographs, and managed the event's social media page during the festival.",
    image: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800&h=500&fit=crop&q=85",
    tags: ["Cultural Festival", "Event Coverage", "Social Media"],
    scopeLabel: "The Work",
    contributionLabel: "Our Contribution",
    highlightLabel: "Key Highlight",
    buttonText: "Discuss a Similar Project"
  },
  {
    id: "cs-royal-wedding",
    title: "Wedding Photography & Film Coverage",
    client: "Wedding Photography & Videography",
    timeline: "",
    metrics: ["Wedding Photography", "Cinematic Videography", "Event Coverage"],
    brief: "Photography and videography coverage of wedding ceremonies and related events.",
    execution: "Capturing key moments, wedding rituals, and candid photographs throughout the celebrations.",
    image: "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=800&h=500&fit=crop&q=85",
    tags: ["Weddings", "Cinematic Films", "Photography"],
    scopeLabel: "The Work",
    contributionLabel: "Our Contribution",
    highlightLabel: "Key Highlight",
    buttonText: "Discuss a Similar Project"
  },
  {
    id: "cs-digital-brand",
    title: "Digital Marketing & Web Development Services",
    client: "Digital Marketing & Web Development",
    timeline: "",
    metrics: ["Social Media Management", "Digital Marketing", "Website Development"],
    brief: "Social media management, digital marketing, and website development services for businesses.",
    execution: "Creating social media content, managing digital campaigns, and developing websites based on business requirements.",
    image: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=800&h=500&fit=crop&q=85",
    tags: ["Digital Marketing", "Web Development", "Social Media"],
    scopeLabel: "The Work",
    contributionLabel: "Our Contribution",
    highlightLabel: "Key Highlight",
    buttonText: "Discuss a Similar Project"
  }
];

export const GALLERY_IMAGES = [
  { 
    src: "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=600&h=400&fit=crop&crop=faces&q=80", 
    alt: "Wedding Photography & Films", 
    label: "Wedding Photography & Films", 
    category: "Weddings & Pre-Wedding" 
  },
  { 
    src: "https://images.unsplash.com/photo-1529634597503-139d3726fed5?w=600&h=400&fit=crop&q=80", 
    alt: "Pre-Wedding & Couple Shoots", 
    label: "Pre-Wedding & Couple Shoots", 
    category: "Weddings & Pre-Wedding" 
  },
  { 
    src: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=400&fit=crop&q=80", 
    alt: "Festival & Event Coverage", 
    label: "Festival & Event Coverage", 
    category: "Cultural Events" 
  },
  { 
    src: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&h=400&fit=crop&q=80", 
    alt: "Live Performance Coverage", 
    label: "Live Performance Coverage", 
    category: "Live Performances" 
  },
  { 
    src: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&h=400&fit=crop&q=80", 
    alt: "Birthday & Private Celebrations", 
    label: "Birthday & Private Celebrations", 
    category: "Celebrations" 
  },
  { 
    src: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=600&h=400&fit=crop&q=80", 
    alt: "Social Media & Digital Marketing", 
    label: "Social Media & Digital Marketing", 
    category: "Digital Marketing" 
  }
];

export const EVENT_TYPES = [
  "Mega Event & Cultural Festival Coverage",
  "Corporate Summit & VIP Conference",
  "Wedding Cinema & Photography",
  "Pre-Wedding & Couple Story",
  "Social Media & Viral Reels Campaign",
  "Website & Web Application Development",
  "Mobile App Development (iOS/Android)",
  "Brand Identity & Creative Design Suite",
  "Other Creative / Digital Inquiry"
];

export const EMPTY_FORM = {
  name: "",
  phone: "",
  email: "",
  eventType: "",
  eventStartDate: "",
  eventEndDate: "",
  location: "",
  message: "",
  preferredTime: "",
};

export const FAQ_DATA = [
  {
    "q": "What services does The Capture With Us provide?",
    "a": "We offer photography, videography, event management, social media management, digital marketing, website development, mobile app development, SEO, and branding services."
  },
  {
    "q": "Do you work outside Mathura?",
    "a": "Yes. We are based in Mathura, Uttar Pradesh, and can take up projects in other locations across India, depending on the project requirements."
  },
  {
    "q": "What types of events do you cover?",
    "a": "We cover weddings, pre-wedding shoots, cultural festivals, religious celebrations, concerts, public events, corporate events, private functions, and other special occasions."
  },
  {
    "q": "Do you provide event planning and management?",
    "a": "Yes. We can discuss event planning, coordination, and media coverage based on the type and scale of your event."
  },
  {
    "q": "Can you manage our business's social media accounts?",
    "a": "Yes. Our services can include content planning, post and reel creation, account management, and digital campaign support, depending on your requirements."
  },
  {
    "q": "Do you develop websites and mobile applications?",
    "a": "Yes. We provide website and mobile app development services based on your business needs, scope, and project requirements."
  },
  {
    "q": "Do you offer SEO and paid advertising?",
    "a": "Yes. We offer search engine optimisation (SEO) and digital advertising services. The scope of work and campaign budget are discussed before the project begins."
  },
  {
    "q": "How can I request a quote?",
    "a": "Contact us through the enquiry form, phone, WhatsApp, or email. Share your requirements, location, and expected timeline so we can discuss the project and provide a suitable quote."
  },
  {
    "q": "How much do your services cost?",
    "a": "Pricing depends on the service, project duration, location, deliverables, and resources required. We provide a quote after understanding your requirements."
  },
  {
    "q": "How early should I book an event?",
    "a": "We recommend contacting us as early as possible, especially for weddings, festivals, and large events. Availability is confirmed after discussing your dates and requirements."
  },
  {
    "q": "When will I receive my photos and videos?",
    "a": "Delivery time depends on the project scope, duration, and editing requirements. We discuss the expected timeline before confirming the booking."
  },
  {
    "q": "How can I get updates about your latest work?",
    "a": "Follow us on our social media channels to see recent projects, event coverage, photography, videos, and other creative work."
  }
];

export const TESTIMONIALS = [
  {
    _id: "t-1",
    quote: "The team delivered exceptional results and captured every important moment with creativity and professionalism. We couldn't be happier with the final outcome.",
    name: "Rahul Shrivastava",
    type: "Wedding Client",
    rating: 5,
    isVerified: true
  },
  {
    _id: "t-2",
    quote: "Professional, responsive, and highly reliable throughout the entire project. The quality of work exceeded our expectations.",
    name: "Deepesh Kumar",
    type: "Event Client",
    rating: 5,
    isVerified: true
  },
  {
    _id: "t-3",
    quote: "From planning to final delivery, everything was handled seamlessly. The photographs and videos were outstanding.",
    name: "Sanjeev Bansal",
    type: "Event Client",
    rating: 5,
    isVerified: true
  }
];

export const WHY_CHOOSE_US = [
  {
    iconName: "ShieldCheck",
    title: "Creative & Technical Services",
    desc: "We offer photography, videography, content production, and digital services to meet a wide range of project requirements.",
    accent: "from-[#e8a020] to-[#f5c269]"
  },
  {
    iconName: "Award",
    title: "Event Experience",
    desc: "Our work includes cultural festivals, public events, live performances, and celebrations, with attention to planning and coordination.",
    accent: "from-[#e8a020] to-[#b37010]"
  },
  {
    iconName: "Layers",
    title: "Creative & Digital Services",
    desc: "From visual content and social media management to website development and digital marketing, we provide services for both creative and business needs.",
    accent: "from-[#f5c269] to-[#e8a020]"
  },
  {
    iconName: "MapPin",
    title: "Based in Mathura, Available Pan-India",
    desc: "Based in Mathura, Uttar Pradesh, we undertake projects in Mathura and other locations across India, depending on project requirements.",
    accent: "from-[#b37010] to-[#e8a020]"
  }
];

export const FEATURED_ARTISTS = [
  { name: "Shri Yogi Adityanath", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&h=120&fit=crop&q=80" },
  { name: "Shri Ram Nath Kovind", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&h=120&fit=crop&q=80" },
  { name: "Smt. Hema Malini", image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&h=120&fit=crop&q=80" },
  { name: "Kanhaiya Mittal", image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=120&h=120&fit=crop&q=80" },
  { name: "Simar Kaur", image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=120&h=120&fit=crop&q=80" },
];
