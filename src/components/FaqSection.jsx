import { useState } from "react";
import { ChevronDown } from "lucide-react";

function FaqItem({ question, answer }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className={`rounded-2xl border transition-colors duration-300 ${open ? "border-[#e8a020]/30 bg-[#0d0d14]" : "border-white/5 bg-[#0a0a12]"}`}
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer"
      >
        <span className={`text-sm font-semibold transition-colors ${open ? "text-[#e8a020]" : "text-[#f0ede8]"}`}>
          {question}
        </span>
        <ChevronDown className={`w-4 h-4 shrink-0 text-[#8a8aa0] transition-transform duration-300 ${open ? "rotate-180 text-[#e8a020]" : ""}`} />
      </button>
      <div className={`overflow-hidden transition-all duration-300 ${open ? "max-h-60 opacity-100" : "max-h-0 opacity-0"}`}>
        <p className="px-6 pb-5 text-sm text-[#8a8aa0] leading-relaxed">
          {answer}
        </p>
      </div>
    </div>
  );
}

export default function FaqSection({ faqs }) {
  const list = faqs && faqs.length > 0 ? faqs : [];
  if (list.length === 0) return null;
  return (
    <section className="pt-0 pb-12 md:pb-24 max-w-4xl mx-auto px-6">
      <div className="text-left mb-8 md:mb-12">
        <span className="text-xs font-semibold text-[#e8a020] tracking-widest uppercase">Got Questions?</span>
        <h2 className="font-['Barlow_Condensed'] text-4xl sm:text-5xl font-black uppercase text-[#f0ede8] mt-2">
          Frequently Asked Questions
        </h2>
      </div>

      <div className="flex flex-col gap-3">
        {list.map((faq) => (
          <FaqItem key={faq._id} question={faq.question} answer={faq.answer} />
        ))}
      </div>
    </section>
  );
}