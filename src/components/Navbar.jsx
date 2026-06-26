import { Camera, Phone } from "lucide-react";
export default function Navbar({ currentPage, setCurrentPage, settings }) {
  const businessName = settings?.business?.name || "The Capture";
  const taglineSuffix = settings?.business?.tagline ? "" : " With Us";
  const phone = settings?.contact?.phone || "+917579595048";
  const logo = settings?.business?.logo;

  return (
    <nav className="fixed top-0 inset-x-0 z-50 transition-all duration-300 bg-[#07070c]/80 backdrop-blur-lg border-b border-[rgba(232,160,32,0.08)]">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <button onClick={() => setCurrentPage("home")} className="flex items-center gap-2.5 group text-left cursor-pointer">
          {logo ? (
            <img
              src={`${logo}?v=2`}
              alt={businessName}
              className="h-9 sm:h-10 md:h-11 w-auto object-contain shrink-0 transition-transform group-hover:scale-105"
            />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#e8a020] to-[#b37010] flex items-center justify-center shadow-lg shadow-[#e8a020]/10 group-hover:scale-105 transition-transform shrink-0">
              <Camera className="w-5 h-5 text-[#07070c]" strokeWidth={2.5} />
            </div>
          )}
          <span className="font-['Barlow_Condensed'] font-bold text-xl tracking-wider text-[#f0ede8] uppercase">
            {businessName}{taglineSuffix && <span className="text-[#e8a020]">{taglineSuffix}</span>}
          </span>
        </button>

        <div className="flex items-center gap-6 md:gap-8">
          <button
            onClick={() => setCurrentPage("home")}
            className={`text-sm font-semibold tracking-wide transition-colors cursor-pointer ${currentPage === "home" ? "text-[#e8a020]" : "text-[#8a8aa0] hover:text-[#f0ede8]"
              }`}
          >
            Home
          </button>
          <a
            href="#services"
            onClick={(e) => {
              if (currentPage !== "home") {
                e.preventDefault();
                setCurrentPage("home");
                setTimeout(() => {
                  document.getElementById("services")?.scrollIntoView({ behavior: "smooth" });
                }, 100);
              }
            }}
            className="text-sm font-semibold tracking-wide text-[#8a8aa0] hover:text-[#f0ede8] transition-colors"
          >
            Services
          </a>
          <button
            onClick={() => setCurrentPage("callback")}
            className={`text-sm font-semibold tracking-wide transition-colors cursor-pointer ${currentPage === "callback" ? "text-[#e8a020]" : "text-[#8a8aa0] hover:text-[#f0ede8]"
              }`}
          >
            About & Contact
          </button>

          <a
            href={`tel:${phone}`}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#e8a020]/30 text-[#e8a020] text-xs font-bold hover:bg-[#e8a020]/10 active:scale-[0.98] transition-all cursor-pointer uppercase tracking-wider"
          >
            <Phone className="w-3.5 h-3.5" /> Call Now
          </a>

          <button
            onClick={() => setCurrentPage("callback")}
            className="hidden sm:inline-flex px-5 py-2.5 rounded-full bg-gradient-to-r from-[#e8a020] to-[#b37010] text-[#07070c] text-xs font-bold hover:shadow-lg hover:shadow-[#e8a020]/25 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer uppercase tracking-wider"
          >
            Request a Callback
          </button>
        </div>
      </div>
    </nav>
  );
}

