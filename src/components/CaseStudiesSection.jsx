import { MediaRenderer } from "../utils/media";
import { CASE_STUDIES } from "../data/constants";
import { ArrowUpRight, TrendingUp, CheckCircle, BarChart3, Layers } from "lucide-react";

export default function CaseStudiesSection({ setCurrentPage, caseStudies }) {
  return (
    <section id="case-studies" className="py-8 sm:py-10 md:py-12 bg-[#0a0a10] border-t border-white/[0.03] scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-6 sm:mb-8 text-left">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-white/[0.08] bg-white/[0.02] text-[#e8a020] text-xs font-bold tracking-widest uppercase mb-3">
              <BarChart3 className="w-3.5 h-3.5" />
              <span>PROJECT CASE STUDIES</span>
            </div>
            <h2 className="font-['Outfit'] text-3xl sm:text-4xl lg:text-5xl font-bold text-[#f0ede8] tracking-tight leading-[1.15]">
              Selected Projects
            </h2>
            <p className="text-sm sm:text-base text-[#9a9ab0] mt-3 font-normal leading-relaxed">
              A closer look at our work across cultural events, photography, videography, and digital media.
            </p>
          </div>

          <button
            onClick={() => setCurrentPage("callback")}
            className="px-6 py-3 rounded-full border border-[#e8a020]/30 hover:border-[#e8a020] text-xs font-bold uppercase tracking-wider text-[#e8a020] hover:bg-[#e8a020]/10 transition-all cursor-pointer whitespace-nowrap w-fit"
          >
            Request Full Portfolio PDF
          </button>
        </div>

        {/* Case Studies Cards */}
        <div className="space-y-5 sm:space-y-6">
          {(Array.isArray(caseStudies) && caseStudies.length > 0 ? caseStudies : CASE_STUDIES).map((study, idx) => (
            <div
              key={study.id}
              className="rounded-3xl bg-[#0e0e18] border border-white/[0.03] hover:border-white/10 overflow-hidden grid lg:grid-cols-12 gap-6 sm:gap-8 items-center p-5 sm:p-7 transition-all duration-500 hover:shadow-2xl hover:shadow-[#e8a020]/5 text-left"
            >
              {/* Media on one side */}
              <div className="lg:col-span-5 h-[220px] sm:h-[280px] rounded-2xl overflow-hidden relative group border border-white/[0.03]">
                <MediaRenderer
                  src={study.image}
                  alt={study.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07070c] via-transparent to-transparent opacity-80" />
                <div className="absolute top-4 left-4 flex flex-wrap gap-1.5">
                  {study.tags.map((t, i) => (
                    <span key={i} className="text-[10px] font-bold uppercase tracking-widest text-[#07070c] bg-[#e8a020] px-2.5 py-0.5 rounded-full shadow-md">
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Information & Metrics on other side */}
              <div className="lg:col-span-7 flex flex-col justify-between h-full space-y-6">
                <div>
                  <div className="flex items-center gap-3 text-xs text-[#8a8aa0] mb-2 font-medium">
                    <span>{study.client}</span>
                    {study.timeline ? (
                      <>
                        <span>·</span>
                        <span className="text-[#e8a020]">{study.timeline}</span>
                      </>
                    ) : null}
                  </div>
                  <h3 className="font-['Outfit'] text-xl sm:text-2xl lg:text-3xl font-semibold text-[#f0ede8] leading-tight">
                    {study.title}
                  </h3>
                  <div className="mt-4 space-y-3">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#e8a020] block">{study.scopeLabel || "The Work"}</span>
                      <p className="text-xs sm:text-[13px] text-[#8a8aa0] leading-relaxed mt-1">{study.brief}</p>
                    </div>
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#e8a020] block">{study.contributionLabel || "Our Contribution"}</span>
                      <p className="text-xs sm:text-[13px] text-[#8a8aa0] leading-relaxed mt-1">{study.execution}</p>
                    </div>
                  </div>
                </div>

                {/* Key Metrics Strip */}
                <div className="pt-5 border-t border-white/[0.03] grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {study.metrics.map((m, mIdx) => (
                    <div key={mIdx} className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                      <div className="flex items-center gap-1.5 text-[#e8a020] text-xs font-bold mb-0.5">
                        <TrendingUp className="w-3.5 h-3.5" />
                        <span>{study.highlightLabel || "Key Highlight"}</span>
                      </div>
                      <span className="text-xs sm:text-[13px] font-bold text-[#f0ede8] block leading-snug">
                        {m}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-1">
                  <button
                    onClick={() => setCurrentPage("callback")}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#e8a020] hover:bg-[#f5c269] text-[#07070c] font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md shadow-[#e8a020]/10"
                  >
                    {study.buttonText || "Discuss a Similar Project"}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
