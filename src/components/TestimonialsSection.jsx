import { MediaRenderer } from "../utils/media";
import { useState, useEffect } from "react";
import { Star, Quote, ChevronLeft, ChevronRight, X } from "lucide-react";
import { TESTIMONIALS } from "../data/constants";

function getInitials(name = "") {
  if (!name) return "CW";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].substring(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export default function TestimonialsSection({ testimonials }) {
  const [showAllModal, setShowAllModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(3);

  // Map CMS testimonials dynamically preserving actual database attributes
  const cmsList = testimonials && testimonials.length > 0 
    ? testimonials.filter(t => t.active !== false).map(t => ({
        _id: t._id,
        quote: t.review || t.quote,
        name: t.name,
        type: t.type || "",
        rating: typeof t.rating === "number" ? t.rating : null,
        isVerified: t.verified === true || t.isVerified === true,
        image: t.image || t.avatar || ""
      }))
    : [];

  const list = cmsList.length > 0 ? cmsList : TESTIMONIALS;

  // Responsive itemsPerPage tracking
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setItemsPerPage(1);
      } else if (window.innerWidth < 1024) {
        setItemsPerPage(2);
      } else {
        setItemsPerPage(3);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const totalPages = Math.ceil(list.length / itemsPerPage);

  // Keep currentPage in valid range on resize or list changes
  useEffect(() => {
    if (currentPage >= totalPages && totalPages > 0) {
      setCurrentPage(totalPages - 1);
    }
  }, [totalPages, currentPage]);

  const handlePrev = () => {
    setCurrentPage(prev => (prev - 1 + totalPages) % totalPages);
  };

  const handleNext = () => {
    setCurrentPage(prev => (prev + 1) % totalPages);
  };

  const currentReviews = list.slice(
    currentPage * itemsPerPage, 
    (currentPage + 1) * itemsPerPage
  );

  return (
    <section id="reviews" className="py-8 sm:py-10 md:py-12 max-w-7xl mx-auto px-4 sm:px-6 scroll-mt-20">
      
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-6 sm:mb-8 text-left">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-white/[0.08] bg-white/[0.02] text-[#e8a020] text-xs font-bold tracking-widest uppercase mb-3">
            <Quote className="w-3.5 h-3.5" />
            <span>CLIENT REVIEWS</span>
          </div>
          <h2 className="font-['Outfit'] text-3xl sm:text-4xl lg:text-5xl font-bold text-[#f0ede8] tracking-tight leading-[1.15]">
            What Our Clients Say
          </h2>
          <p className="text-sm sm:text-base text-[#9a9ab0] mt-3 font-normal leading-relaxed">
            Feedback from clients and event partners we have worked with across photography, videography, and event coverage.
          </p>
        </div>

        {/* Navigation & View All Action */}
        <div className="flex flex-wrap items-center gap-3">
          {list.length > 0 && (
            <button
              onClick={() => setShowAllModal(true)}
              className="px-4 py-2 rounded-full border border-white/[0.08] hover:border-[#e8a020]/40 text-xs font-bold uppercase tracking-wider text-[#e8a020] hover:bg-[#e8a020]/10 transition-all cursor-pointer whitespace-nowrap"
            >
              View All Reviews ({list.length})
            </button>
          )}

          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                onClick={handlePrev}
                aria-label="Previous reviews"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-white/[0.08] hover:border-[#e8a020]/40 text-[#c0c0d8] hover:text-[#e8a020] bg-white/[0.02] hover:bg-white/[0.05] transition-all text-xs font-semibold cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
              
              <span className="text-xs text-[#8a8aa0] px-2 font-medium">
                {currentPage + 1} / {totalPages}
              </span>

              <button
                onClick={handleNext}
                aria-label="Next reviews"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-white/[0.08] hover:border-[#e8a020]/40 text-[#c0c0d8] hover:text-[#e8a020] bg-white/[0.02] hover:bg-white/[0.05] transition-all text-xs font-semibold cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Review Cards Grid with balanced layout */}
      <div className={`grid gap-6 sm:gap-8 ${
        currentReviews.length === 1 
          ? "max-w-md mx-auto grid-cols-1" 
          : currentReviews.length === 2 
            ? "max-w-3xl mx-auto sm:grid-cols-2" 
            : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
      }`}>
        {currentReviews.map((t, idx) => (
          <div key={t._id || idx} className="relative group h-full">
            <div className="relative bg-[#0e0e18] border border-white/[0.03] hover:border-white/10 rounded-3xl p-5 sm:p-6 flex flex-col justify-between transition-all duration-500 hover:-translate-y-1 overflow-hidden h-full shadow-xl hover:shadow-[#e8a020]/5 text-left">
              
              <div>
                {/* Rating & Verified badge - only when supported by actual data */}
                {(t.rating && t.rating > 0) || t.isVerified ? (
                  <div className="flex items-center justify-between gap-3 mb-5">
                    {t.rating && t.rating > 0 ? (
                      <div className="flex gap-1 text-[#e8a020]" aria-label={`${t.rating} out of 5 stars`}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star 
                            key={i} 
                            className="w-4 h-4" 
                            fill={i < t.rating ? "#e8a020" : "none"} 
                            stroke={i < t.rating ? "#e8a020" : "#404050"} 
                          />
                        ))}
                      </div>
                    ) : <div />}

                    {t.isVerified && (
                      <span className="text-[10px] font-bold text-[#e8a020] uppercase tracking-wider bg-[#e8a020]/10 px-2.5 py-0.5 rounded-full border border-[#e8a020]/20">
                        Verified
                      </span>
                    )}
                  </div>
                ) : null}

                {/* Client Review */}
                <p className="text-sm sm:text-[14px] text-[#c0c0d8] leading-[1.8] italic">
                  "{t.quote}"
                </p>
              </div>

              {/* Client or Organisation Info */}
              <div className="mt-6 pt-5 border-t border-white/[0.06] flex items-center gap-3.5">
                {t.image ? (
                  <div className="w-11 h-11 rounded-2xl overflow-hidden shrink-0 border border-white/10">
                    <MediaRenderer src={t.image} alt={t.name} className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#e8a020] to-[#b37010] flex items-center justify-center text-[#07070c] font-black text-sm shrink-0 shadow-md">
                    {getInitials(t.name)}
                  </div>
                )}
                <div>
                  <h4 className="font-['Outfit'] text-base font-semibold text-[#f0ede8] leading-tight">
                    {t.name}
                  </h4>
                  {t.type && (
                    <span className="text-xs text-[#e8a020] font-medium block mt-0.5">
                      {t.type}
                    </span>
                  )}
                </div>
              </div>

            </div>
          </div>
        ))}
      </div>

      {/* View All Reviews Modal */}
      {showAllModal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setShowAllModal(false)}
        >
          <div 
            className="relative w-full max-w-5xl max-h-[85vh] bg-[#0e0e18] border border-white/10 rounded-3xl p-6 sm:p-8 overflow-y-auto shadow-2xl text-left"
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-5 border-b border-white/[0.06] mb-6">
              <div>
                <span className="text-[10px] font-bold text-[#e8a020] uppercase tracking-widest bg-[#e8a020]/10 px-2.5 py-1 rounded-full border border-[#e8a020]/20 mb-1 inline-block">
                  CLIENT REVIEWS
                </span>
                <h3 className="font-['Outfit'] text-2xl font-bold text-[#f0ede8] mt-1">
                  All Client Reviews ({list.length})
                </h3>
              </div>
              <button
                onClick={() => setShowAllModal(false)}
                className="w-10 h-10 rounded-full bg-white/[0.04] hover:bg-white/[0.1] text-[#a0a0b5] hover:text-white flex items-center justify-center transition-all cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* All Reviews Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {list.map((t, idx) => (
                <div 
                  key={t._id || idx}
                  className="bg-[#07070c] border border-white/[0.04] rounded-2xl p-5 flex flex-col justify-between"
                >
                  <div>
                    {(t.rating && t.rating > 0) || t.isVerified ? (
                      <div className="flex items-center justify-between mb-3">
                        {t.rating && t.rating > 0 ? (
                          <div className="flex gap-1 text-[#e8a020]">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star 
                                key={i} 
                                className="w-3.5 h-3.5" 
                                fill={i < t.rating ? "#e8a020" : "none"} 
                                stroke={i < t.rating ? "#e8a020" : "#404050"} 
                              />
                            ))}
                          </div>
                        ) : <div />}

                        {t.isVerified && (
                          <span className="text-[9px] font-bold text-[#e8a020] uppercase tracking-wider bg-[#e8a020]/10 px-2 py-0.5 rounded-full border border-[#e8a020]/20">
                            Verified
                          </span>
                        )}
                      </div>
                    ) : null}

                    <p className="text-xs sm:text-[13px] text-[#c0c0d8] leading-relaxed italic">
                      "{t.quote}"
                    </p>
                  </div>

                  <div className="mt-4 pt-4 border-t border-white/[0.04] flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#e8a020] to-[#b37010] flex items-center justify-center text-[#07070c] font-black text-xs shrink-0 shadow-md">
                      {getInitials(t.name)}
                    </div>
                    <div>
                      <h4 className="font-['Outfit'] text-sm font-semibold text-[#f0ede8] leading-tight">
                        {t.name}
                      </h4>
                      {t.type && (
                        <span className="text-[11px] text-[#e8a020] font-medium block mt-0.5">
                          {t.type}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </section>
  );
}
