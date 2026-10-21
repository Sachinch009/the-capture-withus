import { Camera, MapPin, Star, Zap, ShieldCheck, Award, Layers, Sparkles } from "lucide-react";
import { WHY_CHOOSE_US } from "../data/constants";

const ICON_MAP = { 
  Star, 
  Camera, 
  Zap, 
  MapPin, 
  ShieldCheck, 
  Award, 
  Layers, 
  Sparkles 
};

const PREMIUM_ACCENTS = [
  "from-[#e8a020] to-[#f5c269]",
  "from-[#e8a020] to-[#b37010]",
  "from-[#f5c269] to-[#e8a020]",
  "from-[#b37010] to-[#e8a020]"
];

export default function WhyChooseUs({ settings }) {
  const items = settings?.whyChooseUs && settings.whyChooseUs.length > 0
    ? settings.whyChooseUs
    : WHY_CHOOSE_US;

  return (
    <section className="py-8 sm:py-10 md:py-12 max-w-7xl mx-auto px-4 sm:px-6">
      
      {/* Section Header */}
      <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-white/[0.08] bg-white/[0.02] text-[#e8a020] text-xs font-bold tracking-widest uppercase mb-3">
          <Award className="w-3.5 h-3.5" />
          <span>THE CWU ADVANTAGE</span>
        </div>
        <h2 className="font-['Outfit'] text-3xl sm:text-4xl lg:text-5xl font-bold text-[#f0ede8] tracking-tight leading-[1.15]">
          Why Work With The Capture With Us?
        </h2>
        <p className="text-sm sm:text-base text-[#9a9ab0] mt-3 font-normal leading-relaxed">
          We bring together photography, videography, event management, digital marketing, and technology services to support projects of different scales.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
        {items.map((item, idx) => {
          const accent = item.accent || PREMIUM_ACCENTS[idx % PREMIUM_ACCENTS.length];
          const hasEmoji = !!item.iconEmoji;
          const Icon = !hasEmoji && item.iconName ? (ICON_MAP[item.iconName] || Award) : Award;

          return (
            <div key={idx} className="relative group h-full">
              <div className="relative bg-[#0e0e18] border border-white/[0.03] hover:border-white/10 rounded-3xl p-5 sm:p-6 flex flex-col items-center text-center gap-4 transition-all duration-500 hover:-translate-y-1 overflow-hidden h-full shadow-xl hover:shadow-[#e8a020]/5">
                
                {/* Ambient glow */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[160px] h-[160px] rounded-full bg-[#e8a020]/[0.03] blur-[40px] pointer-events-none" />

                <div className={`relative z-10 w-14 h-14 rounded-2xl bg-gradient-to-br ${accent} flex items-center justify-center shadow-lg shadow-[#e8a020]/20 shrink-0`}>
                  {hasEmoji ? (
                    <span className="text-2xl select-none z-10 relative">{item.iconEmoji}</span>
                  ) : (
                    <Icon className="w-6 h-6 text-[#07070c]" strokeWidth={2.5} />
                  )}
                </div>

                <h3 className="relative z-10 font-['Outfit'] text-lg sm:text-xl font-semibold text-[#f0ede8] group-hover:text-[#e8a020] transition-colors leading-snug">
                  {item.title}
                </h3>
                <p className="relative z-10 text-xs sm:text-[13px] text-[#8a8aa0] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
