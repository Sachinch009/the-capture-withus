import { isVideoUrl } from "../utils/media";
import { useState, useRef, useEffect } from "react";
import { Camera, Phone, Menu, X } from "lucide-react";

export default function Navbar({ currentPage, setCurrentPage, settings }) {
  const businessName = settings?.business?.name || "The Capture";
  const taglineSuffix = settings?.business?.tagline ? "" : " With Us";
  const phone = settings?.contact?.phone || "+917579595048";
  const logo = settings?.business?.logo;
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [activeSection, setActiveSection] = useState("Home");
  const cameraFallbackRef = useRef(null);
  const manualScrollTimeoutRef = useRef(null);

  const closeMenu = () => setMenuOpen(false);

  const handleHomeClick = () => {
    closeMenu();
    setActiveSection("Home");
    if (manualScrollTimeoutRef.current) clearTimeout(manualScrollTimeoutRef.current);
    manualScrollTimeoutRef.current = setTimeout(() => {
      manualScrollTimeoutRef.current = null;
    }, 800);

    if (currentPage !== "home") {
      setCurrentPage("home");
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }, 50);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const scrollToSection = (id, name) => {
    closeMenu();
    setActiveSection(name);
    if (manualScrollTimeoutRef.current) clearTimeout(manualScrollTimeoutRef.current);
    manualScrollTimeoutRef.current = setTimeout(() => {
      manualScrollTimeoutRef.current = null;
    }, 800);

    if (currentPage !== "home") {
      setCurrentPage("home");
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 150);
    } else {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleAboutContactClick = () => {
    closeMenu();
    setActiveSection("About & Contact");
    setCurrentPage("callback");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Scroll spy to update active state as the user scrolls through the page
  useEffect(() => {
    if (currentPage !== "home") {
      setActiveSection("About & Contact");
      return;
    }

    let ticking = false;

    const updateActiveSection = () => {
      if (manualScrollTimeoutRef.current) return;
      if (currentPage !== "home") return;

      const scrollY = window.scrollY;

      // 1. If user is at or near the top
      if (scrollY < 200) {
        setActiveSection("Home");
        return;
      }

      const projectsEl = document.getElementById("projects");
      const servicesEl = document.getElementById("services");
      const caseStudiesEl = document.getElementById("case-studies");

      const trigger = 140;

      // If user hasn't reached projects yet
      if (projectsEl && projectsEl.getBoundingClientRect().top > trigger) {
        setActiveSection("Home");
        return;
      }

      // Check Case Studies
      if (caseStudiesEl) {
        const csRect = caseStudiesEl.getBoundingClientRect();
        if (csRect.top <= trigger && csRect.bottom > trigger) {
          setActiveSection("Case Studies");
          return;
        }
      }

      // Check Services
      if (servicesEl) {
        const sRect = servicesEl.getBoundingClientRect();
        if (sRect.top <= trigger && sRect.bottom > trigger) {
          setActiveSection("Services");
          return;
        }
      }

      // Check Projects
      if (projectsEl) {
        const pRect = projectsEl.getBoundingClientRect();
        if (pRect.top <= trigger && pRect.bottom > trigger) {
          setActiveSection("Projects");
          return;
        }
      }

      // If user is scrolled below the tracked sections
      setActiveSection("");
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateActiveSection();
          ticking = false;
        });
        ticking = true;
      }
    };

    updateActiveSection();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [currentPage]);

  const navLinks = [
    { label: "Home", action: handleHomeClick },
    { label: "Projects", action: () => scrollToSection("projects", "Projects") },
    { label: "Services", action: () => scrollToSection("services", "Services") },
    { label: "Case Studies", action: () => scrollToSection("case-studies", "Case Studies") },
    { label: "About & Contact", action: handleAboutContactClick },
  ];

  return (
    <nav className="fixed top-0 inset-x-0 z-50 transition-all duration-300 bg-[#07070c]/85 backdrop-blur-lg border-b border-white/[0.04]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between">

        {/* Logo & Brand Name */}
        <button onClick={handleHomeClick} className="flex items-center gap-2.5 group text-left cursor-pointer min-w-0">
          {logo && !logoError ? (
            isVideoUrl(logo) ? (
              <video
                src={logo}
                autoPlay
                loop
                muted
                playsInline
                className="h-8.5 sm:h-10 md:h-11 w-auto max-w-[140px] sm:max-w-[170px] object-contain shrink-0"
              />
            ) : (
              <img
                src={`${logo}?v=3`}
                alt={businessName}
                onError={() => setLogoError(true)}
                className="h-8.5 sm:h-10 md:h-11 w-auto max-w-[140px] sm:max-w-[170px] object-contain shrink-0"
              />
            )
          ) : (
            <img
              src="/logo.png"
              alt={businessName}
              onError={(e) => {
                e.currentTarget.style.display = "none";
                if (cameraFallbackRef.current) cameraFallbackRef.current.style.display = "flex";
              }}
              className="h-8.5 sm:h-10 md:h-11 w-auto max-w-[140px] sm:max-w-[170px] object-contain shrink-0"
            />
          )}
          <div ref={cameraFallbackRef} style={{ display: "none" }} className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#e8a020] to-[#b37010] items-center justify-center shadow-lg shadow-[#e8a020]/10 shrink-0">
            <Camera className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#07070c]" strokeWidth={2.5} />
          </div>
          <span className="font-['Outfit'] font-bold text-base sm:text-lg md:text-xl tracking-tight text-[#f0ede8] uppercase truncate block">
            {businessName}{taglineSuffix && <span className="text-[#e8a020]">{taglineSuffix}</span>}
          </span>
        </button>

        {/* Desktop Navigation Links */}
        <div className="hidden lg:flex items-center gap-2 xl:gap-3">
          {navLinks.map((link) => {
            const isActive = activeSection === link.label;
            return (
              <button
                key={link.label}
                onClick={link.action}
                className={`text-sm font-medium transition-all duration-200 cursor-pointer px-3 py-1.5 rounded-full ${
                  isActive
                    ? "text-[#e8a020] font-semibold bg-[#e8a020]/10 border border-[#e8a020]/25 shadow-sm shadow-[#e8a020]/10"
                    : "text-[#8a8aa0] hover:text-[#f0ede8] hover:bg-white/[0.04]"
                }`}
              >
                {link.label}
              </button>
            );
          })}
          <a
            href={`tel:${phone.replace(/\s+/g, '')}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#e8a020]/30 text-[#e8a020] text-xs font-semibold hover:bg-[#e8a020]/10 active:scale-[0.98] transition-all cursor-pointer ml-2"
          >
            <Phone className="w-3.5 h-3.5" /> Call Us
          </a>
          <button
            onClick={handleAboutContactClick}
            className="inline-flex px-5 py-2 rounded-full bg-gradient-to-r from-[#e8a020] to-[#b37010] text-[#07070c] text-xs font-bold hover:shadow-lg hover:shadow-[#e8a020]/25 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
          >
            Request a Callback
          </button>
        </div>

        {/* Mobile: Call + Hamburger */}
        <div className="flex lg:hidden items-center gap-2">
          <a
            href={`tel:${phone.replace(/\s+/g, '')}`}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#e8a020]/30 text-[#e8a020] text-xs font-semibold active:scale-[0.98] transition-all"
          >
            <Phone className="w-3 h-3" />
            <span>Call Us</span>
          </a>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.06] text-[#f0ede8] active:scale-95 transition-transform"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <X className="w-4.5 h-4.5" /> : <Menu className="w-4.5 h-4.5" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div className="lg:hidden bg-[#0e0e18]/95 backdrop-blur-lg border-t border-[rgba(232,160,32,0.1)] px-4 pb-5 pt-3 flex flex-col gap-1">
          {navLinks.map((link) => {
            const isActive = activeSection === link.label;
            return (
              <button
                key={link.label}
                onClick={link.action}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? "text-[#e8a020] bg-[#e8a020]/10 font-semibold border border-[#e8a020]/20"
                    : "text-[#8a8aa0] hover:text-[#f0ede8] hover:bg-white/[0.02]"
                }`}
              >
                {link.label}
              </button>
            );
          })}
          <div className="mt-2 pt-3 border-t border-white/[0.05]">
            <button
              onClick={handleAboutContactClick}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#e8a020] to-[#b37010] text-[#07070c] text-xs font-bold shadow-lg shadow-[#e8a020]/20"
            >
              Request a Callback
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
