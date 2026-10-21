import { MediaRenderer } from "../utils/media";
import { Play, Sparkles, Video, Film, ExternalLink } from "lucide-react";

const DEFAULT_REELS = [
  {
    _id: "reel-1",
    reelUrl: "https://www.instagram.com/the_capture_withus",
    thumbnail: "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=600&h=1000&fit=crop&crop=faces&q=85",
    caption: "Wedding photography and cinematic video highlights."
  },
  {
    _id: "reel-2",
    reelUrl: "https://www.instagram.com/the_capture_withus",
    thumbnail: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=1000&fit=crop&q=85",
    caption: "Cultural festival and public event video coverage."
  },
  {
    _id: "reel-3",
    reelUrl: "https://www.instagram.com/the_capture_withus",
    thumbnail: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&h=1000&fit=crop&q=85",
    caption: "Private events, live performances, and celebrations."
  }
];

export default function FeaturedReels({ reels }) {
  const cmsActive = reels && reels.length > 0 ? reels.filter(r => r.active) : [];
  const displayList = cmsActive.length > 0 ? cmsActive : DEFAULT_REELS;

  return (
    <section id="reels" className="py-8 sm:py-10 md:py-12 bg-[#07070a] border-t border-white/[0.03] scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-5 sm:mb-7 text-left">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-white/[0.08] bg-white/[0.02] text-[#e8a020] text-xs font-bold tracking-widest uppercase mb-3">
              <Film className="w-3.5 h-3.5" />
              <span>FEATURED REELS · SHORT-FORM VIDEO</span>
            </div>
            <h2 className="font-['Outfit'] text-3xl sm:text-4xl lg:text-5xl font-bold text-[#f0ede8] tracking-tight leading-[1.15]">
              Reels &amp; Video Highlights
            </h2>
            <p className="text-sm sm:text-base text-[#9a9ab0] mt-3 font-normal leading-relaxed">
              Explore short-form videos from weddings, cultural events, live performances, celebrations, and brand projects.
            </p>
          </div>

          <a
            href="https://www.instagram.com/the_capture_withus"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#e8a020]/30 hover:border-[#e8a020] text-xs font-bold uppercase tracking-wider text-[#e8a020] hover:bg-[#e8a020]/10 transition-all cursor-pointer whitespace-nowrap w-fit"
          >
            View Instagram <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Reels Layout Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {displayList.map((reel, idx) => (
            <a
              key={reel._id || idx}
              href={reel.reelUrl || "https://www.instagram.com/the_capture_withus"}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative aspect-[9/16] w-full rounded-3xl overflow-hidden bg-[#0e0e18] border border-white/[0.03] hover:border-[#e8a020]/40 shadow-2xl transition-all duration-500 hover:-translate-y-1 block"
            >
              {/* Thumbnail Image */}
              <MediaRenderer
                src={reel.thumbnail}
                alt={reel.title || "Featured Reel"}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />

              {/* Dark Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/30 opacity-75 group-hover:opacity-85 transition-opacity duration-500" />

              {/* Play Button Overlay */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-[#e8a020] flex items-center justify-center text-[#07070c] shadow-[0_0_30px_rgba(232,160,32,0.4)] group-hover:scale-110 group-hover:shadow-[0_0_45px_rgba(232,160,32,0.6)] transition-all duration-500">
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                </div>
              </div>

              {/* Bottom Caption & Title */}
              {(reel.title && reel.title !== "Cinematic Reel" || reel.caption) ? (
                <div className="absolute bottom-5 left-5 right-5 text-left">
                  {reel.title && reel.title !== "Cinematic Reel" && (
                    <h4 className="font-['Outfit'] text-lg sm:text-xl font-semibold text-[#f0ede8] group-hover:text-[#e8a020] transition-colors leading-snug">
                      {reel.title}
                    </h4>
                  )}
                  {reel.caption && (
                    <p className="text-xs text-[#a0a0b8] mt-1 line-clamp-2">
                      {reel.caption}
                    </p>
                  )}
                </div>
              ) : null}
            </a>
          ))}
        </div>

      </div>
    </section>
  );
}
