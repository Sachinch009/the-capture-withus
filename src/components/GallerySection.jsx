export default function GallerySection({ gallery }) {
  const list = gallery && gallery.length > 0 ? gallery : [];
  if (list.length === 0) return null;

  // Double the list to support smooth loop marquee
  const marqueeList = [...list, ...list];
  return (
    <section className="py-12 md:py-24 bg-[#0a0a12] overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 mb-10 md:mb-16 text-left">
        <span className="text-xs font-semibold text-[#e8a020] tracking-widest uppercase">Visual Portfolio</span>
        <h2 className="font-['Barlow_Condensed'] text-4xl sm:text-5xl font-black uppercase text-[#f0ede8] mt-2">
          Captured Moments
        </h2>
        <p className="text-sm text-[#8a8aa0] mt-3">
          A glance behind our lens. Modern composition, rich colors, and true emotion.
        </p>
      </div>

      {/* Horizontally scrolling gallery */}
      {marqueeList.length > 0 && (
        <div className="relative">
          <div className="flex gap-6 w-max px-6 animate-marquee-slow hover:[animation-play-state:paused] whitespace-nowrap">
            {marqueeList.map((img, i) => (
              <div
                key={i}
                className="relative w-[300px] h-[400px] rounded-[30px] overflow-hidden flex-shrink-0 group border border-white/5 cursor-pointer"
              >
                <img
                  src={img.image}
                  alt={img.alt || "Gallery portfolio image"}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07070c] via-transparent to-transparent opacity-80" />
                {img.caption && (
                  <div className="absolute bottom-6 left-6 text-left">
                    <span className="text-[10px] font-bold text-[#e8a020] uppercase tracking-widest bg-[#07070c]/60 px-3 py-1 rounded-full border border-[#e8a020]/25 whitespace-normal max-w-[240px] inline-block">
                      {img.caption}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

