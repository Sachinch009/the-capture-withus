export default function CtaSection({ setCurrentPage, settings }) {
  const heading = settings?.cta?.heading || "Have a Project in Mind?";
  const description = settings?.cta?.description || "Whether you need event coverage, creative content, digital marketing, or technology services, we’re ready to discuss your requirements.";
  const buttonText = settings?.cta?.buttonText || "Discuss Your Project";

  return (
    <section className="py-10 sm:py-12 md:py-14 border-t border-white/[0.03] bg-[#07070a] relative overflow-hidden">
      {/* Background ambient accent */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-[#e8a020]/[0.04] blur-[120px] pointer-events-none" />

      <div className="max-w-4xl mx-auto px-6 text-center flex flex-col gap-4 sm:gap-5 items-center relative z-10">
        <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#e8a020] bg-[#e8a020]/[0.08] border border-white/[0.08] px-4 py-1.5 rounded-full">
          LET’S WORK TOGETHER
        </span>

        <h2 className="font-['Outfit'] text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#f0ede8] leading-[1.15]">
          {heading}
        </h2>

        <p className="text-sm sm:text-base text-[#8a8aa0] max-w-xl leading-relaxed">
          {description}
        </p>

        <button
          onClick={() => setCurrentPage("callback")}
          className="mt-2 px-8 py-4 rounded-full bg-gradient-to-r from-[#e8a020] to-[#b37010] text-[#07070c] font-black hover:shadow-2xl hover:shadow-[#e8a020]/30 hover:scale-[1.03] transition-all cursor-pointer uppercase tracking-widest text-xs"
        >
          {buttonText}
        </button>
      </div>
    </section>
  );
}
