import mongoose from "mongoose";

const settingSchema = new mongoose.Schema(
  {
    // Business Information
    business: {
      name: { type: String, default: "" },
      tagline: { type: String, default: "" },
      about: { type: String, default: "" },
      logo: { type: String, default: "" },
      favicon: { type: String, default: "" },
      hours: { type: String, default: "" },
    },

    // Contact
    contact: {
      phone: { type: String, default: "" },
      whatsapp: { type: String, default: "" },
      whatsappMessage: { type: String, default: "" },
      email: { type: String, default: "" },
      address: { type: String, default: "" },
      googleMaps: { type: String, default: "" },
    },

    // Social Links
    social: {
      instagram: { type: String, default: "" },
      facebook: { type: String, default: "" },
      youtube: { type: String, default: "" },
      x: { type: String, default: "" },
      linkedin: { type: String, default: "" },
    },

    // SEO
    seo: {
      metaTitle: { type: String, default: "" },
      metaDescription: { type: String, default: "" },
    },

    // Hero Section
    hero: {
      heading: { type: String, default: "" },
      subHeading: { type: String, default: "" },
      
      // Card 1: Events & Festivals
      image1: { type: String, default: "" },
      card1Tag: { type: String, default: "Events & Festivals" },
      card1Title: { type: String, default: "State Festivals & Cultural Events" },
      card1Subtitle: { type: String, default: "Braj Raj Utsav · Janmashtami · Deepotsav" },

      // Card 2: Wedding Films
      image2: { type: String, default: "" },
      card2Tag: { type: String, default: "Wedding Films" },
      card2Title: { type: String, default: "Wedding Films" },

      // Card 3: Web & App Development
      image3: { type: String, default: "" },
      card3Tag: { type: String, default: "Web & App Development" },
      card3Title: { type: String, default: "Custom Web & Apps" },

      // Card 4: Digital Marketing
      image4: { type: String, default: "" },
      card4Tag: { type: String, default: "Digital Marketing" },
      card4Title: { type: String, default: "Social Media & Digital Marketing" },

      stat1Number: { type: String, default: "670+" },
      stat1Label: { type: String, default: "Shoots Delivered" },
      stat2Number: { type: String, default: "55+" },
      stat2Label: { type: String, default: "Happy Clients" },
      stat3Number: { type: String, default: "3+ Yrs" },
      stat3Label: { type: String, default: "In The Field" },
    },

    // Marquee / Moving Text
    marquee: {
      type: [String],
      default: [
        "Photography & Videography",
        "Event Management",
        "Social Media Management",
        "Digital Marketing",
        "Website & App Development",
        "Branding & Creative Design",
        "Search Engine Optimization",
        "Wedding & Event Films"
      ],
    },

    // Footer
    footer: {
      copyright: { type: String, default: "" },
      tagline: { type: String, default: "" },
    },

    // CTA Section
    cta: {
      heading: { type: String, default: "" },
      description: { type: String, default: "" },
      buttonText: { type: String, default: "" },
    },

    // Featured Coverage / Personalities
    featuredCoverage: [
      {
        name: { type: String, default: "" },
        image: { type: String, default: "" },
        badge: { type: String, default: "Public Event" },
        description: { type: String, default: "" },
        active: { type: Boolean, default: true },
      }
    ],

    // Why Choose Us Section
    whyChooseUs: [
      {
        iconName: { type: String, default: "ShieldCheck" },
        title: { type: String, default: "" },
        desc: { type: String, default: "" },
        accent: { type: String, default: "from-[#e8a020] to-[#f5c269]" },
      }
    ],
  },
  {
    timestamps: true,
  }
);

const Setting = mongoose.model("Setting", settingSchema);

export default Setting;
