import { useState, useEffect } from "react";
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

// Admin Components
import AdminLayout from "../components/admin/AdminLayout";
import AdminLogin from "../components/admin/AdminLogin";
import Dashboard from "../components/admin/Dashboard";
import LeadsManager from "../components/admin/LeadsManager";
import ProjectsManager from "../components/admin/ProjectsManager";
import CaseStudiesManager from "../components/admin/CaseStudiesManager";
import SettingsManager from "../components/admin/SettingsManager";
import ServicesManager from "../components/admin/ServicesManager";
import GalleryManager from "../components/admin/GalleryManager";
import ReelsManager from "../components/admin/ReelsManager";
import TestimonialsManager from "../components/admin/TestimonialsManager";
import FAQsManager from "../components/admin/FAQsManager";

function PublicSite() {
  const [currentPage, setCurrentPage] = useState("home");
  const [settings, setSettings] = useState(null);
  const [services, setServices] = useState(DEFAULT_SERVICES);
  const [projects, setProjects] = useState(DEFAULT_MAJOR_PROJECTS);
  const [caseStudies, setCaseStudies] = useState(DEFAULT_CASE_STUDIES);
  const [gallery, setGallery] = useState(DEFAULT_GALLERY);
  const [reels, setReels] = useState([]);
  const [testimonials, setTestimonials] = useState(DEFAULT_TESTIMONIALS);
  const [faqs, setFaqs] = useState(DEFAULT_FAQS);
  const [loading, setLoading] = useState(true);

  // Sync scroll to top on page change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentPage]);

  // Robust, fault-tolerant resource fetching with Promise.allSettled
  // If ANY individual API or database collection is down/slow, the site continues running flawlessly.
  useEffect(() => {
    async function fetchSafe(url) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000);
        const res = await apiFetch(url, { signal: controller.signal });
        clearTimeout(timeoutId);
        if (!res.ok) return null;
        const json = await res.json();
        return json.success ? json.data : null;
      } catch (err) {
        console.warn(`[Fault-Tolerance] API ${url} offline or timed out. Graceful fallback active.`, err);
        return null;
      }
    }

    async function fetchAllData() {
      try {
        const results = await Promise.allSettled([
          fetchSafe("/api/settings"),
          fetchSafe("/api/services"),
          fetchSafe("/api/projects"),
          fetchSafe("/api/case-studies"),
          fetchSafe("/api/gallery"),
          fetchSafe("/api/reels?activeOnly=true"),
          fetchSafe("/api/testimonials"),
          fetchSafe("/api/faqs"),
        ]);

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

        if (settingsData) {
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
        }

        if (servicesData && Array.isArray(servicesData) && servicesData.length > 0) {
          setServices(servicesData);
        }

        if (projectsData && Array.isArray(projectsData) && projectsData.length > 0) {
          setProjects(projectsData);
        }

        if (caseStudiesData && Array.isArray(caseStudiesData) && caseStudiesData.length > 0) {
          setCaseStudies(caseStudiesData);
        }

        if (galleryData && Array.isArray(galleryData) && galleryData.length > 0) {
          setGallery(galleryData);
        }

        if (reelsData && Array.isArray(reelsData)) {
          setReels(reelsData);
        }

        if (testimonialsData && Array.isArray(testimonialsData) && testimonialsData.length > 0) {
          setTestimonials(testimonialsData);
        }

        if (faqsData && Array.isArray(faqsData) && faqsData.length > 0) {
          setFaqs(faqsData);
        }
      } catch (err) {
        console.error("Critical error in fetchAllData, remaining on static defaults:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchAllData();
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
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* Protected Admin CMS */}
          <Route path="/admin" element={<AdminLayout />}>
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
