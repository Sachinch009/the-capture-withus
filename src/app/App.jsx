import { useState, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { Toaster } from "sonner";
import { Loader2 } from "lucide-react";

// Context
import { AuthProvider } from "../context/AuthContext";

// Components
import Navbar from "../components/Navbar";
import HeroSection from "../components/HeroSection";
import MovingText from "../components/MovingText";
import ServicesSection from "../components/ServicesSection";
import WhyChooseUs from "../components/WhyChooseUs";
import GallerySection from "../components/GallerySection";
import FeaturedCoverage from "../components/FeaturedCoverage";
import TestimonialsSection from "../components/TestimonialsSection";
import FaqSection from "../components/FaqSection";
import CtaSection from "../components/CtaSection";
import CallbackPage from "../components/CallbackPage";
import Footer from "../components/Footer";
import WhatsAppButton from "../components/WhatsAppButton";
import ErrorPage from "../components/ErrorPage";
import NotFoundPage from "../components/NotFoundPage";
import FeaturedReels from "../components/FeaturedReels";
import InstagramFollowCta from "../components/InstagramFollowCta";

// Admin Components
import AdminLayout from "../components/admin/AdminLayout";
import AdminLogin from "../components/admin/AdminLogin";
import Dashboard from "../components/admin/Dashboard";
import LeadsManager from "../components/admin/LeadsManager";
import SettingsManager from "../components/admin/SettingsManager";
import ServicesManager from "../components/admin/ServicesManager";
import GalleryManager from "../components/admin/GalleryManager";
import ReelsManager from "../components/admin/ReelsManager";
import TestimonialsManager from "../components/admin/TestimonialsManager";
import FAQsManager from "../components/admin/FAQsManager";

function PublicSite() {
  const [currentPage, setCurrentPage] = useState("home");
  const [settings, setSettings] = useState(null);
  const [services, setServices] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [reels, setReels] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Sync scroll to top on page change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentPage]);

  useEffect(() => {
    async function fetchAllData() {
      try {
        const [settingsRes, servicesRes, galleryRes, reelsRes, testimonialsRes, faqsRes] = await Promise.all([
          fetch("/api/settings"),
          fetch("/api/services"),
          fetch("/api/gallery"),
          fetch("/api/reels?activeOnly=true"),
          fetch("/api/testimonials"),
          fetch("/api/faqs"),
        ]);

        if (
          !settingsRes.ok ||
          !servicesRes.ok ||
          !galleryRes.ok ||
          !reelsRes.ok ||
          !testimonialsRes.ok ||
          !faqsRes.ok
        ) {
          throw new Error("Failed to fetch data from API");
        }

        const [
          settingsResult,
          servicesResult,
          galleryResult,
          reelsResult,
          testimonialsResult,
          faqsResult,
        ] = await Promise.all([
          settingsRes.json(),
          servicesRes.json(),
          galleryRes.json(),
          reelsRes.json(),
          testimonialsRes.json(),
          faqsRes.json(),
        ]);

        if (
          !settingsResult.success ||
          !servicesResult.success ||
          !galleryResult.success ||
          !reelsResult.success ||
          !testimonialsResult.success ||
          !faqsResult.success
        ) {
          throw new Error("API returned success: false");
        }

        setSettings(settingsResult.data);
        setServices(servicesResult.data);
        setGallery(galleryResult.data);
        setReels(reelsResult.data);
        setTestimonials(testimonialsResult.data);
        setFaqs(faqsResult.data);

        // Update SEO title & description dynamically from database
        if (settingsResult.data?.seo) {
          document.title = settingsResult.data.seo.metaTitle || "The Capture With Us";
          const metaDesc = document.querySelector('meta[name="description"]');
          if (metaDesc) {
            metaDesc.setAttribute("content", settingsResult.data.seo.metaDescription || "");
          }
        }
      } catch (err) {
        console.error("Public site fetch error:", err);
        setError(true);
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

  if (error) {
    return <ErrorPage />;
  }

  return (
    <div className="min-h-screen bg-[#07070c] text-[#f0ede8] font-['DM_Sans'] antialiased selection:bg-[#e8a020]/30 selection:text-[#e8a020]">
      <Navbar currentPage={currentPage} setCurrentPage={setCurrentPage} settings={settings} />

      <main className="pt-14 sm:pt-20">
        <AnimatePresence mode="wait">
          {currentPage === "home" ? (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
            >
              <HeroSection setCurrentPage={setCurrentPage} settings={settings} />
              <MovingText />
              <ServicesSection setCurrentPage={setCurrentPage} services={services} />
              <WhyChooseUs settings={settings} />
              <GallerySection gallery={gallery} />
              <FeaturedReels reels={reels} />
              <InstagramFollowCta settings={settings} />
              <FeaturedCoverage />
              <TestimonialsSection testimonials={testimonials} />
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

      <Footer setCurrentPage={setCurrentPage} settings={settings} />
      <WhatsAppButton settings={settings} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-[#07070c] text-[#f0ede8] font-['DM_Sans'] antialiased selection:bg-[#e8a020]/30 selection:text-[#e8a020]">
        <Toaster position="top-right" theme="dark" toastOptions={{
          style: { background: "#111119", border: "1px solid rgba(232,160,32,0.2)", color: "#f0ede8" }
        }} />

        <Routes>
          {/* Public Website */}
          <Route path="/" element={<PublicSite />} />

          {/* Admin Login */}
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* Protected Admin CMS */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="leads" element={<LeadsManager />} />
            <Route path="settings" element={<SettingsManager />} />
            <Route path="services" element={<ServicesManager />} />
            <Route path="gallery" element={<GalleryManager />} />
            <Route path="reels" element={<ReelsManager />} />
            <Route path="testimonials" element={<TestimonialsManager />} />
            <Route path="faqs" element={<FAQsManager />} />
          </Route>
          {/* Fallback 404 Route */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
    </AuthProvider>
  );
}
