import { Camera, Phone, Mail, MapPin, Instagram, MessageCircle, Facebook, Youtube, Linkedin, Globe } from "lucide-react";

export default function Footer({ setCurrentPage, settings }) {
  const businessName = settings?.business?.name || "The Capture";
  const aboutText = settings?.business?.about || "A creative studio based in Mathura, specializing in cinematic wedding films, pre-wedding stories, event coverage, and performance-driven digital marketing.";
  const phone = settings?.contact?.phone || "+917579595048";
  const whatsapp = settings?.contact?.whatsapp || "917579595048";
  const email = settings?.contact?.email || "hello@thecapturewithus.com";
  const address = settings?.contact?.address || "Mathura, Uttar Pradesh";
  const hours = settings?.business?.hours || "Mon–Sun: 9:00 AM – 8:00 PM";
  const copyright = settings?.footer?.copyright || "© {year} The Capture With Us. All rights reserved.";
  const tagline = settings?.footer?.tagline || "Capturing Stories. Creating Impact.";
  const logo = settings?.business?.logo;

  const resolvedCopyright = copyright.replace("{year}", new Date().getFullYear());
  const whatsappMessage = "Hi! I visited your website and I'm interested in your photography/videography services. Can we discuss?";

  return (
    <footer className="bg-[#040408] border-t border-[rgba(232,160,32,0.06)]">
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-6 pt-16 pb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">

          {/* Column 1 — Brand */}
          <div className="flex flex-col items-center sm:items-start text-center sm:text-left gap-5 lg:col-span-1">
            <div className="flex items-center gap-2.5">
              {logo ? (
                <img
                  src={`${logo}?v=2`}
                  alt={businessName}
                  className="h-10 sm:h-11 md:h-12 w-auto object-contain shrink-0"
                />
              ) : (
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#e8a020] to-[#b37010] flex items-center justify-center shadow-[0_0_16px_rgba(232,160,32,0.2)] shrink-0 overflow-hidden">
                  <Camera className="w-4.5 h-4.5 text-[#07070c]" strokeWidth={2.5} />
                </div>
              )}
              <div>
                <span className="font-['Barlow_Condensed'] font-bold text-lg tracking-wider text-[#f0ede8] uppercase block leading-none">
                  {businessName}
                </span>
              </div>
            </div>
            <p className="text-[13px] text-[#8a8aa0] leading-[1.8] max-w-[280px]">
              {aboutText}
            </p>

            {/* Social Icons — render dynamically only if URLs are non-empty */}
            <div className="flex items-center gap-3 mt-1">
              {settings?.social?.instagram && (
                <a
                  href={settings.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-xl bg-[#111119] border border-white/5 flex items-center justify-center text-[#8a8aa0] hover:bg-[#e8a020]/10 hover:border-[#e8a020]/20 hover:text-[#e8a020] transition-all duration-300"
                >
                  <Instagram className="w-4.5 h-4.5" />
                </a>
              )}
              {whatsapp && (
                <a
                  href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(whatsappMessage)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-xl bg-[#111119] border border-white/5 flex items-center justify-center text-[#8a8aa0] hover:bg-[#25d366]/10 hover:border-[#25d366]/20 hover:text-[#25d366] transition-all duration-300"
                >
                  <MessageCircle className="w-4.5 h-4.5" />
                </a>
              )}
              {settings?.social?.facebook && (
                <a
                  href={settings.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-xl bg-[#111119] border border-white/5 flex items-center justify-center text-[#8a8aa0] hover:bg-[#e8a020]/10 hover:border-[#e8a020]/20 hover:text-[#e8a020] transition-all duration-300"
                >
                  <Facebook className="w-4.5 h-4.5" />
                </a>
              )}
              {settings?.social?.youtube && (
                <a
                  href={settings.social.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-xl bg-[#111119] border border-white/5 flex items-center justify-center text-[#8a8aa0] hover:bg-[#e8a020]/10 hover:border-[#e8a020]/20 hover:text-[#e8a020] transition-all duration-300"
                >
                  <Youtube className="w-4.5 h-4.5" />
                </a>
              )}
              {settings?.social?.linkedin && (
                <a
                  href={settings.social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-xl bg-[#111119] border border-white/5 flex items-center justify-center text-[#8a8aa0] hover:bg-[#e8a020]/10 hover:border-[#e8a020]/20 hover:text-[#e8a020] transition-all duration-300"
                >
                  <Linkedin className="w-4.5 h-4.5" />
                </a>
              )}
              {settings?.social?.x && (
                <a
                  href={settings.social.x}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-xl bg-[#111119] border border-white/5 flex items-center justify-center text-[#8a8aa0] hover:bg-[#e8a020]/10 hover:border-[#e8a020]/20 hover:text-[#e8a020] transition-all duration-300"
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
                { label: "Home", action: () => setCurrentPage("home") },
                { label: "Services", action: () => { setCurrentPage("home"); setTimeout(() => document.getElementById("services")?.scrollIntoView({ behavior: "smooth" }), 100); } },
                { label: "Portfolio", action: () => { setCurrentPage("home"); setTimeout(() => document.getElementById("services")?.scrollIntoView({ behavior: "smooth", block: "end" }), 100); } },
                { label: "About & Contact", action: () => setCurrentPage("callback") },
                { label: "Request a Callback", action: () => setCurrentPage("callback") },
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

          {/* Column 3 — Business Hours */}
          <div className="flex flex-col gap-5">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#e8a020]">Business Hours</h4>
            <div className="flex flex-col gap-3 text-[13px] text-[#8a8aa0] leading-[1.6]">
              <p>{hours}</p>
              <p className="mt-2 text-xs text-[#8a8aa0]">Available Pan India for custom photography, videography, and promotional marketing shoots.</p>
            </div>
          </div>

          {/* Column 4 — Contact */}
          <div className="flex flex-col gap-5">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#e8a020]">Get in Touch</h4>
            <div className="flex flex-col gap-4">
              <a href={`tel:${phone}`} className="flex items-start gap-3 group">
                <div className="w-9 h-9 rounded-lg bg-[#111119] border border-white/5 flex items-center justify-center text-[#e8a020] shrink-0 mt-0.5 group-hover:bg-[#e8a020]/10 transition-colors">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[11px] text-[#8a8aa0] uppercase tracking-wider block">Phone</span>
                  <span className="text-sm text-[#f0ede8] group-hover:text-[#e8a020] transition-colors">
                    {phone.startsWith("+91") ? "+91 " + phone.slice(3) : phone}
                  </span>
                </div>
              </a>
              <a href={`mailto:${email}`} className="flex items-start gap-3 group">
                <div className="w-9 h-9 rounded-lg bg-[#111119] border border-white/5 flex items-center justify-center text-[#e8a020] shrink-0 mt-0.5 group-hover:bg-[#e8a020]/10 transition-colors">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[11px] text-[#8a8aa0] uppercase tracking-wider block">Email</span>
                  <span className="text-sm text-[#f0ede8] group-hover:text-[#e8a020] transition-colors">{email}</span>
                </div>
              </a>
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#111119] border border-white/5 flex items-center justify-center text-[#e8a020] shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[11px] text-[#8a8aa0] uppercase tracking-wider block">Based in</span>
                  <span className="text-sm text-[#f0ede8]">{address}</span>
                  <span className="text-[11px] text-[#8a8aa0] block mt-0.5">Available Pan India</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/[0.04]">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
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