import { Instagram, ArrowUpRight } from "lucide-react";

export default function InstagramFollowCta({ settings }) {
  const instagramUrl = settings?.social?.instagram || "https://www.instagram.com/the_capture_withus";

  return (
    <section className="py-6 sm:py-8 bg-[#07070a]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 flex justify-center">
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center justify-center gap-3 sm:gap-4 py-2 px-1 text-center transition-all duration-300 cursor-pointer"
        >
          <Instagram className="w-5 h-5 text-[#e8a020] shrink-0 group-hover:scale-110 transition-transform duration-300" />
          
          <span className="text-xs sm:text-sm text-[#9a9ab0] group-hover:text-[#f0ede8] transition-colors leading-relaxed font-normal underline decoration-[#e8a020]/40 group-hover:decoration-[#e8a020] underline-offset-4">
            Follow us on Instagram for more videos, event highlights, and recent work from The Capture With Us.
          </span>

          <ArrowUpRight className="w-4 h-4 text-[#e8a020] shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300" />
        </a>
      </div>
    </section>
  );
}
