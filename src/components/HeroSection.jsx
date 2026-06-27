import { ArrowRight, ChevronDown } from "lucide-react";
export default function HeroSection({ setCurrentPage, settings }) {
  const subHeading = settings?.hero?.subHeading || "We craft cinematic wedding films, pre-wedding stories, and full event coverage — from birthdays to brand campaigns. Based in Mathura, delivering nationwide.";
  const image1 = settings?.hero?.image1 || "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=800&h=600&fit=crop&q=85";
  const image2 = settings?.hero?.image2 || "https://images.unsplash.com/photo-1529634597503-139d3726fed5?w=500&h=400&fit=crop&q=85";
  const image3 = settings?.hero?.image3 || "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=500&h=400&fit=crop&q=85";
  
  const stat1Number = settings?.hero?.stat1Number || "150+";
  const stat1Label = settings?.hero?.stat1Label || "Shoots Delivered";
  const stat2Number = settings?.hero?.stat2Number || "50+";
  const stat2Label = settings?.hero?.stat2Label || "Happy Clients";
  const stat3Number = settings?.hero?.stat3Number || "2+ Yrs";
  const stat3Label = settings?.hero?.stat3Label || "In The Field";

  const renderHeading = () => {
    if (!settings?.hero?.heading) {
      return (
        <>
          We capture<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#e8a020] to-[#f5c269]">stories worth</span><br />
          re-living.
        </>
      );
    }
    const lines = settings.hero.heading.split("\n");
    return lines.map((line, idx) => {
      if (line.trim().startsWith("*") && line.trim().endsWith("*")) {
        return (
          <span key={idx} className="block text-transparent bg-clip-text bg-gradient-to-r from-[#e8a020] to-[#f5c269]">
            {line.trim().replace(/\*/g, "")}
          </span>
        );
      }
      return (
        <span key={idx} className="block">
          {line}
        </span>
      );
    });
  };

  return (
    <section className="relative min-h-[calc(100vh-80px)] flex flex-col justify-start sm:justify-center overflow-hidden pt-6 pb-12 sm:py-16">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#e8a020]/10 via-[#07070c] to-[#07070c]" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Hero text */}
        <div className="lg:col-span-7 flex flex-col gap-6 text-left">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#e8a020]/30 bg-[#e8a020]/8 text-[#e8a020] text-xs font-semibold tracking-widest uppercase w-fit">
            <span className="w-2 h-2 rounded-full bg-[#e8a020] animate-pulse" />
            Mathura · Uttar Pradesh
          </span>

          <h1 className="font-['Barlow_Condensed'] text-[clamp(2.5rem,7vw,5.5rem)] leading-[0.95] uppercase font-black tracking-tight text-[#f0ede8]">
            {renderHeading()}
          </h1>

          <p className="text-base md:text-lg text-[#8a8aa0] leading-relaxed max-w-xl">
            {subHeading}
          </p>


          <div className="flex flex-wrap gap-4 mt-2">
            <button
              onClick={() => setCurrentPage("callback")}
              className="group flex items-center gap-2 px-6 sm:px-8 py-3.5 sm:py-4 rounded-full bg-gradient-to-r from-[#e8a020] to-[#b37010] text-[#07070c] font-bold text-sm hover:shadow-xl hover:shadow-[#e8a020]/20 hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer"
            >
              Request a Callback
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <a
              href="#services"
              className="flex items-center gap-2 px-6 sm:px-8 py-3.5 sm:py-4 rounded-full border border-[#e8a020]/30 text-[#f0ede8] hover:text-[#e8a020] hover:border-[#e8a020] font-semibold text-sm transition-all"
            >
              Explore Crafts
            </a>
          </div>

          {/* Stats strip */}
          <div className="flex gap-5 sm:gap-8 md:gap-12 pt-6 border-t border-[rgba(232,160,32,0.1)] mt-4">
            {[
              [stat1Number, stat1Label],
              [stat2Number, stat2Label],
              [stat3Number, stat3Label]
            ].map(([stat, label]) => (
              <div key={label} className="flex flex-col">
                <span className="font-['Barlow_Condensed'] text-3xl font-extrabold text-[#e8a020]">{stat}</span>
                <span className="text-xs text-[#8a8aa0] font-medium uppercase tracking-wider mt-0.5">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Mobile hero image — single image, visible only below sm */}
        <div className="sm:hidden w-full mt-2 px-2">
          <div className="w-full h-[220px] rounded-[24px] overflow-hidden border border-[#e8a020]/20 shadow-2xl relative">
            <img
              src={image1}
              alt="Wedding ceremony"
              className="w-full h-full object-cover object-top"
              loading="eager"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07070c]/60 via-transparent to-transparent" />
            <span className="absolute bottom-4 left-5 text-xs font-semibold text-white/90 tracking-wider uppercase">Wedding Day</span>
            <div className="absolute top-4 right-4 w-12 h-12 rounded-full bg-[#e8a020] text-[#07070c] flex flex-col items-center justify-center font-bold text-[8px] uppercase leading-none tracking-tighter rotate-12 select-none">
              <span>Open</span>
              <span className="text-[10px] font-black">2026</span>
            </div>
          </div>
        </div>

        {/* Desktop/tablet hero image collage — hidden on mobile */}
        <div className="lg:col-span-5 relative w-full hidden sm:flex flex-col gap-4 items-center lg:items-end pt-4">
          {/* Main large image */}
          <div className="w-full lg:w-[90%] h-[320px] rounded-[32px] overflow-hidden border border-[#e8a020]/20 shadow-2xl group hover:scale-[1.01] transition-transform duration-500 relative">
            <img
              src={image1}
              alt="Wedding ceremony"
              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
              loading="eager"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07070c]/60 via-transparent to-transparent" />
            <span className="absolute bottom-5 left-6 text-xs font-semibold text-white/90 tracking-wider uppercase">Wedding Day</span>
            <div className="absolute top-5 right-5 w-14 h-14 rounded-full bg-[#e8a020] text-[#07070c] flex flex-col items-center justify-center font-bold text-[9px] uppercase leading-none tracking-tighter rotate-12 select-none">
              <span>Open</span>
              <span className="text-[11px] font-black">2026</span>
            </div>
          </div>
          {/* Two smaller cards side by side */}
          <div className="w-full lg:w-[90%] flex gap-4">
            <div className="flex-1 h-[180px] rounded-[24px] overflow-hidden border border-[#e8a020]/20 shadow-xl group hover:scale-[1.02] transition-transform duration-500 relative">
              <img
                src={image2}
                alt="Pre-wedding shoot"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07070c]/60 via-transparent to-transparent" />
              <span className="absolute bottom-4 left-5 text-[10px] font-semibold text-white/90 tracking-wider uppercase">Pre-Wedding</span>
            </div>
            <div className="flex-1 h-[180px] rounded-[24px] overflow-hidden border border-[#e8a020]/20 shadow-xl group hover:scale-[1.02] transition-transform duration-500 relative">
              <img
                src={image3}
                alt="Event coverage"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07070c]/60 via-transparent to-transparent" />
              <span className="absolute bottom-4 left-5 text-[10px] font-semibold text-white/90 tracking-wider uppercase">Events</span>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-[#8a8aa0] opacity-50">
        <span className="text-[10px] tracking-widest uppercase">Scroll to Explore</span>
        <ChevronDown className="w-4 h-4 animate-bounce" />
      </div>
    </section>
  );
}