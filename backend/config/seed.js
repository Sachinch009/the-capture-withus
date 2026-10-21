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
          tagline: "Creative Services. Digital Solutions.",
          about: "The Capture With Us is a creative and digital agency based in Mathura, Uttar Pradesh. We provide photography, videography, event management, social media management, digital marketing, website and app development, SEO, and branding services.",
          logo: "",
          favicon: "",
          hours: "Monday–Sunday: 9:00 AM–8:00 PM",
        },
        contact: {
          phone: "+91 7579595048",
          whatsapp: "917579595048",
          whatsappMessage: "Hi! I visited your website and I'm interested in your photography/videography services. Can we discuss?",
          email: "capturewithus.work@gmail.com",
          address: "Mathura, Uttar Pradesh, India",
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
          heading: "Creative Work. Thoughtfully Delivered.",
          subHeading:
            "Based in Mathura, we provide photography, videography, event management, digital marketing, social media management, web development, app development, and SEO services for businesses, organisations, and individuals.",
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
          copyright: "© 2026 The Capture With Us. All rights reserved.",
          tagline: "Capturing Stories. Creating Impact.",
        },
        cta: {
        heading: "Have a Project in Mind?",
        description: "Whether you need event coverage, creative content, digital marketing, or technology services, we’re ready to discuss your requirements.",
        buttonText: "Discuss Your Project",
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
                "question": "What services does The Capture With Us provide?",
                "answer": "We offer photography, videography, event management, social media management, digital marketing, website development, mobile app development, SEO, and branding services.",
                "order": 0
        },
        {
                "question": "Do you work outside Mathura?",
                "answer": "Yes. We are based in Mathura, Uttar Pradesh, and can take up projects in other locations across India, depending on the project requirements.",
                "order": 1
        },
        {
                "question": "What types of events do you cover?",
                "answer": "We cover weddings, pre-wedding shoots, cultural festivals, religious celebrations, concerts, public events, corporate events, private functions, and other special occasions.",
                "order": 2
        },
        {
                "question": "Do you provide event planning and management?",
                "answer": "Yes. We can discuss event planning, coordination, and media coverage based on the type and scale of your event.",
                "order": 3
        },
        {
                "question": "Can you manage our business's social media accounts?",
                "answer": "Yes. Our services can include content planning, post and reel creation, account management, and digital campaign support, depending on your requirements.",
                "order": 4
        },
        {
                "question": "Do you develop websites and mobile applications?",
                "answer": "Yes. We provide website and mobile app development services based on your business needs, scope, and project requirements.",
                "order": 5
        },
        {
                "question": "Do you offer SEO and paid advertising?",
                "answer": "Yes. We offer search engine optimisation (SEO) and digital advertising services. The scope of work and campaign budget are discussed before the project begins.",
                "order": 6
        },
        {
                "question": "How can I request a quote?",
                "answer": "Contact us through the enquiry form, phone, WhatsApp, or email. Share your requirements, location, and expected timeline so we can discuss the project and provide a suitable quote.",
                "order": 7
        },
        {
                "question": "How much do your services cost?",
                "answer": "Pricing depends on the service, project duration, location, deliverables, and resources required. We provide a quote after understanding your requirements.",
                "order": 8
        },
        {
                "question": "How early should I book an event?",
                "answer": "We recommend contacting us as early as possible, especially for weddings, festivals, and large events. Availability is confirmed after discussing your dates and requirements.",
                "order": 9
        },
        {
                "question": "When will I receive my photos and videos?",
                "answer": "Delivery time depends on the project scope, duration, and editing requirements. We discuss the expected timeline before confirming the booking.",
                "order": 10
        },
        {
                "question": "How can I get updates about your latest work?",
                "answer": "Follow us on our social media channels to see recent projects, event coverage, photography, videos, and other creative work.",
                "order": 11
        }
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
