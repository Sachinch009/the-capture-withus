import { useState } from "react";
import { AGENCY_SERVICE_PILLARS, SERVICES } from "../data/constants";
import { 
  ArrowRight, 
  Camera, 
  Calendar, 
  Megaphone, 
  Laptop, 
  Palette, 
  CheckCircle2, 
  Sparkles,
  Layers
} from "lucide-react";

export default function ServicesSection({ setCurrentPage, services }) {
  const [activePillarIndex, setActivePillarIndex] = useState(0);

  // If CMS returns custom services, merge or keep available
  const cmsList = services && services.length > 0 ? services : [];
  const currentPillar = AGENCY_SERVICE_PILLARS[activePillarIndex] || AGENCY_SERVICE_PILLARS[0];
  const PillarIcon = currentPillar.icon;

  return (
    <section id="services" className="py-8 sm:py-10 md:py-12 max-w-7xl mx-auto px-4 sm:px-6 scroll-mt-20">
      
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-6 sm:mb-8 text-left">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-white/[0.03] bg-white/[0.02] text-[#e8a020] text-xs font-bold tracking-widest uppercase mb-3">
            <Layers className="w-3.5 h-3.5" />
            <span>OUR SERVICES</span>
          </div>
          <h2 className="font-['Outfit'] text-3xl sm:text-4xl lg:text-5xl font-bold text-[#f0ede8] tracking-tight leading-[1.15]">
            Creative, Event &amp; Digital Services
          </h2>
          <p className="text-sm sm:text-base text-[#9a9ab0] mt-3 font-normal leading-relaxed">
            We provide photography and videography, event management, digital marketing, and website and app development services for businesses, organisations, and individuals.
          </p>
        </div>

        <button
          onClick={() => setCurrentPage("callback")}
          className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#e8a020] hover:bg-[#f5c269] text-[#07070c] font-black text-xs uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer shadow-lg shadow-[#e8a020]/20 w-fit"
        >
          Request a Quote
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      {/* Pillar Selector Tabs */}
      <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-2 no-scrollbar mb-5 sm:mb-6">
        {AGENCY_SERVICE_PILLARS.map((pillar, idx) => {
          const Icon = pillar.icon;
          const isActive = idx === activePillarIndex;
          return (
            <button
              key={pillar.id}
              onClick={() => setActivePillarIndex(idx)}
              className={`flex items-center gap-2.5 px-4 sm:px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer border ${
                isActive
                  ? "bg-[#e8a020] text-[#07070c] border-[#e8a020] shadow-xl shadow-[#e8a020]/20 scale-[1.02]"
                  : "bg-[#0e0e18] text-[#8a8aa0] hover:text-[#f0ede8] hover:bg-white/[0.04] border-white/[0.06]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{pillar.tab || pillar.title}</span>
            </button>
          );
        })}
      </div>

      {/* Active Pillar Showcase Card */}
      <div className="rounded-3xl bg-gradient-to-br from-[#0e0e18] via-[#0d0d16] to-[#08080f] border border-white/[0.03] p-6 sm:p-10 mb-12 relative overflow-hidden shadow-2xl text-left">
        
        {/* Glow backdrop */}
        <div className="absolute top-0 right-0 w-[400px] h-[300px] bg-[#e8a020]/[0.05] rounded-full blur-[90px] pointer-events-none" />

        <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-start">
          
          {/* Pillar Overview Left */}
          <div className="lg:col-span-4 flex flex-col justify-between h-full space-y-6">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-[#e8a020]/10 border border-[#e8a020]/30 flex items-center justify-center text-[#e8a020]">
                  <PillarIcon className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-[#e8a020] bg-[#e8a020]/8 border border-[#e8a020]/20 px-3 py-1 rounded-full">
                  {currentPillar.badge}
                </span>
              </div>
              <h3 className="font-['Outfit'] text-2xl sm:text-3xl font-semibold text-[#f0ede8] leading-tight">
                {currentPillar.title}
              </h3>
              <p className="text-sm text-[#9a9ab0] mt-3 leading-relaxed">
                {currentPillar.tagline}
              </p>
            </div>

            <div className="pt-6 border-t border-white/[0.03]">
              <button
                onClick={() => setCurrentPage("callback")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#e8a020] to-[#b37010] text-[#07070c] font-black text-xs uppercase tracking-wider hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer shadow-lg shadow-[#e8a020]/20"
              >
                Request a Quote
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Pillar Sub-Services Right */}
          <div className="lg:col-span-8 grid sm:grid-cols-3 gap-4">
            {currentPillar.services.map((sub, sIdx) => (
              <div
                key={sIdx}
                className="p-5 rounded-2xl bg-[#08080f]/90 border border-white/[0.03] hover:border-[#e8a020]/30 flex flex-col justify-between transition-all group"
              >
                <div>
                  <div className="w-8 h-8 rounded-lg bg-white/[0.03] border border-white/[0.05] flex items-center justify-center text-[#e8a020] mb-3 group-hover:bg-[#e8a020]/10 transition-colors">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <h4 className="font-['Outfit'] text-base sm:text-lg font-semibold text-[#f0ede8] group-hover:text-[#e8a020] transition-colors leading-snug">
                    {sub.name}
                  </h4>
                  <p className="text-xs text-[#8a8aa0] mt-2.5 leading-relaxed">
                    {sub.desc}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-white/[0.04]">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#e8a020]/80">
                    SERVICE DETAILS
                  </span>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* Homepage Service Cards Grid: 3 in row 1, 2 balanced in row 2 on desktop */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-5">
        {SERVICES.map((s, idx) => {
          const isSecondRow = idx >= 3;
          const isFifthCard = idx === 4;
          return (
            <div
              key={s.id || idx}
              className={`relative group rounded-3xl bg-[#0e0e18]/80 border border-white/[0.03] hover:border-[#e8a020]/30 p-6 sm:p-7 flex flex-col justify-between text-left transition-all duration-300 hover:-translate-y-1 ${
                isSecondRow
                  ? isFifthCard
                    ? "md:col-span-2 lg:col-span-3"
                    : "lg:col-span-3"
                  : "lg:col-span-2"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <span className="font-['Outfit'] text-3xl font-bold text-white/[0.08] select-none">
                    0{idx + 1}
                  </span>
                  {s.badge ? (
                    <span className="text-[9px] font-bold uppercase tracking-widest text-[#e8a020] bg-[#e8a020]/10 border border-[#e8a020]/20 px-2.5 py-1 rounded-full">
                      {s.badge}
                    </span>
                  ) : null}
                </div>
                <h3 className="font-['Outfit'] text-xl sm:text-2xl font-bold text-[#f0ede8] group-hover:text-[#e8a020] transition-colors leading-tight">
                  {s.title}
                </h3>
                <p className="text-xs sm:text-[13px] text-[#8a8aa0] mt-2.5 leading-relaxed">
                  {s.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-white/[0.04] flex items-center justify-between">
                <button
                  onClick={() => setCurrentPage("callback")}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#e8a020] group-hover:gap-2.5 transition-all cursor-pointer"
                >
                  Book / Inquire <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <span className="text-[10px] text-[#606075] uppercase tracking-wider font-medium">
                  {s.location || "MATHURA & PAN-INDIA"}
                </span>
              </div>
            </div>
          );
        })}
      </div>

    </section>
  );
}
