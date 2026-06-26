export default function MovingText() {
  return (
    <div className="bg-[#111119] border-y border-[rgba(232,160,32,0.1)] py-4 overflow-hidden select-none">
      <div className="flex gap-12 w-max animate-marquee whitespace-nowrap text-xs font-bold uppercase tracking-wider text-[#e8a020]/90">
        {[...Array(3)].map((_, idx) => (
          <span key={idx} className="flex gap-12 items-center">
            <span>Wedding Films</span>
            <span className="text-[#8a8aa0]">•</span>
            <span>Pre-Wedding</span>
            <span className="text-[#8a8aa0]">•</span>
            <span>Birthday Coverage</span>
            <span className="text-[#8a8aa0]">•</span>
            <span>Event Shoots</span>
            <span className="text-[#8a8aa0]">•</span>
            <span>Social Media & Reels</span>
            <span className="text-[#8a8aa0]">•</span>
            <span>Digital Marketing</span>
            <span className="text-[#8a8aa0]">•</span>
          </span>
        ))}
      </div>
    </div>
  );
}
