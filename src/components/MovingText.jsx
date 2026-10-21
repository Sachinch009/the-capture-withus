export default function MovingText({ marquee }) {
  const defaultItems = [
    "Photography & Videography",
    "Event Management",
    "Social Media Management",
    "Digital Marketing",
    "Website & App Development",
    "Branding & Creative Design",
    "Search Engine Optimization",
    "Wedding & Event Films",
  ];

  const items = Array.isArray(marquee) && marquee.length > 0 ? marquee : defaultItems;

  return (
    <div className="bg-[#0b0b14] border-y border-[rgba(232,160,32,0.12)] py-2 sm:py-2.5 overflow-hidden select-none">
      <div className="flex gap-10 w-max animate-marquee whitespace-nowrap text-xs font-semibold tracking-normal text-[#e8a020]">
        {[...Array(3)].map((_, idx) => (
          <span key={idx} className="flex gap-10 items-center">
            {items.map((item, i) => (
              <span key={i} className="flex items-center gap-10">
                <span className="hover:text-white transition-colors">{item}</span>
                <span className="text-[#e8a020]/40 text-xs">✦</span>
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}
