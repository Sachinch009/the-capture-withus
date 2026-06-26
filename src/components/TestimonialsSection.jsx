import { Star } from "lucide-react";

function getInitials(name = "") {
  if (!name) return "";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].substring(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export default function TestimonialsSection({ testimonials }) {
  const list = testimonials && testimonials.length > 0 ? testimonials : [];

  if (list.length === 0) return null;

  return (
    <section className="pt-0 pb-12 max-w-7xl mx-auto px-6">
      <div className="text-center mb-8 md:mb-14">
        <span className="text-xs font-semibold text-[#e8a020] tracking-widest uppercase">Client Feedback</span>
        <h2 className="font-['Barlow_Condensed'] text-4xl sm:text-5xl font-black uppercase text-[#f0ede8] mt-2">
          Trusted by Our Clients
        </h2>
        <p className="text-sm text-[#8a8aa0] mt-3 max-w-2xl mx-auto leading-relaxed">
          We take pride in delivering exceptional experiences through professional photography, videography, and digital marketing services.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {list.map((t) => (
          <div key={t._id} className="relative group">
            <div className="absolute -inset-[1px] rounded-[24px] bg-gradient-to-b from-[#e8a020]/0 to-[#e8a020]/0 group-hover:from-[#e8a020]/20 group-hover:to-transparent transition-all duration-700 blur-[0.5px] h-full" />
            <div className="relative bg-[#0e0e18]/90 border border-white/[0.04] group-hover:border-transparent rounded-[24px] p-8 flex flex-col gap-5 transition-all duration-500 hover:translate-y-[-4px] overflow-hidden h-full">
              {/* Background glow */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none">
                <div className="absolute top-0 right-0 w-[160px] h-[160px] rounded-full bg-[#e8a020]/[0.03] blur-[50px]" />
              </div>

              {/* Stars */}
              <div className="flex gap-1 relative z-10 text-[#e8a020]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star 
                    key={i} 
                    className="w-4 h-4" 
                    fill={i < t.rating ? "#e8a020" : "none"} 
                    stroke={i < t.rating ? "none" : "#e8a020"} 
                  />
                ))}
              </div>

              {/* Quote */}
              <p className="relative z-10 text-[14px] text-[#c0c0d0] leading-[1.8] italic flex-1">
                "{t.review}"
              </p>

              {/* Divider */}
              <div className="h-px bg-gradient-to-r from-white/5 via-white/10 to-white/5 relative z-10" />

              {/* Client info */}
              <div className="relative z-10 flex items-center gap-3">
                {t.image ? (
                  <img
                    src={t.image}
                    alt={t.name}
                    className="w-10 h-10 object-cover rounded-full border border-[#e8a020]/15"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#e8a020]/20 to-[#e8a020]/5 border border-[#e8a020]/15 flex items-center justify-center select-none">
                    <span className="text-[12px] font-bold text-[#e8a020] uppercase tracking-wider">
                      {getInitials(t.name)}
                    </span>
                  </div>
                )}
                <div>
                  <span className="text-sm font-semibold text-[#f0ede8] block">{t.name}</span>
                  <span className="text-[11px] text-[#e8a020]/70 uppercase tracking-wider">{t.type}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

