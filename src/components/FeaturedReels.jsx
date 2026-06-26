import { Play } from "lucide-react";
export default function FeaturedReels({ reels }) {
  const activeReels = reels && reels.length > 0 ? reels.filter(r => r.active) : [];
  if (activeReels.length === 0) return null;

  return (
    <section className="pt-12 md:pt-24 pb-0 bg-[#07070c]">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <div className="text-left mb-10 md:mb-16">
          <span className="text-xs font-semibold text-[#e8a020] tracking-widest uppercase">
            Featured Reels
          </span>
          <h2 className="font-['Barlow_Condensed'] text-4xl sm:text-5xl font-black uppercase text-[#f0ede8] mt-2">
            Watch Our Latest Creative Work
          </h2>
          <p className="text-sm text-[#8a8aa0] mt-4 max-w-3xl leading-relaxed">
            Explore a selection of our latest cinematic reels featuring weddings, live events, brand campaigns, and creative productions. Each story reflects our commitment to quality, creativity, and meaningful visual storytelling.
          </p>
        </div>

        {/* Reels Layout Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {activeReels.map((reel) => (
            <a
              key={reel._id}
              href={reel.reelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative aspect-[9/16] w-full rounded-[30px] overflow-hidden bg-[#0e0e18] border border-white/[0.04] shadow-2xl hover:border-[#e8a020]/25 transition-all duration-500 hover:translate-y-[-4px]"
            >
              {/* Thumbnail Image with Hover Zoom */}
              <img
                src={reel.thumbnail}
                alt="Featured Reel Thumbnail"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                loading="lazy"
              />

              {/* Dark Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/40 opacity-70 group-hover:opacity-80 transition-opacity duration-500" />

              {/* Play Button Overlay */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-[#e8a020] flex items-center justify-center text-[#07070c] shadow-[0_0_30px_rgba(232,160,32,0.3)] group-hover:shadow-[0_0_40px_rgba(232,160,32,0.5)] transform group-hover:scale-110 transition-all duration-500 ease-out">
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
