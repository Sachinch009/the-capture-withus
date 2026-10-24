import { MediaRenderer } from "../utils/media";
import { ArrowRight } from "lucide-react";

export default function HeroSection({ setCurrentPage, settings }) {
  const serviceLabels = [
    "Event Photography & Videography",
    "Wedding Films",
    "Social Media & Digital Marketing",
    "Website & App Development",
    "Branding & SEO"
  ];

  return (
    <section className="relative overflow-hidden pt-3 pb-8 sm:pt-5 sm:pb-10 lg:pt-6 lg:pb-12">
      {/* Subtle atmospheric gold & dark gradients */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(232,160,32,0.12),_transparent_55%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_rgba(232,160,32,0.05),_transparent_45%)] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 w-full">
        <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          
          {/* Left Column — Agency Positioning & CTAs */}
          <div className="lg:col-span-7 flex flex-col gap-4 text-left">
            
            {/* Identity Eyebrow Badge */}
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-white/[0.06] bg-white/[0.02] text-[#e8a020] text-xs font-semibold tracking-wider w-fit">
              <span className="w-2 h-2 rounded-full bg-[#e8a020] animate-pulse" />
              <span>CREATIVE, DIGITAL &amp; EVENT SERVICES</span>
            </div>

            {/* Main Heading */}
            <h1 className="font-['Playfair_Display'] text-[clamp(2.5rem,5.4vw,4.8rem)] leading-[1.12] font-bold tracking-[-0.01em] text-[#f0ede8]">
              {settings?.hero?.heading ? (
                settings.hero.heading.includes(".") ? (
                  <>
                    {settings.hero.heading.split(".")[0]}.<br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#f5c269] via-[#e8a020] to-[#f5c269]">
                      {settings.hero.heading.split(".").slice(1).join(".").trim()}
                    </span>
                  </>
                ) : (
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#f5c269] via-[#e8a020] to-[#f5c269]">
                    {settings.hero.heading}
                  </span>
                )
              ) : (
                <>
                  Creative Work.<br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#f5c269] via-[#e8a020] to-[#f5c269]">
                    Thoughtfully Delivered.
                  </span>
                </>
              )}
            </h1>

            {/* Description */}
            <p className="text-base sm:text-lg text-[#9a9ab0] leading-relaxed max-w-2xl font-normal">
              {settings?.hero?.subHeading || "Based in Mathura, we provide photography, videography, event management, digital marketing, social media management, web development, app development, and SEO services for businesses, organisations, and individuals."}
            </p>

            {/* Service Labels */}
            <div className="flex flex-wrap gap-2 pt-1">
              {serviceLabels.map((domain) => (
                <span 
                  key={domain} 
                  className="text-xs font-medium text-[#b0b0c4] px-3.5 py-1 rounded-full bg-white/[0.02] border border-white/[0.04]"
                >
                  {domain}
                </span>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 sm:gap-4 pt-2">
              <button
                onClick={() => setCurrentPage("callback")}
                className="group flex items-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full bg-gradient-to-r from-[#e8a020] to-[#b37010] text-[#07070c] font-bold text-sm hover:shadow-xl hover:shadow-[#e8a020]/25 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
              >
                Discuss Your Project
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <a
                href="#projects"
                className="flex items-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full border border-white/10 text-[#f0ede8] hover:text-[#e8a020] hover:border-[#e8a020] font-semibold text-sm transition-all bg-white/[0.01]"
              >
                View Our Projects
              </a>
              <a
                href="#services"
                className="text-sm font-semibold text-[#8a8aa0] hover:text-[#e8a020] transition-colors py-2 px-2"
              >
                Explore Services →
              </a>
            </div>

            {/* Verified Statistics */}
            <div className="grid grid-cols-3 gap-4 pt-4 sm:pt-5 border-t border-white/[0.03] max-w-xl">
              <div>
                <span className="font-['Outfit'] text-2xl sm:text-3xl font-bold text-[#e8a020] block leading-none">
                  {settings?.hero?.stat1Number || "670+"}
                </span>
                <span className="text-xs text-[#8a8aa0] font-medium block mt-1.5">
                  {settings?.hero?.stat1Label || "Shoots Delivered"}
                </span>
              </div>
              <div>
                <span className="font-['Outfit'] text-2xl sm:text-3xl font-bold text-[#e8a020] block leading-none">
                  {settings?.hero?.stat2Number || "50+"}
                </span>
                <span className="text-xs text-[#8a8aa0] font-medium block mt-1.5">
                  {settings?.hero?.stat2Label || "Clients Served"}
                </span>
              </div>
              <div>
                <span className="font-['Outfit'] text-2xl sm:text-3xl font-bold text-[#e8a020] block leading-none">
                  {settings?.hero?.stat3Number || "2+ Years"}
                </span>
                <span className="text-xs text-[#8a8aa0] font-medium block mt-1.5">
                  {settings?.hero?.stat3Label || "Experience"}
                </span>
              </div>
            </div>

          </div>

          {/* Right Column — Multi-Domain Visual Showcase */}
          <div className="lg:col-span-5 relative mt-4 lg:mt-0">
            {/* Visual Mosaic Container */}
            <div className="grid grid-cols-12 gap-3 sm:gap-4 relative">
              
              {/* Primary Visual: Events & Festivals */}
              <div className="col-span-12 sm:col-span-8 rounded-3xl overflow-hidden border border-white/[0.03] relative group shadow-2xl h-[260px] sm:h-[320px]">
                <MediaRenderer
                  src={settings?.hero?.image1 || "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800&h=600&fit=crop&q=85"}
                  alt={settings?.hero?.card1Title || "Events & Festivals"}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  priority={true}
                  width={800}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07070c] via-transparent to-transparent opacity-90" />
                <div className="absolute top-4 left-4">
                  <span className="text-xs font-semibold text-[#07070c] bg-[#e8a020] px-3 py-1 rounded-full shadow-md">
                    {settings?.hero?.card1Tag || "Events & Festivals"}
                  </span>
                </div>
                <div className="absolute bottom-4 left-4 right-4 text-left">
                  <span className="text-sm font-semibold text-[#f0ede8] block leading-tight">
                    {settings?.hero?.card1Title || "State Festivals & Cultural Events"}
                  </span>
                  <span className="text-xs text-[#8a8aa0] block mt-0.5">
                    {settings?.hero?.card1Subtitle || "Braj Raj Utsav · Janmashtami · Deepotsav"}
                  </span>
                </div>
              </div>

              {/* Secondary Visual: Wedding Films */}
              <div className="col-span-6 sm:col-span-4 rounded-3xl overflow-hidden border border-white/[0.03] relative group shadow-xl h-[170px] sm:h-[320px]">
                <MediaRenderer
                  src={settings?.hero?.image2 || "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=500&h=600&fit=crop&crop=faces&q=85"}
                  alt={settings?.hero?.card2Title || "Wedding Films"}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  priority={true}
                  width={500}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07070c] via-transparent to-transparent opacity-85" />
                <div className="absolute top-3 left-3">
                  <span className="text-[11px] font-semibold text-[#e8a020] bg-[#07070c]/85 border border-white/10 px-2.5 py-0.5 rounded-full">
                    {settings?.hero?.card2Tag || "Wedding Films"}
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3 text-left">
                  <span className="text-xs font-semibold text-[#f0ede8] block leading-tight">
                    {settings?.hero?.card2Title || "Wedding Films"}
                  </span>
                </div>
              </div>

              {/* Tertiary Visual: Web & App Development */}
              <div className="col-span-6 sm:col-span-5 rounded-3xl overflow-hidden border border-white/[0.03] relative group shadow-xl h-[160px] sm:h-[190px]">
                <MediaRenderer
                  src={settings?.hero?.image3 || "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=500&h=400&fit=crop&q=85"}
                  alt={settings?.hero?.card3Title || "Web & App Development"}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07070c] via-[#07070c]/30 to-transparent opacity-90" />
                <div className="absolute top-3 left-3">
                  <span className="text-[11px] font-semibold text-[#e8a020] bg-[#07070c]/85 border border-white/10 px-2.5 py-0.5 rounded-full">
                    {settings?.hero?.card3Tag || "Web & App Development"}
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3 text-left">
                  <span className="text-xs font-semibold text-[#f0ede8] block leading-tight">
                    {settings?.hero?.card3Title || "Custom Web & Apps"}
                  </span>
                </div>
              </div>

              {/* Quaternary Visual: Digital Marketing */}
              <div className="col-span-12 sm:col-span-7 rounded-3xl overflow-hidden border border-white/[0.03] relative group shadow-xl h-[160px] sm:h-[190px]">
                <MediaRenderer
                  src={settings?.hero?.image4 || "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=700&h=400&fit=crop&q=85"}
                  alt={settings?.hero?.card4Title || "Digital Marketing"}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07070c] via-transparent to-transparent opacity-90" />
                <div className="absolute top-3 left-3">
                  <span className="text-[11px] font-semibold text-[#e8a020] bg-[#07070c]/85 border border-white/10 px-2.5 py-0.5 rounded-full">
                    {settings?.hero?.card4Tag || "Digital Marketing"}
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3 text-left">
                  <span className="text-xs font-semibold text-[#f0ede8] block leading-tight">
                    {settings?.hero?.card4Title || "Social Media & Digital Marketing"}
                  </span>
                </div>
              </div>

            </div>

            {/* Ambient Background Glow behind image grid */}
            <div className="absolute -top-10 -right-10 w-72 h-72 rounded-full bg-[#e8a020]/[0.08] blur-[80px] pointer-events-none" />
          </div>

        </div>
      </div>
    </section>
  );
}
