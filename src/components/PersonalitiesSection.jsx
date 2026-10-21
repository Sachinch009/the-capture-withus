import { MediaRenderer } from "../utils/media";
import { FEATURED_PERSONALITIES } from "../data/constants";

export default function PersonalitiesSection({ settings }) {
  // Use CMS items if available, else rich constants
  const cmsCoverage = settings?.featuredCoverage && settings.featuredCoverage.length > 0 ? settings.featuredCoverage : null;

  const personalities = cmsCoverage ? cmsCoverage.map((item, idx) => {
    const match = FEATURED_PERSONALITIES.find(p => p.name.toLowerCase().includes((item.name || "").toLowerCase())) || {};
    return {
      id: item._id || String(idx),
      name: item.name,
      badge: item.badge || match.badge || "EVENT COVERAGE",
      description: item.description || match.description || "Coverage of a public event or performance.",
      image: item.image || match.image,
      active: item.active !== undefined ? item.active : true,
    };
  }).filter(p => p.active !== false) : FEATURED_PERSONALITIES;

  return (
    <section className="py-8 sm:py-10 md:py-12 bg-[#0a0a12] border-t border-white/[0.03] relative overflow-hidden">
      {/* Background glow accent */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[#e8a020]/[0.03] blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-white/[0.08] bg-white/[0.02] text-[#e8a020] text-xs font-semibold tracking-wider mb-3">
            <span>FEATURED COVERAGE</span>
          </div>
          <h2 className="font-['Outfit'] text-3xl sm:text-4xl lg:text-5xl font-bold text-[#f0ede8] tracking-tight leading-[1.15]">
            Notable Personalities &amp; Event Coverage
          </h2>
          <p className="text-sm sm:text-base text-[#9a9ab0] mt-3 font-normal leading-relaxed">
            Selected personalities and performances featured in The Capture With Us’ event photography and videography portfolio.
          </p>
        </div>

        {/* 5-Column Editorial Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6">
          {personalities.map((person) => (
            <div
              key={person.id}
              className="group p-4 sm:p-5 rounded-2xl bg-[#0e0e18] border border-white/[0.03] hover:border-white/10 transition-all duration-500 hover:shadow-xl hover:shadow-[#e8a020]/5 flex flex-col items-center text-center justify-between"
            >
              <div className="flex flex-col items-center w-full">
                {/* Portrait */}
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden mb-4 ring-1 ring-white/10 group-hover:ring-[#e8a020]/30 transition-all duration-300">
                  <MediaRenderer
                    src={person.image}
                    alt={person.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                {/* Label */}
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#e8a020] bg-[#e8a020]/10 border border-[#e8a020]/20 px-2.5 py-0.5 rounded-full mb-2">
                  {person.badge}
                </span>

                {/* Name */}
                <h3 className="font-['Outfit'] text-base sm:text-lg font-semibold text-[#f0ede8] group-hover:text-[#e8a020] transition-colors leading-snug">
                  {person.name}
                </h3>
              </div>

              {/* Description */}
              <div className="mt-3 pt-3 border-t border-white/[0.03] w-full">
                <p className="text-xs text-[#8a8aa0] leading-relaxed">
                  {person.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer note */}
        <p className="text-xs text-[#717185] mt-6 text-center">
          A selection of personalities and events featured in our portfolio.
        </p>

      </div>
    </section>
  );
}
