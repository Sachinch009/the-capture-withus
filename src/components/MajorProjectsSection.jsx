import { MediaRenderer } from "../utils/media";
import { useState } from "react";
import { MAJOR_PROJECTS } from "../data/constants";
import { MapPin, ArrowUpRight, Camera, Building2 } from "lucide-react";

export default function MajorProjectsSection({ setCurrentPage, projects }) {
  const [activeCategory, setActiveCategory] = useState("all");

  const filterTabs = [
    { id: "all", label: "All Projects" },
    { id: "cultural", label: "Cultural Festivals" },
    { id: "tourism", label: "Tourism & Public Events" },
    { id: "other", label: "Other Projects" }
  ];

  const activeProjectsList = Array.isArray(projects) && projects.length > 0 ? projects : MAJOR_PROJECTS;

  const filteredProjects = activeCategory === "all" 
    ? activeProjectsList 
    : activeProjectsList.filter(p => {
        const cat = ((p.category || "") + " " + (p.badge || "") + " " + (p.client || "")).toLowerCase();
        if (activeCategory === "cultural") return cat.includes("cultural");
        if (activeCategory === "tourism") return cat.includes("tourism") || cat.includes("public");
        if (activeCategory === "other") return !cat.includes("cultural") && !cat.includes("tourism") && !cat.includes("public");
        return true;
      });

  return (
    <section id="projects" className="py-8 sm:py-10 md:py-12 bg-[#07070a] border-t border-white/[0.03] scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-6 sm:mb-8 text-left">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-white/[0.08] bg-white/[0.02] text-[#e8a020] text-xs font-semibold tracking-wider mb-3">
              <span>EVENTS &amp; PROJECTS</span>
            </div>
            <h2 className="font-['Outfit'] text-3xl sm:text-4xl lg:text-5xl font-bold text-[#f0ede8] tracking-tight leading-[1.15]">
              Major Events &amp; Projects
            </h2>
            <p className="text-sm sm:text-base text-[#9a9ab0] mt-3 font-normal leading-relaxed">
              Commissioned event photography, reel production, and media coverage for cultural festivals and government tourism assignments across Uttar Pradesh.
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {filterTabs.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold tracking-normal transition-all cursor-pointer ${
                  activeCategory === cat.id
                    ? "bg-[#e8a020] text-[#07070c] shadow-lg shadow-[#e8a020]/20"
                    : "bg-white/[0.03] text-[#8a8aa0] hover:text-[#f0ede8] border border-white/[0.03]"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Major Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {filteredProjects.map((project, idx) => {
            const isFeatured = idx === 0 && activeCategory === "all";
            return (
              <div
                key={project._id || project.id || idx}
                className={`group rounded-3xl bg-[#0d0d16] border border-white/[0.03] hover:border-white/10 overflow-hidden flex flex-col justify-between transition-all duration-500 hover:shadow-2xl hover:shadow-[#e8a020]/10 hover:-translate-y-1 ${
                  isFeatured ? "md:col-span-2 lg:col-span-2" : ""
                }`}
              >
                {/* Media Container */}
                <div className={`relative overflow-hidden w-full ${isFeatured ? "h-[300px] sm:h-[360px]" : "h-[220px] sm:h-[260px]"}`}>
                  <MediaRenderer
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d16] via-[#0d0d16]/30 to-transparent opacity-90" />
                  
                  {/* Badge & Year */}
                  {(project.badge || project.year) && (
                    <div className="absolute top-4 left-4 flex items-center gap-2">
                      {project.badge && (
                        <span className="text-xs font-semibold bg-[#e8a020] text-[#07070c] px-3 py-1 rounded-full shadow-md">
                          {project.badge}
                        </span>
                      )}
                      {project.year && (
                        <span className="text-xs font-medium text-white bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10">
                          {project.year}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Location Pin */}
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-[#d0d0e0]">
                    <div className="flex items-center gap-1.5 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-[#e8a020]" />
                      <span>{project.location}</span>
                    </div>
                  </div>
                </div>

                {/* Content Body */}
                <div className="p-5 sm:p-6 flex flex-col justify-between flex-1 text-left">
                  <div>
                    {project.client && (
                      <div className="flex items-center gap-1.5 mb-2">
                        <Building2 className="w-3.5 h-3.5 text-[#e8a020] shrink-0" />
                        <span className="text-[11px] font-semibold text-[#e8a020] uppercase tracking-wider">
                          {project.client}
                        </span>
                      </div>
                    )}
                    <h3 className="font-['Outfit'] text-xl sm:text-2xl font-semibold text-[#f0ede8] group-hover:text-[#e8a020] transition-colors leading-snug">
                      {project.title}
                    </h3>
                    {project.subtitle && (
                      <p className="text-xs font-medium text-[#9a9ab0] tracking-wide mt-1">
                        {project.subtitle}
                      </p>
                    )}
                    <p className="text-xs sm:text-[13px] text-[#8a8aa0] leading-relaxed mt-2.5">
                      {project.summary}
                    </p>
                  </div>

                  {/* Tags & Action Button */}
                  <div className="pt-4 mt-4 border-t border-white/[0.03] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {(project.tags || []).slice(0, 4).map((tag, tIdx) => (
                        <span 
                          key={tIdx} 
                          className="text-[11px] font-medium text-[#8a8aa0] bg-white/[0.03] px-2.5 py-1 rounded-md border border-white/[0.03]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <button
                      onClick={() => setCurrentPage("callback")}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#e8a020] hover:text-white transition-colors cursor-pointer group-hover:translate-x-0.5"
                    >
                      {project.buttonText || "Discuss a Similar Project"} <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Factual Turnkey Scope Banner */}
        <div className="mt-6 sm:mt-8 p-3.5 sm:p-4 rounded-2xl bg-white/[0.015] border border-white/[0.03] flex flex-col sm:flex-row items-center justify-between gap-4 text-left">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#e8a020]/10 border border-[#e8a020]/20 flex items-center justify-center text-[#e8a020] shrink-0">
              <Camera className="w-4.5 h-4.5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#f0ede8]">Commissioned Event Coverage Across Uttar Pradesh</p>
              <p className="text-[11px] text-[#8a8aa0] mt-0.5">
                Photography, reel production, and digital media coverage for cultural festivals and tourism assignments.
              </p>
            </div>
          </div>
          <button
            onClick={() => setCurrentPage("callback")}
            className="px-5 py-2.5 rounded-full bg-white/[0.04] hover:bg-[#e8a020]/10 border border-white/[0.08] hover:border-[#e8a020]/30 text-xs font-semibold text-[#f0ede8] hover:text-[#e8a020] transition-all whitespace-nowrap cursor-pointer"
          >
            Plan an Event Coverage
          </button>
        </div>

      </div>
    </section>
  );
}
