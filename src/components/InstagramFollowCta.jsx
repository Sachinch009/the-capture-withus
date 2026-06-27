import { Instagram } from "lucide-react";

export default function InstagramFollowCta({ settings }) {
  const instagramUrl = settings?.social?.instagram || "https://www.instagram.com/the_capture_withus";
  
  // Extract Instagram handle from the URL
  let handle = "the_capture_withus";
  try {
    const match = instagramUrl.match(/instagram\.com\/([a-zA-Z0-9_\.]+)/);
    if (match && match[1]) {
      handle = match[1];
    }
  } catch (e) {
    console.error("Failed to parse Instagram handle:", e);
  }

  // If the admin completely clears the Instagram URL, hide this CTA section
  if (!settings?.social?.instagram) {
    return null;
  }

  return (
    <section className="py-8 bg-[#07070c]">
      <div className="max-w-2xl mx-auto px-6 text-center">
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex flex-col items-center gap-3 text-sm text-[#8a8aa0] hover:text-[#e8a020] transition-colors group"
        >
          <Instagram className="w-6 h-6 text-[#e8a020] group-hover:scale-110 transition-transform" />
          <span className="leading-relaxed">
            Follow @{handle} on Instagram to explore our latest projects, event highlights, and creative work from across weddings, celebrations, and brand campaigns.
          </span>
        </a>
      </div>
    </section>
  );
}
