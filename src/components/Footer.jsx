import { isVideoUrl } from "../utils/media";
import { useState, useRef } from "react";
import { Camera, Phone, Mail, MapPin, Instagram, MessageCircle, Facebook, Youtube, Linkedin, Globe } from "lucide-react";

export default function Footer({ setCurrentPage, settings }) {
  const [logoError, setLogoError] = useState(false);
  const cameraFallbackRef = useRef(null);
  const businessName = settings?.business?.name || "The Capture With Us";
  const aboutText = settings?.business?.about || "The Capture With Us is a creative and digital agency based in Mathura, Uttar Pradesh. We provide photography, videography, event management, social media management, digital marketing, website and app development, SEO, and branding services.";
  const phone = settings?.contact?.phone || "+91 7579595048";
  const whatsapp = settings?.contact?.whatsapp || "917579595048";
  const email = settings?.contact?.email || "capturewithus.work@gmail.com";
  const address = settings?.contact?.address || "Mathura, Uttar Pradesh, India";
  const hours = settings?.business?.hours || "Monday–Sunday: 9:00 AM–8:00 PM";
  const copyright = settings?.footer?.copyright || "© 2026 The Capture With Us. All rights reserved.";
  const tagline = settings?.footer?.tagline || "Creative Services. Digital Solutions.";
  const logo = settings?.business?.logo;

  const resolvedCopyright = copyright.includes("{year}")
    ? copyright.replace("{year}", new Date().getFullYear())
    : copyright;
  const whatsappMessage = "Hi! I visited your website and I'm interested in discussing an agency project / service. Can we connect?";

  const scrollTo = (id) => {
    setCurrentPage("home");
    setTimeout(() => {
      let el = document.getElementById(id);
      if (!el && id === "why-choose-us") {
        const headings = Array.from(document.querySelectorAll("h2, span"));
        const match = headings.find(h => h.textContent.includes("CWU ADVANTAGE") || h.textContent.includes("Why Work With"));
        if (match) el = match.closest("section");
      }
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }, 150);
  };

  return (
    <footer className="bg-[#040408] border-t border-white/[0.03]">
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-6 pt-10 pb-7 sm:pt-12 sm:pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 lg:gap-6">

          {/* Column 1 — Brand */}
          <div className="flex flex-col items-center sm:items-start text-center sm:text-left gap-5 lg:col-span-1">
            <div className="flex items-center gap-2.5">
              {logo && !logoError ? (
                isVideoUrl(logo) ? (
                  <video
                    src={logo}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="h-8.5 sm:h-10 md:h-11 w-auto max-w-[150px] sm:max-w-[180px] object-contain shrink-0"
                  />
                ) : (
                  <img
                    src={`${logo}?v=3`}
                    alt={businessName}
                    onError={() => setLogoError(true)}
                    className="h-8.5 sm:h-10 md:h-11 w-auto max-w-[150px] sm:max-w-[180px] object-contain shrink-0"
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
                  className="h-8.5 sm:h-10 md:h-11 w-auto max-w-[150px] sm:max-w-[180px] object-contain shrink-0"
                />
              )}
              <div ref={cameraFallbackRef} style={{ display: "none" }} className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#e8a020] to-[#b37010] items-center justify-center shadow-[0_0_16px_rgba(232,160,32,0.2)] shrink-0 overflow-hidden">
                <Camera className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#07070c]" strokeWidth={2.5} />
              </div>
              <div>
                <span className="font-['Outfit'] font-bold text-base sm:text-lg tracking-tight text-[#f0ede8] uppercase block leading-none">
                  {businessName}
                </span>
              </div>
            </div>
            <p className="text-[13px] text-[#8a8aa0] leading-[1.8] max-w-[320px] sm:max-w-[340px]">
              {aboutText}
            </p>

            {/* Social Icons */}
            <div className="flex items-center gap-3 mt-1">
              {settings?.social?.instagram && (
                <a
                  href={settings.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-10 h-10 rounded-xl bg-[#0e0e18] border border-white/5 flex items-center justify-center text-[#8a8aa0] hover:bg-[#e8a020]/10 hover:border-[#e8a020]/30 hover:text-[#e8a020] transition-all duration-300"
                >
                  <Instagram className="w-4.5 h-4.5" />
                </a>
              )}
              {whatsapp && (
                <a
                  href={`https://wa.me/${whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(whatsappMessage)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="w-10 h-10 rounded-xl bg-[#0e0e18] border border-white/5 flex items-center justify-center text-[#8a8aa0] hover:bg-[#25d366]/10 hover:border-[#25d366]/30 hover:text-[#25d366] transition-all duration-300"
                >
                  <MessageCircle className="w-4.5 h-4.5" />
                </a>
              )}
              {settings?.social?.facebook && (
                <a
                  href={settings.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-10 h-10 rounded-xl bg-[#0e0e18] border border-white/5 flex items-center justify-center text-[#8a8aa0] hover:bg-[#e8a020]/10 hover:border-[#e8a020]/30 hover:text-[#e8a020] transition-all duration-300"
                >
                  <Facebook className="w-4.5 h-4.5" />
                </a>
              )}
              {settings?.social?.youtube && (
                <a
                  href={settings.social.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="w-10 h-10 rounded-xl bg-[#0e0e18] border border-white/5 flex items-center justify-center text-[#8a8aa0] hover:bg-[#e8a020]/10 hover:border-[#e8a020]/30 hover:text-[#e8a020] transition-all duration-300"
                >
                  <Youtube className="w-4.5 h-4.5" />
                </a>
              )}
              {settings?.social?.linkedin && (
                <a
                  href={settings.social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="w-10 h-10 rounded-xl bg-[#0e0e18] border border-white/5 flex items-center justify-center text-[#8a8aa0] hover:bg-[#e8a020]/10 hover:border-[#e8a020]/30 hover:text-[#e8a020] transition-all duration-300"
                >
                  <Linkedin className="w-4.5 h-4.5" />
                </a>
              )}
              {settings?.social?.x && (
                <a
                  href={settings.social.x}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Website or X"
                  className="w-10 h-10 rounded-xl bg-[#0e0e18] border border-white/5 flex items-center justify-center text-[#8a8aa0] hover:bg-[#e8a020]/10 hover:border-[#e8a020]/30 hover:text-[#e8a020] transition-all duration-300"
                >
                  <Globe className="w-4.5 h-4.5" />
                </a>
              )}
            </div>
          </div>

          {/* Column 2 — Quick Links */}
          <div className="flex flex-col gap-5">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#e8a020]">Quick Links</h4>
            <nav className="flex flex-col gap-3">
              {[
                { label: "Major Projects", action: () => scrollTo("projects") },
                { label: "Our Services", action: () => scrollTo("services") },
                { label: "Case Studies", action: () => scrollTo("case-studies") },
                { label: "Portfolio", action: () => scrollTo("portfolio") },
                { label: "Why Choose Us", action: () => scrollTo("why-choose-us") },
                { label: "Contact Us", action: () => setCurrentPage("callback") },
              ].map((link) => (
                <button
                  key={link.label}
                  onClick={link.action}
                  className="text-[13px] text-[#8a8aa0] hover:text-[#f0ede8] hover:translate-x-1 transition-all duration-200 text-left cursor-pointer w-fit"
                >
                  {link.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Column 3 — Business Information */}
          <div className="flex flex-col gap-5">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#e8a020]">Business Information</h4>
            <div className="flex flex-col gap-3 text-[13px] text-[#8a8aa0] leading-[1.6]">
              <div>
                <span className="text-[11px] text-[#8a8aa0] uppercase tracking-wider block mb-1">Business Hours</span>
                <p className="font-semibold text-[#f0ede8]">{hours}</p>
              </div>
              <p className="text-xs text-[#8a8aa0] leading-relaxed pt-1">
                Based in Mathura, Uttar Pradesh, we take on projects across India, subject to availability and project requirements.
              </p>
            </div>
          </div>

          {/* Column 4 — Get in Touch */}
          <div className="flex flex-col gap-5">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#e8a020]">Get in Touch</h4>
            <div className="flex flex-col gap-4">
              <a href={`tel:${phone.replace(/\s+/g, '')}`} className="flex items-start gap-3 group">
                <div className="w-9 h-9 rounded-lg bg-[#0e0e18] border border-white/5 flex items-center justify-center text-[#e8a020] shrink-0 mt-0.5 group-hover:bg-[#e8a020]/10 transition-colors">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[11px] text-[#8a8aa0] uppercase tracking-wider block">Phone</span>
                  <span className="text-sm text-[#f0ede8] group-hover:text-[#e8a020] transition-colors">
                    {phone}
                  </span>
                </div>
              </a>
              <a href={`mailto:${email}`} className="flex items-start gap-3 group">
                <div className="w-9 h-9 rounded-lg bg-[#0e0e18] border border-white/5 flex items-center justify-center text-[#e8a020] shrink-0 mt-0.5 group-hover:bg-[#e8a020]/10 transition-colors">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[11px] text-[#8a8aa0] uppercase tracking-wider block">Email</span>
                  <span className="text-sm text-[#f0ede8] group-hover:text-[#e8a020] transition-colors">{email}</span>
                </div>
              </a>
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#0e0e18] border border-white/5 flex items-center justify-center text-[#e8a020] shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[11px] text-[#8a8aa0] uppercase tracking-wider block">Location</span>
                  <span className="text-sm text-[#f0ede8]">{address}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/[0.04]">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[12px] text-[#5a5a6e]">
            {resolvedCopyright}
          </p>
          <p className="text-[12px] text-[#5a5a6e]">
            {tagline}
          </p>
        </div>
      </div>
    </footer>
  );
}
