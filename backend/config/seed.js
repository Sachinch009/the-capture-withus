/**
 * Seed Script — Run once to initialize database.
 * Usage: node config/seed.js
 *
 * Creates:
 * - Admin account (from ADMIN_EMAIL + ADMIN_PASSWORD env vars)
 * - Default settings document
 * - Services, Gallery, Testimonials, FAQs from existing website content
 *
 * Idempotent: skips if data already exists. Never overwrites.
 */
import dotenv from "dotenv";
import mongoose from "mongoose";
import Admin from "../models/Admin.js";
import Setting from "../models/Setting.js";
import Service from "../models/Service.js";
import Gallery from "../models/Gallery.js";
import Testimonial from "../models/Testimonial.js";
import Faq from "../models/Faq.js";

dotenv.config();

const dbUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/thecapture";

async function seed() {
  try {
    await mongoose.connect(dbUri);
    console.log("Connected to MongoDB.\n");

    // 
    const adminCount = await Admin.countDocuments();
    if (adminCount === 0) {
      const email = process.env.ADMIN_USERNAME;
      const password = process.env.ADMIN_PASSWORD;

      if (!email || !password) {
        console.error("ERROR: ADMIN_USERNAME and ADMIN_PASSWORD must be set in .env");
        process.exit(1);
      }

      // Password policy: 12+ chars, uppercase, lowercase, number, special char
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{12,}$/;
      if (!passwordRegex.test(password)) {
        console.error(
          "ERROR: Password must be at least 12 characters with uppercase, lowercase, number, and special character."
        );
        process.exit(1);
      }

      await Admin.create({ email, password });
      console.log(`✅ Admin created: ${email}`);
    } else {
      console.log("⏭️  Admin already exists — skipping.");
    }

    // 
    const settingsCount = await Setting.countDocuments();
    if (settingsCount === 0) {
      await Setting.create({
        business: {
          name: "The Capture With Us",
          tagline: "Capturing Stories. Creating Impact.",
          about:
            "A creative studio based in Mathura, specializing in cinematic wedding films, pre-wedding stories, event coverage, and performance-driven digital marketing.",
          logo: "",
          favicon: "",
          hours: "Mon–Sun: 9:00 AM – 8:00 PM",
        },
        contact: {
          phone: "+917579595048",
          whatsapp: "917579595048",
          whatsappMessage: "Hi! I visited your website and I'm interested in your photography/videography services. Can we discuss?",
          email: "hello@thecapturewithus.com",
          address: "Mathura, Uttar Pradesh",
          googleMaps: "",
        },
        social: {
          instagram: "https://www.instagram.com/the_capture_withus",
          facebook: "",
          youtube: "",
          x: "",
          linkedin: "",
        },
        seo: {
          metaTitle:
            "The Capture With Us | Photography & Digital Marketing Studio — Mathura",
          metaDescription:
            "Premium photography, videography, and digital marketing studio based in Mathura, UP. Wedding shoots, pre-wedding sessions, event coverage, and brand campaigns.",
        },
        hero: {
          heading: "We capture stories worth re-living.",
          subHeading:
            "We craft cinematic wedding films, pre-wedding stories, and full event coverage — from birthdays to brand campaigns. Based in Mathura, delivering nationwide.",
          image1: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=800&h=600&fit=crop&q=85",
          image2: "https://images.unsplash.com/photo-1529634597503-139d3726fed5?w=500&h=400&fit=crop&q=85",
          image3: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=500&h=400&fit=crop&q=85",
          stat1Number: "150+",
          stat1Label: "Shoots Delivered",
          stat2Number: "50+",
          stat2Label: "Happy Clients",
          stat3Number: "2+ Yrs",
          stat3Label: "In The Field",
        },
        footer: {
          copyright: "© {year} The Capture With Us. All rights reserved.",
          tagline: "Capturing Stories. Creating Impact.",
        },
        cta: {
          heading: "Ready to create something unforgettable?",
          description:
            "Whether it's your wedding, a brand campaign, or a celebration — let's make it cinematic.",
          buttonText: "Get Started",
        },
        whyChooseUs: [
          {
            iconEmoji: "⭐",
            title: "Experienced Team",
            desc: "A skilled team with extensive experience across weddings, celebrations, live events, and brand projects, committed to delivering exceptional results with every assignment."
          },
          {
            iconEmoji: "📷",
            title: "Professional Photography & Films",
            desc: "High-quality photography and cinematic videography powered by professional equipment, creative direction, and meticulous post-production."
          },
          {
            iconEmoji: "⚡",
            title: "Fast Turnaround & Reliable Delivery",
            desc: "Efficient workflows ensure timely delivery of photos, films, and creative assets without compromising quality or attention to detail."
          },
          {
            iconEmoji: "📍",
            title: "Available Across Uttar Pradesh & Beyond",
            desc: "Based in Mathura and available for projects across Pan India, bringing professional coverage wherever your event or campaign takes place."
          }
        ]
      });
      console.log("✅ Default settings created.");
    } else {
      console.log("⏭️  Settings already exist — skipping.");
    }

    // 
    // Clean up any partial services that may have been inserted without a slug
    // (happens when insertMany bypasses pre-save hooks)
    await Service.deleteMany({ slug: { $exists: false } });
    await Service.deleteMany({ slug: null });

    const serviceCount = await Service.countDocuments();
    if (serviceCount === 0) {
      const servicesData = [
        {
          title: "Wedding Photography & Films",
          description:
            "From intimate traditions to grand celebrations, we capture every emotion, detail, and unforgettable moment with cinematic storytelling and timeless photography.",
          badge: "Most Booked",
          image: "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=600&h=400&fit=crop&crop=faces&q=80",
          order: 0,
        },
        {
          title: "Pre-Wedding & Couple Shoots",
          description:
            "Beautifully crafted pre-wedding and couple sessions designed to reflect your unique story through natural moments, creative direction, and stunning locations.",
          badge: "Creative",
          image: "https://images.unsplash.com/photo-1529634597503-139d3726fed5?w=600&h=400&fit=crop&q=80",
          order: 1,
        },
        {
          title: "Event & Celebration Coverage",
          description:
            "Professional photography and videography for birthdays, engagements, private gatherings, cultural events, and corporate occasions—capturing every moment with precision and creativity.",
          badge: "All Events",
          image: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&h=400&fit=crop&q=80",
          order: 2,
        },
        {
          title: "Digital Marketing & Social Media",
          description:
            "Strategic social media management, content creation, branding, reels production, and performance-driven marketing solutions designed to strengthen your online presence and drive growth.",
          badge: "Agency",
          image: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=600&h=400&fit=crop&q=80",
          order: 3,
        },
      ];
      // Use individual save() so pre-save hooks (slug generation) fire
      for (const data of servicesData) {
        await new Service(data).save();
      }
      console.log(`✅ ${servicesData.length} services created.`);
    } else {
      console.log("⏭️  Services already exist — skipping.");
    }

    // 
    const galleryCount = await Gallery.countDocuments();
    if (galleryCount === 0) {
      const galleryItems = [
        {
          image: "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=600&h=400&fit=crop&crop=faces&q=80",
          alt: "Wedding photography",
          caption: "Wedding Photography & Films",
          category: "Wedding",
          order: 0,
        },
        {
          image: "https://images.unsplash.com/photo-1529634597503-139d3726fed5?w=600&h=400&fit=crop&q=80",
          alt: "Pre-wedding shoot",
          caption: "Pre-Wedding & Couple Shoots",
          category: "Pre Wedding",
          order: 1,
        },
        {
          image: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&h=400&fit=crop&q=80",
          alt: "Birthday celebration",
          caption: "Birthday & Private Celebrations",
          category: "Birthday",
          order: 2,
        },
        {
          image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&h=400&fit=crop&q=80",
          alt: "Celebrity live show",
          caption: "Celebrity & Live Show Coverage",
          category: "Celebrity",
          order: 3,
        },
        {
          image: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=400&fit=crop&q=80",
          alt: "Festival event coverage",
          caption: "Festival & Event Coverage",
          category: "Festival",
          order: 4,
        },
        {
          image: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=600&h=400&fit=crop&q=80",
          alt: "Digital marketing",
          caption: "Digital Marketing & Social Media",
          category: "Digital Marketing",
          order: 5,
        },
      ];
      await Gallery.insertMany(galleryItems);
      console.log(`✅ ${galleryItems.length} gallery items created.`);
    } else {
      console.log("⏭️  Gallery already exists — skipping.");
    }

    // 
    const testimonialCount = await Testimonial.countDocuments();
    if (testimonialCount === 0) {
      const testimonials = [
        {
          name: "Client Name",
          type: "Wedding Client",
          rating: 5,
          review:
            "The team delivered exceptional results and captured every important moment with creativity and professionalism. We couldn\u2019t be happier with the final outcome.",
          displayOrder: 0,
        },
        {
          name: "Client Name",
          type: "Event Client",
          rating: 5,
          review:
            "Professional, responsive, and highly reliable throughout the entire project. The quality of work exceeded our expectations.",
          displayOrder: 1,
        },
        {
          name: "Client Name",
          type: "Business Client",
          rating: 5,
          review:
            "From planning to final delivery, everything was handled seamlessly. The photographs and videos were outstanding.",
          displayOrder: 2,
        },
      ];
      await Testimonial.insertMany(testimonials);
      console.log(`✅ ${testimonials.length} testimonials created.`);
    } else {
      console.log("⏭️  Testimonials already exist — skipping.");
    }

    // 
    const faqCount = await Faq.countDocuments();
    if (faqCount === 0) {
      const faqs = [
        {
          question: "Do you only work in Mathura, or are shoots available in other locations?",
          answer:
            "While we are based in Mathura, our team travels across India to capture weddings, celebrations, corporate events, and brand projects. No matter where your event takes place, we can discuss a customized plan to bring our creative services to you.",
          order: 0,
        },
        {
          question: "What types of events and projects do you cover?",
          answer:
            "We provide photography and videography services for weddings, pre-wedding shoots, engagements, birthdays, anniversaries, corporate events, brand campaigns, and other special occasions. Every project is approached with a focus on storytelling and high-quality visual content.",
          order: 1,
        },
        {
          question: "How can I book a shoot or consultation?",
          answer:
            "Booking with us is simple. You can request a callback through our website, connect with us on WhatsApp, or reach out via Instagram. Our team will discuss your requirements and guide you through the next steps.",
          order: 2,
        },
        {
          question: "When can I expect to receive my final photos and videos?",
          answer:
            "We carefully edit and curate every project to ensure the highest quality. A preview of selected highlights is shared first, followed by the complete collection of professionally edited photos and videos once the post-production process is finished.",
          order: 3,
        },
        {
          question: "Do you offer digital marketing and social media management services?",
          answer:
            "Yes. Beyond photography and videography, we provide end-to-end digital marketing solutions, including social media management, content creation, branding, performance marketing, and online growth strategies to help businesses strengthen their digital presence.",
          order: 4,
        },
      ];
      await Faq.insertMany(faqs);
      console.log(`✅ ${faqs.length} FAQs created.`);
    } else {
      console.log("⏭️  FAQs already exist — skipping.");
    }

    console.log("\n🎉 Seed complete. Database is ready.");
    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err);
    process.exit(1);
  }
}

seed();
