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

    // Social Links — only render icons for non-empty URLs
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
      image1: { type: String, default: "" },
      image2: { type: String, default: "" },
      image3: { type: String, default: "" },
      stat1Number: { type: String, default: "150+" },
      stat1Label: { type: String, default: "Shoots Delivered" },
      stat2Number: { type: String, default: "50+" },
      stat2Label: { type: String, default: "Happy Clients" },
      stat3Number: { type: String, default: "2+ Yrs" },
      stat3Label: { type: String, default: "In The Field" },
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

    // Featured Coverage
    featuredCoverage: [
      {
        name: { type: String, default: "" },
        image: { type: String, default: "" },
      }
    ],

    // Why Choose Us Section
    whyChooseUs: [
      {
        iconEmoji: { type: String, default: "" },
        title: { type: String, default: "" },
        desc: { type: String, default: "" },
      }
    ],
  },
  {
    timestamps: true,
  }
);

const Setting = mongoose.model("Setting", settingSchema);

export default Setting;
