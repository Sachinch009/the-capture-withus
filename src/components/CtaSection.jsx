export default function CtaSection({ setCurrentPage, settings }) {
  const heading = settings?.cta?.heading || "Let's Discuss Your Next Project";
  const description = settings?.cta?.description || "From performance-driven digital marketing campaigns to professional photography and cinematic video production, we help brands and individuals create lasting impact. Share your requirements, and our team will get in touch shortly to explore the best way to bring your vision to life.";
  const buttonText = settings?.cta?.buttonText || "Book a Free Call";

  const renderHeading = () => {
    if (!settings?.cta?.heading) {
      return (
        <>
          Let's Discuss Your <span className="text-[#e8a020]">Next Project</span>
        </>
      );
    }
    return heading;
  };

  return (
    <section className="py-12 md:py-20 border-t border-[rgba(232,160,32,0.08)] bg-[#07070c]">
      <div className="max-w-4xl mx-auto px-6 text-center flex flex-col gap-6 items-center">
        <h2 className="font-['Playfair_Display'] text-4xl sm:text-5xl lg:text-6xl font-bold italic tracking-wide leading-tight" style={{ wordSpacing: "0.08em" }}>
          {renderHeading()}
        </h2>
        <p className="text-sm sm:text-base text-[#8a8aa0] max-w-lg leading-relaxed">
          {description}
        </p>
        <button
          onClick={() => setCurrentPage("callback")}
          className="mt-2 px-8 py-4 rounded-full bg-gradient-to-r from-[#e8a020] to-[#b37010] text-[#07070c] font-bold hover:shadow-xl hover:shadow-[#e8a020]/25 hover:scale-[1.03] transition-all cursor-pointer uppercase tracking-wider text-sm"
        >
          {buttonText}
        </button>
      </div>
    </section>
  );
}