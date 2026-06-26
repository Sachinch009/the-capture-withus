import { Instagram } from "lucide-react";

export default function InstagramFollowCta() {
  return (
    <section className="py-8 bg-[#07070c]">
      <div className="max-w-2xl mx-auto px-6 text-center">
        <a
          href="https://www.instagram.com/the_capture_withus"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex flex-col items-center gap-3 text-sm text-[#8a8aa0] hover:text-[#e8a020] transition-colors group"
        >
          <Instagram className="w-6 h-6 text-[#e8a020] group-hover:scale-110 transition-transform" />
          <span className="leading-relaxed">
            Follow @the_capture_withus on Instagram to explore our latest projects, event highlights, and creative work from across weddings, celebrations, and brand campaigns.
          </span>
        </a>
      </div>
    </section>
  );
}
