import express from "express";
import Setting from "../models/Setting.js";
import Service from "../models/Service.js";
import Project from "../models/Project.js";
import CaseStudy from "../models/CaseStudy.js";
import Gallery from "../models/Gallery.js";
import Reel from "../models/Reel.js";
import Testimonial from "../models/Testimonial.js";
import Faq from "../models/Faq.js";

const router = express.Router();

/**
 * Universal site bootstrap endpoint.
 * Returns all public CMS content in a single high-performance query,
 * eliminating connection contention, Render cold-start timeouts, and Unsplash fallbacks.
 * GET /api/bootstrap
 */
router.get("/", async (req, res) => {
  try {
    const [
      settings,
      services,
      projects,
      caseStudies,
      gallery,
      reels,
      testimonials,
      faqs,
    ] = await Promise.all([
      Setting.findOne().lean(),
      Service.find({ active: true }).sort({ order: 1 }).lean(),
      Project.find({ active: true }).sort({ displayOrder: 1, createdAt: -1 }).lean(),
      CaseStudy.find({ active: true }).sort({ displayOrder: 1, createdAt: -1 }).lean(),
      Gallery.find({}).sort({ order: 1 }).lean(),
      Reel.find({ active: true }).sort({ order: 1 }).lean(),
      Testimonial.find({ active: true }).sort({ displayOrder: 1 }).lean(),
      Faq.find({ active: { $ne: false } }).sort({ order: 1 }).lean(),
    ]);

    // Cache control: allow caching on browser/proxy for 30s, stale-while-revalidate for 120s
    res.setHeader("Cache-Control", "public, max-age=30, stale-while-revalidate=120");

    return res.status(200).json({
      success: true,
      data: {
        settings: settings || null,
        services: services || [],
        projects: projects || [],
        caseStudies: caseStudies || [],
        gallery: gallery || [],
        reels: reels || [],
        testimonials: testimonials || [],
        faqs: faqs || [],
      },
    });
  } catch (error) {
    console.error("Bootstrap API error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while bootstrapping site data.",
    });
  }
});

export default router;
