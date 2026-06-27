import { Camera, MapPin, Star, Zap } from "lucide-react";
import { WHY_CHOOSE_US } from "../data/constants";
const ICON_MAP = { Star, Camera, Zap, MapPin };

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
    <section className="py-12 md:py-24 max-w-7xl mx-auto px-6">
      <div className="text-center mb-8 md:mb-14">
        <span className="text-xs font-semibold text-[#e8a020] tracking-widest uppercase">Why Work With Us</span>
        <h2 className="font-['Barlow_Condensed'] text-4xl sm:text-5xl font-black uppercase text-[#f0ede8] mt-2">
          Why Choose Us
        </h2>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {items.map((item, idx) => {
          const accent = item.accent || PREMIUM_ACCENTS[idx % PREMIUM_ACCENTS.length];
          const hasEmoji = !!item.iconEmoji;
          const Icon = !hasEmoji && item.iconName ? ICON_MAP[item.iconName] : null;

          return (
            <div key={idx} className="relative group h-full">
              <div className="absolute -inset-[1px] rounded-[24px] bg-gradient-to-b from-[#e8a020]/0 to-[#e8a020]/0 group-hover:from-[#e8a020]/25 group-hover:to-transparent transition-all duration-700 blur-[0.5px] h-full" />
              <div className="relative bg-[#0e0e18]/90 border border-white/[0.04] group-hover:border-transparent rounded-[24px] p-7 flex flex-col items-center text-center gap-4 transition-all duration-500 hover:translate-y-[-4px] overflow-hidden h-full">
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none">
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[180px] h-[180px] rounded-full bg-[#e8a020]/[0.04] blur-[50px]" />
                </div>
                <div className={`relative z-10 w-14 h-14 rounded-2xl bg-gradient-to-br ${accent} flex items-center justify-center shadow-[0_0_20px_rgba(232,160,32,0.2)] group-hover:shadow-[0_0_30px_rgba(232,160,32,0.35)] transition-shadow duration-500`}>
                  {hasEmoji ? (
                    <span className="text-2xl select-none z-10 relative">{item.iconEmoji}</span>
                  ) : Icon ? (
                    <Icon className="w-6 h-6 text-[#07070c]" strokeWidth={2} />
                  ) : (
                    <span className="text-2xl select-none z-10 relative">⭐</span>
                  )}
                </div>
                <h3 className="relative z-10 font-['Barlow_Condensed'] text-lg font-bold uppercase text-[#f0ede8] group-hover:text-white transition-colors leading-tight">
                  {item.title}
                </h3>
                <p className="relative z-10 text-[13px] text-[#8a8aa0] leading-[1.7] group-hover:text-[#a0a0b8] transition-colors">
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
