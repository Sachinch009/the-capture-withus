import { MediaRenderer } from "../utils/media";
import { useState } from "react";
import { GALLERY_IMAGES } from "../data/constants";
import { Camera } from "lucide-react";

const FILTER_TABS = [
  { id: "all", label: "All Work" }
];

export default function GallerySection({ gallery }) {
  const [activeFilter, setActiveFilter] = useState("all");

  const normalizeItem = (item) => {
    let label = item.caption || item.label || "";
    let category = item.category || "";
    
    const l = label.toLowerCase();
    const c = category.toLowerCase();

    if (l.includes("wedding photography") || c === "wedding") {
      label = "Wedding Photography & Films";
      category = "Weddings & Pre-Wedding";
    } else if (l.includes("pre-wedding") || l.includes("couple") || c.includes("pre wedding")) {
      label = "Pre-Wedding & Couple Shoots";
      category = "Weddings & Pre-Wedding";
    } else if (l.includes("birthday") || l.includes("celebration") || c === "birthday") {
      label = "Birthday & Private Celebrations";
      category = "Celebrations";
    } else if (l.includes("celebrity") || l.includes("live") || l.includes("concert") || c === "celebrity" || c === "concerts") {
      label = "Live Performance Coverage";
      category = "Live Performances";
    } else if (l.includes("festival") || l.includes("utsav") || c.includes("event") || c === "festival") {
      label = "Festival & Event Coverage";
      category = "Cultural Events";
    } else if (l.includes("digital") || l.includes("marketing") || l.includes("social")) {
      label = "Social Media & Digital Marketing";
      category = "Digital Marketing";
    }

    return {
      src: item.image || item.src,
      alt: label,
      label,
      category
    };
  };

  const rawList = gallery && gallery.length > 0 
    ? gallery.map(normalizeItem)
    : GALLERY_IMAGES.map(normalizeItem);

  const filtered = activeFilter === "all"
    ? rawList
    : rawList.filter(item => item.category === activeFilter);

  // Double list for marquee animation
  const marqueeList = filtered.length > 0 ? [...filtered, ...filtered] : [];

  return (
    <section id="portfolio" className="py-8 sm:py-10 md:py-12 bg-[#0a0a12] border-t border-white/[0.03] overflow-hidden scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-5 sm:mb-7 text-left">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-white/[0.08] bg-white/[0.02] text-[#e8a020] text-xs font-bold tracking-widest uppercase mb-3">
              <Camera className="w-3.5 h-3.5" />
              <span>OUR PORTFOLIO</span>
            </div>
            <h2 className="font-['Outfit'] text-3xl sm:text-4xl lg:text-5xl font-bold text-[#f0ede8] tracking-tight leading-[1.15]">
              Selected Work
            </h2>
            <p className="text-sm sm:text-base text-[#9a9ab0] mt-3 font-normal leading-relaxed">
              Explore our photography and videography work across weddings, cultural events, live performances, celebrations, and digital media.
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {FILTER_TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  activeFilter === tab.id
                    ? "bg-[#e8a020] text-[#07070c] shadow-lg shadow-[#e8a020]/20"
                    : "bg-white/[0.03] text-[#8a8aa0] hover:text-[#f0ede8] border border-white/[0.03]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Horizontally scrolling gallery */}
      <div className="relative">
        <div className="flex gap-5 sm:gap-6 w-max px-4 sm:px-6 animate-marquee-slow hover:[animation-play-state:paused] whitespace-nowrap">
          {marqueeList.map((img, i) => (
            <div
              key={i}
              className="relative w-[280px] sm:w-[320px] h-[380px] sm:h-[440px] rounded-3xl overflow-hidden flex-shrink-0 group border border-white/[0.03] hover:border-[#e8a020]/40 transition-all duration-500 shadow-2xl cursor-pointer"
            >
              <MediaRenderer
                src={img.src}
                alt={img.alt || "Portfolio media"}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07070c] via-black/20 to-transparent opacity-85 group-hover:opacity-75 transition-opacity" />
              
              {img.label && (
                <div className="absolute bottom-5 left-5 right-5 text-left">
                  <span className="text-[10px] font-bold text-[#e8a020] uppercase tracking-widest bg-[#07070c]/80 backdrop-blur-md px-3 py-1 rounded-full border border-[#e8a020]/30 whitespace-normal inline-block max-w-[260px] leading-tight">
                    {img.label}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
