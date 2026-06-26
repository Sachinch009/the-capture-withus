import { Camera, Video, Megaphone } from "lucide-react";

export const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5001/api";
export const WHATSAPP_NUMBER = "917579595048";
export const WHATSAPP_MESSAGE = "Hi! I visited your website and I'm interested in your photography/videography services. Can we discuss?";

export const SERVICES = [
  { 
    id: "wedding",
    icon: Camera, 
    title: "Wedding Photography & Films", 
    desc: "From intimate traditions to grand celebrations, we capture every emotion, detail, and unforgettable moment with cinematic storytelling and timeless photography.", 
    tag: "Most Booked" 
  },
  { 
    id: "pre-wedding",
    icon: Camera, 
    title: "Pre-Wedding & Couple Shoots", 
    desc: "Beautifully crafted pre-wedding and couple sessions designed to reflect your unique story through natural moments, creative direction, and stunning locations.", 
    tag: "Creative" 
  },
  { 
    id: "events",
    icon: Video, 
    title: "Event & Celebration Coverage", 
    desc: "Professional photography and videography for birthdays, engagements, private gatherings, cultural events, and corporate occasions—capturing every moment with precision and creativity.", 
    tag: "All Events" 
  },
  { 
    id: "marketing",
    icon: Megaphone, 
    title: "Digital Marketing & Social Media", 
    desc: "Strategic social media management, content creation, branding, reels production, and performance-driven marketing solutions designed to strengthen your online presence and drive growth.", 
    tag: "Agency" 
  },
];

export const GALLERY_IMAGES = [
  { src: "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=600&h=400&fit=crop&crop=faces&q=80", alt: "Wedding photography", label: "Wedding Photography & Films" },
  { src: "https://images.unsplash.com/photo-1529634597503-139d3726fed5?w=600&h=400&fit=crop&q=80", alt: "Pre-wedding shoot", label: "Pre-Wedding & Couple Shoots" },
  { src: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&h=400&fit=crop&q=80", alt: "Birthday celebration", label: "Birthday & Private Celebrations" },
  { src: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&h=400&fit=crop&q=80", alt: "Celebrity live show", label: "Celebrity & Live Show Coverage" },
  { src: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=400&fit=crop&q=80", alt: "Festival event coverage", label: "Festival & Event Coverage" },
  { src: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=600&h=400&fit=crop&q=80", alt: "Digital marketing", label: "Digital Marketing & Social Media" },
];

export const EVENT_TYPES = [
  "Wedding Shoot",
  "Pre-Wedding / Couple Shoot",
  "Birthday / Party Coverage",
  "Engagement Ceremony",
  "Event Coverage (Other)",
  "Digital Marketing / Reels",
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
    q: "Do you only work in Mathura, or are shoots available in other locations?",
    a: "While we are based in Mathura, our team travels across India to capture weddings, celebrations, corporate events, and brand projects. No matter where your event takes place, we can discuss a customized plan to bring our creative services to you."
  },
  {
    q: "What types of events and projects do you cover?",
    a: "We provide photography and videography services for weddings, pre-wedding shoots, engagements, birthdays, anniversaries, corporate events, brand campaigns, and other special occasions. Every project is approached with a focus on storytelling and high-quality visual content."
  },
  {
    q: "How can I book a shoot or consultation?",
    a: "Booking with us is simple. You can request a callback through our website, connect with us on WhatsApp, or reach out via Instagram. Our team will discuss your requirements and guide you through the next steps."
  },
  {
    q: "When can I expect to receive my final photos and videos?",
    a: "We carefully edit and curate every project to ensure the highest quality. A preview of selected highlights is shared first, followed by the complete collection of professionally edited photos and videos once the post-production process is finished."
  },
  {
    q: "Do you offer digital marketing and social media management services?",
    a: "Yes. Beyond photography and videography, we provide end-to-end digital marketing solutions, including social media management, content creation, branding, performance marketing, and online growth strategies to help businesses strengthen their digital presence."
  }
];

export const TESTIMONIALS = [
  {
    quote: "The team delivered exceptional results and captured every important moment with creativity and professionalism. We couldn\u2019t be happier with the final outcome.",
    name: "Client Name",
    type: "Wedding Client",
  },
  {
    quote: "Professional, responsive, and highly reliable throughout the entire project. The quality of work exceeded our expectations.",
    name: "Client Name",
    type: "Event Client",
  },
  {
    quote: "From planning to final delivery, everything was handled seamlessly. The photographs and videos were outstanding.",
    name: "Client Name",
    type: "Business Client",
  },
];

export const WHY_CHOOSE_US = [
  {
    iconName: "Star",
    title: "Experienced Team",
    desc: "A skilled team with extensive experience across weddings, celebrations, live events, and brand projects, committed to delivering exceptional results with every assignment.",
    accent: "from-[#e8a020] to-[#f5c269]"
  },
  {
    iconName: "Camera",
    title: "Professional Photography & Videography",
    desc: "High-quality photography and cinematic videography powered by professional equipment, creative storytelling, and meticulous post-production.",
    accent: "from-[#e8a020] to-[#b37010]"
  },
  {
    iconName: "Zap",
    title: "Fast Turnaround & Reliable Delivery",
    desc: "Efficient workflows ensure timely delivery of photos, films, and creative assets without compromising quality or attention to detail.",
    accent: "from-[#f5c269] to-[#e8a020]"
  },
  {
    iconName: "MapPin",
    title: "Available Across Uttar Pradesh & Beyond",
    desc: "Based in Mathura and available for projects across Pan India, bringing professional coverage wherever your event or campaign takes place.",
    accent: "from-[#b37010] to-[#e8a020]"
  },
];

export const FEATURED_ARTISTS = [
  { name: "Yogi Adityanath ji", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&q=80" },
  { name: "Hema Malini", image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop&q=80" },
  { name: "Kanhaiya Mittal", image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=100&h=100&fit=crop&q=80" },
  { name: "Simar Kaur", image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=100&h=100&fit=crop&q=80" },
];
