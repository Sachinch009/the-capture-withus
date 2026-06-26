import { useState } from "react";
import { Camera, Phone, Menu, X } from "lucide-react";

export default function Navbar({ currentPage, setCurrentPage, settings }) {
  const businessName = settings?.business?.name || "The Capture";
  const taglineSuffix = settings?.business?.tagline ? "" : " With Us";
  const phone = settings?.contact?.phone || "+917579595048";
  const logo = settings?.business?.logo;
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const navLinks = [
    { label: "Home", action: () => { setCurrentPage("home"); closeMenu(); } },
    {
      label: "Services", action: () => {
        closeMenu();
        if (currentPage !== "home") {
          setCurrentPage("home");
          setTimeout(() => document.getElementById("services")?.scrollIntoView({ behavior: "smooth" }), 150);
        } else {
          document.getElementById("services")?.scrollIntoView({ behavior: "smooth" });
        }
      }
    },
    { label: "About & Contact", action: () => { setCurrentPage("callback"); closeMenu(); } },
  ];

  return (
    <nav className="fixed top-0 inset-x-0 z-50 transition-all duration-300 bg-[#07070c]/80 backdrop-blur-lg border-b border-[rgba(232,160,32,0.08)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between">

        {/* Logo */}
        <button onClick={() => { setCurrentPage("home"); closeMenu(); }} className="flex items-center gap-2.5 group text-left cursor-pointer min-w-0">
          {logo ? (
            <img
              src={`${logo}?v=2`}
              alt={businessName}
              className="h-8 sm:h-10 md:h-11 w-auto object-contain shrink-0 transition-transform group-hover:scale-105"
            />
          ) : (
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#e8a020] to-[#b37010] flex items-center justify-center shadow-lg shadow-[#e8a020]/10 group-hover:scale-105 transition-transform shrink-0">
              <Camera className="w-4.5 h-4.5 sm:w-5 sm:h-5 text-[#07070c]" strokeWidth={2.5} />
            </div>
          )}
          <span className="font-['Barlow_Condensed'] font-bold text-lg sm:text-xl tracking-wider text-[#f0ede8] uppercase truncate">
            {businessName}{taglineSuffix && <span className="text-[#e8a020]">{taglineSuffix}</span>}
          </span>
        </button>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-6 lg:gap-8">
          {navLinks.map((link) => (
            <button
              key={link.label}
              onClick={link.action}
              className={`text-sm font-semibold tracking-wide transition-colors cursor-pointer ${
                (link.label === "Home" && currentPage === "home") || (link.label === "About & Contact" && currentPage === "callback")
                  ? "text-[#e8a020]"
                  : "text-[#8a8aa0] hover:text-[#f0ede8]"
              }`}
            >
              {link.label}
            </button>
          ))}
          <a
            href={`tel:${phone}`}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#e8a020]/30 text-[#e8a020] text-xs font-bold hover:bg-[#e8a020]/10 active:scale-[0.98] transition-all cursor-pointer uppercase tracking-wider"
          >
            <Phone className="w-3.5 h-3.5" /> Call Now
          </a>
          <button
            onClick={() => setCurrentPage("callback")}
            className="inline-flex px-5 py-2.5 rounded-full bg-gradient-to-r from-[#e8a020] to-[#b37010] text-[#07070c] text-xs font-bold hover:shadow-lg hover:shadow-[#e8a020]/25 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer uppercase tracking-wider"
          >
            Request a Callback
          </button>
        </div>

        {/* Mobile: Call + Hamburger */}
        <div className="flex lg:hidden items-center gap-2">
          <a
            href={`tel:${phone}`}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-full border border-[#e8a020]/30 text-[#e8a020] text-xs font-bold active:scale-[0.98] transition-all"
          >
            <Phone className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Call</span>
          </a>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.06] text-[#f0ede8] active:scale-95 transition-transform"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div className="lg:hidden bg-[#0e0e18]/95 backdrop-blur-lg border-t border-[rgba(232,160,32,0.08)] px-4 pb-5 pt-3 flex flex-col gap-1">
          {navLinks.map((link) => (
            <button
              key={link.label}
              onClick={link.action}
              className={`w-full text-left px-4 py-3.5 rounded-xl text-sm font-semibold transition-colors ${
                (link.label === "Home" && currentPage === "home") || (link.label === "About & Contact" && currentPage === "callback")
                  ? "text-[#e8a020] bg-[#e8a020]/8"
                  : "text-[#8a8aa0]"
              }`}
            >
              {link.label}
            </button>
          ))}
          <div className="mt-2 pt-3 border-t border-white/[0.04]">
            <button
              onClick={() => { setCurrentPage("callback"); closeMenu(); }}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#e8a020] to-[#b37010] text-[#07070c] text-sm font-bold uppercase tracking-wider"
            >
              Request a Callback
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
