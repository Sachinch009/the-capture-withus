import { useState, useEffect, lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { Toaster } from "sonner";
import { Loader2 } from "lucide-react";
import { apiFetch } from "../utils/api";

// Context
import { AuthProvider } from "../context/AuthContext";

// Fallback Defaults (Fault Tolerance)
import {
  SERVICES as DEFAULT_SERVICES,
  MAJOR_PROJECTS as DEFAULT_MAJOR_PROJECTS,
  CASE_STUDIES as DEFAULT_CASE_STUDIES,
  GALLERY_IMAGES as DEFAULT_GALLERY,
  TESTIMONIALS as DEFAULT_TESTIMONIALS,
  FAQ_DATA as DEFAULT_FAQS,
} from "../data/constants";

// Public Components
import Navbar from "../components/Navbar";
import HeroSection from "../components/HeroSection";
import MovingText from "../components/MovingText";
import MajorProjectsSection from "../components/MajorProjectsSection";
import PersonalitiesSection from "../components/PersonalitiesSection";
import ServicesSection from "../components/ServicesSection";
import CaseStudiesSection from "../components/CaseStudiesSection";
import WhyChooseUs from "../components/WhyChooseUs";
import GallerySection from "../components/GallerySection";
import FeaturedReels from "../components/FeaturedReels";
import InstagramFollowCta from "../components/InstagramFollowCta";
import TestimonialsSection from "../components/TestimonialsSection";
import FaqSection from "../components/FaqSection";
import CtaSection from "../components/CtaSection";
import CallbackPage from "../components/CallbackPage";
import Footer from "../components/Footer";
import WhatsAppButton from "../components/WhatsAppButton";
import NotFoundPage from "../components/NotFoundPage";

// Admin Components (Lazy loaded to reduce initial bundle size for public visitors)
const AdminLayout = lazy(() => import("../components/admin/AdminLayout"));
const AdminLogin = lazy(() => import("../components/admin/AdminLogin"));
const Dashboard = lazy(() => import("../components/admin/Dashboard"));
const LeadsManager = lazy(() => import("../components/admin/LeadsManager"));
const ProjectsManager = lazy(() => import("../components/admin/ProjectsManager"));
const CaseStudiesManager = lazy(() => import("../components/admin/CaseStudiesManager"));
const SettingsManager = lazy(() => import("../components/admin/SettingsManager"));
const ServicesManager = lazy(() => import("../components/admin/ServicesManager"));
const GalleryManager = lazy(() => import("../components/admin/GalleryManager"));
const ReelsManager = lazy(() => import("../components/admin/ReelsManager"));
const TestimonialsManager = lazy(() => import("../components/admin/TestimonialsManager"));
const FAQsManager = lazy(() => import("../components/admin/FAQsManager"));

const BOOTSTRAP_CACHE_KEY = "cwu_site_bootstrap_v1";

function getInitialBootstrap() {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(BOOTSTRAP_CACHE_KEY) || localStorage.getItem(BOOTSTRAP_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") return parsed;
  } catch (e) {
    // Ignore parse error
  }
  return null;
}

function PublicSite() {
  const cachedData = getInitialBootstrap();

  const [currentPage, setCurrentPage] = useState("home");
  const [settings, setSettings] = useState(cachedData?.settings || null);
  const [services, setServices] = useState(
    Array.isArray(cachedData?.services) && cachedData.services.length > 0
      ? cachedData.services
      : DEFAULT_SERVICES
  );
  const [projects, setProjects] = useState(
    Array.isArray(cachedData?.projects) && cachedData.projects.length > 0
      ? cachedData.projects
      : DEFAULT_MAJOR_PROJECTS
  );
  const [caseStudies, setCaseStudies] = useState(
    Array.isArray(cachedData?.caseStudies) && cachedData.caseStudies.length > 0
      ? cachedData.caseStudies
      : DEFAULT_CASE_STUDIES
  );
  const [gallery, setGallery] = useState(
    Array.isArray(cachedData?.gallery) && cachedData.gallery.length > 0
      ? cachedData.gallery
      : DEFAULT_GALLERY
  );
  const [reels, setReels] = useState(cachedData?.reels || []);
  const [testimonials, setTestimonials] = useState(
    Array.isArray(cachedData?.testimonials) && cachedData.testimonials.length > 0
      ? cachedData.testimonials
      : DEFAULT_TESTIMONIALS
  );
  const [faqs, setFaqs] = useState(
    Array.isArray(cachedData?.faqs) && cachedData.faqs.length > 0
      ? cachedData.faqs
      : DEFAULT_FAQS
  );
  // Show spinner only on the very first visit while Render responds.
  // If cache exists, render live content immediately with 0ms latency.
  const [loading, setLoading] = useState(!cachedData);

  // Sync scroll to top on page change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentPage]);

  const applySettings = (settingsData) => {
    if (!settingsData) return;
    setSettings(settingsData);
    if (settingsData.seo) {
      document.title = settingsData.seo.metaTitle || "The Capture With Us";
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute("content", settingsData.seo.metaDescription || "");
      }
    }
    if (settingsData.business?.favicon) {
      const faviconLink = document.querySelector("link[rel*='icon']");
      if (faviconLink) {
        faviconLink.href = settingsData.business.favicon;
      }
    }
  };

  const applyBootstrapData = (data) => {
    if (!data || typeof data !== "object") return false;
    let hasAny = false;

    if (data.settings) {
      applySettings(data.settings);
      hasAny = true;
    }
    if (Array.isArray(data.services) && data.services.length > 0) {
      setServices(data.services);
      hasAny = true;
    }
    if (Array.isArray(data.projects) && data.projects.length > 0) {
      setProjects(data.projects);
      hasAny = true;
    }
    if (Array.isArray(data.caseStudies) && data.caseStudies.length > 0) {
      setCaseStudies(data.caseStudies);
      hasAny = true;
    }
    if (Array.isArray(data.gallery) && data.gallery.length > 0) {
      setGallery(data.gallery);
      hasAny = true;
    }
    if (Array.isArray(data.reels)) {
      setReels(data.reels);
      hasAny = true;
    }
    if (Array.isArray(data.testimonials) && data.testimonials.length > 0) {
      setTestimonials(data.testimonials);
      hasAny = true;
    }
    if (Array.isArray(data.faqs) && data.faqs.length > 0) {
      setFaqs(data.faqs);
      hasAny = true;
    }

    if (hasAny && typeof window !== "undefined") {
      try {
        sessionStorage.setItem(BOOTSTRAP_CACHE_KEY, JSON.stringify(data));
        localStorage.setItem(BOOTSTRAP_CACHE_KEY, JSON.stringify(data));
      } catch (e) {
        // Ignore quota limits
      }
    }
    return hasAny;
  };

  // High-performance bootstrap loading with progressive retries
  // 1. Single /api/bootstrap roundtrip prevents connection contention on Render
  // 2. Retries accommodate slow cold starts (15-30s) automatically
  // 3. Stale-while-revalidate cache ensures zero-flicker future loads
  useEffect(() => {
    let isMounted = true;
    let retryTimer = null;

    async function fetchWithTimeout(url, timeoutMs = 25000) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await apiFetch(url, { signal: controller.signal });
        clearTimeout(timer);
        if (!res.ok) return null;
        const json = await res.json();
        return json?.success ? json.data : null;
      } catch (err) {
        clearTimeout(timer);
        return null;
      }
    }

    async function loadData(attempt = 1) {
      try {
        // 1. Try single unified bootstrap endpoint first (1 roundtrip, avoids connection contention)
        const bootstrapData = await fetchWithTimeout("/api/bootstrap", 25000);
        if (bootstrapData && isMounted) {
          const applied = applyBootstrapData(bootstrapData);
          if (applied) {
            setLoading(false);
            return;
          }
        }

        // 2. Fallback to individual endpoints if /api/bootstrap is unavailable
        const results = await Promise.allSettled([
          fetchWithTimeout("/api/settings", 15000),
          fetchWithTimeout("/api/services", 15000),
          fetchWithTimeout("/api/projects", 15000),
          fetchWithTimeout("/api/case-studies", 15000),
          fetchWithTimeout("/api/gallery", 15000),
          fetchWithTimeout("/api/reels?activeOnly=true", 15000),
          fetchWithTimeout("/api/testimonials", 15000),
          fetchWithTimeout("/api/faqs", 15000),
        ]);

        if (!isMounted) return;

        const [
          settingsData,
          servicesData,
          projectsData,
          caseStudiesData,
          galleryData,
          reelsData,
          testimonialsData,
          faqsData,
        ] = results.map((r) => (r.status === "fulfilled" ? r.value : null));

        const aggregated = {
          settings: settingsData,
          services: servicesData,
          projects: projectsData,
          caseStudies: caseStudiesData,
          gallery: galleryData,
          reels: reelsData,
          testimonials: testimonialsData,
          faqs: faqsData,
        };

        const applied = applyBootstrapData(aggregated);
        if (applied) {
          setLoading(false);
          return;
        }

        // 3. Progressive retries (accommodates Render free cold starts)
        if (attempt < 3 && isMounted) {
          const delay = attempt * 2000;
          retryTimer = setTimeout(() => {
            if (isMounted) loadData(attempt + 1);
          }, delay);
        } else if (isMounted) {
          // If all attempts failed (rare offline), allow viewing default content
          setLoading(false);
          // And schedule background revalidation in 6s so live content pops in without refresh
          retryTimer = setTimeout(() => {
            if (isMounted) loadData(attempt + 1);
          }, 6000);
        }
      } catch (err) {
        console.error("Error loading site content:", err);
        if (isMounted) setLoading(false);
      }
    }

    loadData(1);

    return () => {
      isMounted = false;
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07070c] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#e8a020]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07070c] text-[#f0ede8] font-['DM_Sans'] antialiased selection:bg-[#e8a020]/30 selection:text-[#e8a020]">
      <Navbar currentPage={currentPage} setCurrentPage={setCurrentPage} settings={settings} />

      <main className="pt-14 sm:pt-16">
        <AnimatePresence mode="wait">
          {currentPage === "home" ? (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
            >
              {/* 1. Hero: Agency Positioning, CTAs, Multi-Domain Mosaic */}
              <HeroSection setCurrentPage={setCurrentPage} settings={settings} />
              
              {/* Service Marquee Divider with Dynamic CMS Items */}
              <MovingText marquee={settings?.marquee} />

              {/* 2. Selected Work / Major Event Coverage (Dynamic CMS / API) */}
              <MajorProjectsSection setCurrentPage={setCurrentPage} projects={projects} />

              {/* 3. Featured Personalities and Institutional Chronicles */}
              <PersonalitiesSection settings={settings} />

              {/* 4. Complete Agency Services Portfolio (5 Pillars) */}
              <ServicesSection setCurrentPage={setCurrentPage} services={services} />

              {/* 5. Selected Projects / In-Depth Case Studies (Dynamic CMS / API) */}
              <CaseStudiesSection setCurrentPage={setCurrentPage} caseStudies={caseStudies} />

              {/* 6. Why Choose Us: Agency Differentiators */}
              <WhyChooseUs settings={settings} />

              {/* 7. Photography Portfolio & Reel Gallery */}
              <GallerySection gallery={gallery} />
              <FeaturedReels reels={reels} />
              <InstagramFollowCta settings={settings} />

              {/* 8. Testimonials: Client & Institutional Feedback */}
              <TestimonialsSection testimonials={testimonials} />

              {/* 9. FAQs & Project Inquiries */}
              <FaqSection faqs={faqs} />
              <CtaSection setCurrentPage={setCurrentPage} settings={settings} />
            </motion.div>
          ) : (
            <motion.div
              key="callback"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
            >
              <CallbackPage setCurrentPage={setCurrentPage} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* 10. Footer: Agency Index, Contact & Social Links */}
      <Footer setCurrentPage={setCurrentPage} settings={settings} />
      <WhatsAppButton settings={settings} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-[#07070c] text-[#f0ede8] font-['DM_Sans'] antialiased selection:bg-[#e8a020]/30 selection:text-[#e8a020]">
        <Toaster
          position="top-right"
          theme="dark"
          toastOptions={{
            style: { background: "#111119", border: "1px solid rgba(232,160,32,0.2)", color: "#f0ede8" },
          }}
        />

        <Routes>
          {/* Public Website */}
          <Route path="/" element={<PublicSite />} />

          {/* Admin Login */}
          <Route
            path="/admin/login"
            element={
              <Suspense
                fallback={
                  <div className="min-h-screen bg-[#07070c] flex items-center justify-center">
                    <Loader2 className="w-8 h-8 animate-spin text-[#e8a020]" />
                  </div>
                }
              >
                <AdminLogin />
              </Suspense>
            }
          />

          {/* Protected Admin CMS */}
          <Route
            path="/admin"
            element={
              <Suspense
                fallback={
                  <div className="min-h-screen bg-[#07070c] flex items-center justify-center">
                    <Loader2 className="w-8 h-8 animate-spin text-[#e8a020]" />
                  </div>
                }
              >
                <AdminLayout />
              </Suspense>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="leads" element={<LeadsManager />} />
            <Route path="projects" element={<ProjectsManager />} />
            <Route path="case-studies" element={<CaseStudiesManager />} />
            <Route path="services" element={<ServicesManager />} />
            <Route path="gallery" element={<GalleryManager />} />
            <Route path="reels" element={<ReelsManager />} />
            <Route path="testimonials" element={<TestimonialsManager />} />
            <Route path="faqs" element={<FAQsManager />} />
            <Route path="settings" element={<SettingsManager />} />
          </Route>

          {/* Fallback 404 Route */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
    </AuthProvider>
  );
}
