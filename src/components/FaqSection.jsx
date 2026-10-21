import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import { FAQ_DATA } from "../data/constants";

function FaqItem({ question, answer, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div
      className={`rounded-2xl border transition-all duration-300 ${
        open ? "border-[#e8a020]/40 bg-[#0e0e18] shadow-lg shadow-[#e8a020]/5" : "border-white/[0.06] bg-[#090910] hover:border-white/[0.12]"
      }`}
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer"
      >
        <span className={`text-sm sm:text-base font-bold transition-colors ${open ? "text-[#e8a020]" : "text-[#f0ede8]"}`}>
          {question}
        </span>
        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${open ? "bg-[#e8a020] text-[#07070c]" : "bg-white/[0.04] text-[#8a8aa0]"}`}>
          <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
        </div>
      </button>
      <div className={`overflow-hidden transition-all duration-300 ${open ? "max-h-96 opacity-100" : "max-h-0 opacity-0"}`}>
        <p className="px-6 pb-6 text-xs sm:text-sm text-[#9a9ab0] leading-relaxed">
          {answer}
        </p>
      </div>
    </div>
  );
}

export default function FaqSection({ faqs }) {
  const cmsList = faqs && faqs.length > 0 
    ? faqs.map(f => ({ question: f.question, answer: f.answer }))
    : [];

  const list = cmsList.length > 0 ? cmsList : FAQ_DATA.map(f => ({ question: f.q, answer: f.a }));

  return (
    <section className="py-8 sm:py-10 md:py-12 max-w-4xl mx-auto px-4 sm:px-6">
      <div className="text-center max-w-2xl mx-auto mb-5 sm:mb-7">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-white/[0.08] bg-white/[0.02] text-[#e8a020] text-xs font-bold tracking-widest uppercase mb-3">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Clarity &amp; Engagements</span>
        </div>
        <h2 className="font-['Outfit'] text-3xl sm:text-4xl font-bold text-[#f0ede8] tracking-tight">
          Frequently Asked Questions
        </h2>
        <p className="text-xs sm:text-sm text-[#8a8aa0] mt-2">
          Everything you need to know about our turnkey production, contracts, deployment, and digital services.
        </p>
      </div>

      <div className="flex flex-col gap-2.5">
        {list.map((faq, idx) => (
          <FaqItem 
            key={idx} 
            question={faq.question} 
            answer={faq.answer} 
            defaultOpen={idx === 0}
          />
        ))}
      </div>
    </section>
  );
}
