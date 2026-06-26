import { ArrowRight, Camera, Video, Megaphone, Briefcase } from "lucide-react";
const getServiceIcon = (slug = "") => {
  const s = slug.toLowerCase();
  if (s.includes("wedding") || s.includes("couple") || s.includes("pre-wedding")) return Camera;
  if (s.includes("event") || s.includes("celebration") || s.includes("party")) return Video;
  if (s.includes("marketing") || s.includes("social") || s.includes("brand")) return Megaphone;
  return Briefcase;
};

export default function ServicesSection({ setCurrentPage, services }) {
  const list = services && services.length > 0 ? services : [];

  if (list.length === 0) return null;

  return (
    <section id="services" className="py-12 md:py-24 max-w-7xl mx-auto px-6 scroll-mt-20">
      <div className="text-left mb-10 md:mb-16">
        <span className="text-xs font-semibold text-[#e8a020] tracking-widest uppercase">What We Offer</span>
        <h2 className="font-['Barlow_Condensed'] text-4xl sm:text-5xl font-black uppercase text-[#f0ede8] mt-2">
          Our Services
        </h2>
        <p className="text-sm sm:text-base text-[#8a8aa0] mt-3 max-w-xl">
          Professional photography, videography, and digital marketing solutions designed to help individuals and brands create lasting impressions.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {list.map((s, idx) => {
          const Icon = getServiceIcon(s.slug);
          return (
            <div key={s._id} className="relative group">
              {/* Animated gradient border wrapper */}
              <div className="absolute -inset-[1px] rounded-[28px] bg-gradient-to-r from-[#e8a020]/0 via-[#e8a020]/0 to-[#e8a020]/0 group-hover:from-[#e8a020]/40 group-hover:via-[#f5c269]/20 group-hover:to-[#e8a020]/40 transition-all duration-700 blur-[0.5px]" />

              {/* Card */}
              <div className="relative rounded-[28px] bg-[#0e0e18]/90 backdrop-blur-sm border border-white/[0.04] group-hover:border-transparent p-5 sm:p-8 flex gap-4 sm:gap-6 items-start overflow-hidden transition-all duration-500 hover:translate-y-[-4px] h-full">

                {/* Background mesh gradient */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none">
                  <div className="absolute top-0 right-0 w-[200px] h-[200px] rounded-full bg-[#e8a020]/[0.04] blur-[60px]" />
                  <div className="absolute bottom-0 left-0 w-[150px] h-[150px] rounded-full bg-[#e8a020]/[0.03] blur-[50px]" />
                </div>

                {/* Left side — Icon + Index */}
                <div className="flex flex-col items-center gap-3 shrink-0 relative z-10">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#e8a020]/15 to-[#e8a020]/5 border border-[#e8a020]/10 flex items-center justify-center text-[#e8a020] group-hover:from-[#e8a020] group-hover:to-[#b37010] group-hover:text-[#07070c] group-hover:border-[#e8a020] group-hover:shadow-[0_0_24px_rgba(232,160,32,0.35)] transition-all duration-500">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="font-['Barlow_Condensed'] text-[28px] sm:text-[40px] font-black text-white/[0.04] leading-none select-none group-hover:text-[#e8a020]/10 transition-colors duration-500">
                    0{idx + 1}
                  </span>
                </div>

                {/* Right side — Content */}
                <div className="flex flex-col gap-3 min-w-0 relative z-10 flex-1 justify-between h-full">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-['Barlow_Condensed'] text-2xl font-bold uppercase leading-tight text-[#f0ede8] group-hover:text-white transition-colors">
                        {s.title}
                      </h3>
                      {s.badge && (
                        <span className="text-[9px] font-bold uppercase tracking-widest text-[#e8a020] bg-[#e8a020]/8 border border-[#e8a020]/15 px-3 py-1.5 rounded-full whitespace-nowrap shrink-0 mt-1">
                          {s.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[13px] text-[#8a8aa0] leading-[1.7] group-hover:text-[#a0a0b8] transition-colors mt-2">
                      {s.description}
                    </p>
                  </div>
                  <button
                    onClick={() => setCurrentPage("callback")}
                    className="flex items-center gap-1.5 text-xs font-bold text-[#e8a020] group-hover:gap-3 transition-all cursor-pointer text-left mt-4 w-fit"
                  >
                    Book Service <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

