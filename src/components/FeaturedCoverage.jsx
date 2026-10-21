import { useEffect, useState } from "react";
import { FEATURED_ARTISTS } from "../data/constants";
import { apiFetch, mediaUrl } from "../utils/api";

export default function FeaturedCoverage() {
  const [artists, setArtists] = useState(FEATURED_ARTISTS);

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await apiFetch("/api/settings");
        const result = await res.json();
        if (res.ok && result.success && result.data?.featuredCoverage && result.data.featuredCoverage.length > 0) {
          setArtists(result.data.featuredCoverage);
        }
      } catch (err) {
        console.error("Failed to load featured coverage:", err);
      }
    }
    loadSettings();
  }, []);

  return (
    <section className="py-12 border-y border-white/[0.04]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-10">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#e8a020] whitespace-nowrap shrink-0">Featured Coverage</span>
          <div className="h-px w-12 bg-[#e8a020]/20 hidden sm:block shrink-0" />
          <div className="flex items-center gap-6 flex-wrap justify-center sm:justify-start">
            {artists.map((artist) => (
              <div key={artist.name} className="flex items-center gap-3 select-none pointer-events-none">
                <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-[#e8a020]/20">
                  <img src={mediaUrl(artist.image)} alt={artist.name} className="w-full h-full object-cover" loading="lazy" />
                </div>
                <span className="text-sm font-semibold text-[#f0ede8]">{artist.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}