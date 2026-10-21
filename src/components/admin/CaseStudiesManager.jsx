import { useEffect, useState } from "react";
import { toast } from "sonner";
import { isVideoUrl, MediaRenderer, uploadMedia } from "../../utils/media";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Save, 
  Upload, 
  X, 
  Loader2, 
  Check, 
  Calendar,
  Building,
  Tag,
  Search,
  Eye,
  EyeOff,
  TrendingUp,
  FileText
} from "lucide-react";

export default function CaseStudiesManager() {
  const [caseStudies, setCaseStudies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [search, setSearch] = useState("");

  const [form, setForm] = useState({
    title: "",
    client: "",
    timeline: "",
    brief: "",
    execution: "",
    metricsInput: "",
    tagsInput: "",
    image: "",
    scopeLabel: "The Work",
    contributionLabel: "Our Contribution",
    highlightLabel: "Key Highlight",
    buttonText: "Discuss a Similar Project",
    active: true,
  });

  const loadCaseStudies = async () => {
    try {
      const res = await fetch("/api/case-studies?all=true");
      const result = await res.json();
      if (res.ok && result.success) {
        setCaseStudies(result.data);
      } else {
        toast.error("Failed to fetch case studies.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error loading case studies.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCaseStudies();
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setForm({
      title: "",
      client: "",
      timeline: "",
      brief: "",
      execution: "",
      metricsInput: "500K+ Live Views, 48-hr Turnaround, 3 Aftermovies",
      tagsInput: "Multi-Cam, Drone, Live Broadcast",
      image: "",
      scopeLabel: "The Work",
      contributionLabel: "Our Contribution",
      highlightLabel: "Key Highlight",
      buttonText: "Discuss a Similar Project",
      active: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      title: item.title,
      client: item.client || "",
      timeline: item.timeline || "",
      brief: item.brief || "",
      execution: item.execution || "",
      metricsInput: Array.isArray(item.metrics) ? item.metrics.join(", ") : "",
      tagsInput: Array.isArray(item.tags) ? item.tags.join(", ") : "",
      image: item.image || "",
      scopeLabel: item.scopeLabel || "The Work",
      contributionLabel: item.contributionLabel || "Our Contribution",
      highlightLabel: item.highlightLabel || "Key Highlight",
      buttonText: item.buttonText || "Discuss a Similar Project",
      active: item.active !== undefined ? item.active : true,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const data = await uploadMedia(file);
      setForm((prev) => ({ ...prev, image: data.url }));
      toast.success(`${data.isVideo ? "Video" : "Image"} uploaded successfully.`);
    } catch (err) {
      console.error("Upload error:", err);
      toast.error(err.message || "Upload failed.");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.brief.trim() || !form.execution.trim() || !form.image.trim()) {
      toast.error("Title, brief, execution details, and image are required.");
      return;
    }

    const metricsArray = form.metricsInput
      .split(",")
      .map((m) => m.trim())
      .filter(Boolean);

    const tagsArray = form.tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    setSaving(true);
    try {
      const url = editingItem ? `/api/case-studies/${editingItem._id}` : "/api/case-studies";
      const method = editingItem ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title.trim(),
          client: form.client.trim(),
          timeline: form.timeline.trim(),
          brief: form.brief.trim(),
          execution: form.execution.trim(),
          metrics: metricsArray,
          tags: tagsArray,
          image: form.image.trim(),
          scopeLabel: form.scopeLabel.trim() || "The Work",
          contributionLabel: form.contributionLabel.trim() || "Our Contribution",
          highlightLabel: form.highlightLabel.trim() || "Key Highlight",
          buttonText: form.buttonText.trim() || "Discuss a Similar Project",
          active: form.active,
        }),
      });

      const result = await res.json();
      if (res.ok && result.success) {
        toast.success(editingItem ? "Case study updated successfully." : "Case study created successfully.");
        setModalOpen(false);
        loadCaseStudies();
      } else {
        toast.error(result.message || "Failed to save case study.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error while saving case study.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      const res = await fetch(`/api/case-studies/${id}`, { method: "DELETE" });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success("Case study deleted successfully.");
        loadCaseStudies();
      } else {
        toast.error(result.message || "Failed to delete case study.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error deleting case study.");
    }
  };

  const toggleActive = async (item) => {
    try {
      const res = await fetch(`/api/case-studies/${item._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !item.active }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success(`Case study ${!item.active ? "activated" : "deactivated"}.`);
        loadCaseStudies();
      } else {
        toast.error(result.message || "Failed to update status.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error toggling status.");
    }
  };

  const filtered = caseStudies.filter((cs) => {
    return (
      search === "" ||
      cs.title.toLowerCase().includes(search.toLowerCase()) ||
      (cs.client && cs.client.toLowerCase().includes(search.toLowerCase())) ||
      (cs.tags && cs.tags.some((t) => t.toLowerCase().includes(search.toLowerCase())))
    );
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#e8a020]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in text-left">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="font-['Barlow_Condensed'] text-3xl font-black uppercase text-[#f0ede8]">
            Selected Projects & Case Studies
          </h1>
          <p className="text-sm text-[#8a8aa0] mt-1">
            Manage deep-dive case studies, client briefs, executions, impact metrics, and photo galleries.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#e8a020] to-[#b37010] text-[#07070c] font-bold text-xs uppercase tracking-wider hover:shadow-lg hover:shadow-[#e8a020]/20 transition-all cursor-pointer w-full sm:w-auto"
        >
          <Plus className="w-4 h-4" /> Add Case Study
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-[#0e0e18] p-4 rounded-2xl border border-white/[0.04]">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#8a8aa0] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search case studies by title, client..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#07070c] border border-white/[0.06] rounded-xl text-xs text-[#f0ede8] outline-none focus:border-[#e8a020]/40"
          />
        </div>
        <div className="text-xs text-[#8a8aa0]">
          Total Case Studies: <span className="text-[#e8a020] font-bold">{caseStudies.length}</span>
        </div>
      </div>

      {/* Case Studies Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filtered.length === 0 ? (
          <div className="col-span-full text-center py-12 bg-[#0e0e18] border border-white/[0.04] rounded-2xl">
            <p className="text-sm text-[#8a8aa0]">No case studies found matching your criteria.</p>
          </div>
        ) : (
          filtered.map((cs) => (
            <div
              key={cs._id}
              className={`rounded-3xl border bg-[#0e0e18] overflow-hidden flex flex-col justify-between transition-all group ${
                cs.active ? "border-white/[0.04] hover:border-white/10" : "border-red-500/20 opacity-60"
              }`}
            >
              <div>
                <div className="h-52 w-full relative overflow-hidden bg-[#07070c]">
                  {isVideoUrl(cs.image) ? (
                    <video
                      src={cs.image}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 pointer-events-none"
                    />
                  ) : (
                    <img
                      src={cs.image}
                      alt={cs.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                  <div className="absolute top-4 left-4 flex gap-2 flex-wrap">
                    {cs.client && (
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#07070c]/80 backdrop-blur-md text-[#e8a020] border border-white/10 flex items-center gap-1.5">
                        <Building className="w-3 h-3 text-[#e8a020]" />
                        {cs.client}
                      </span>
                    )}
                    {cs.timeline && (
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-white/10 backdrop-blur-md text-[#f0ede8]">
                        {cs.timeline}
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <h3 className="font-['Outfit'] text-xl font-bold text-[#f0ede8] leading-tight">
                    {cs.title}
                  </h3>

                  {/* Metrics preview */}
                  {cs.metrics && cs.metrics.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 bg-[#07070c] p-3 rounded-xl border border-white/[0.04]">
                      {cs.metrics.map((metric, idx) => (
                        <div key={idx} className="text-center">
                          <p className="text-[11px] font-bold text-[#e8a020] truncate">{metric}</p>
                          <p className="text-[9px] uppercase tracking-wider text-[#8a8aa0]">Metric {idx + 1}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="font-bold text-[#e8a020] uppercase text-[10px] tracking-wider block mb-1">
                        Client Brief:
                      </span>
                      <p className="text-[#8a8aa0] line-clamp-2 leading-relaxed">{cs.brief}</p>
                    </div>

                    <div>
                      <span className="font-bold text-[#e8a020] uppercase text-[10px] tracking-wider block mb-1">
                        Execution:
                      </span>
                      <p className="text-[#8a8aa0] line-clamp-2 leading-relaxed">{cs.execution}</p>
                    </div>
                  </div>

                  {cs.tags && cs.tags.length > 0 && (
                    <div className="flex gap-1.5 flex-wrap pt-2 border-t border-white/[0.04]">
                      {cs.tags.map((t, idx) => (
                        <span key={idx} className="text-[10px] bg-white/[0.04] text-[#8a8aa0] px-2.5 py-0.5 rounded-md">
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="p-4 border-t border-white/[0.04] flex items-center justify-between gap-2 bg-[#07070c]/50">
                <button
                  onClick={() => toggleActive(cs)}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    cs.active ? "text-emerald-400 bg-emerald-400/10" : "text-amber-400 bg-amber-400/10"
                  }`}
                >
                  {cs.active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {cs.active ? "Active" : "Hidden"}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEditModal(cs)}
                    className="p-2 rounded-lg bg-white/[0.04] text-[#8a8aa0] hover:text-[#f0ede8] hover:bg-white/10 transition-colors cursor-pointer"
                    title="Edit Case Study"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(cs._id, cs.title)}
                    className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors cursor-pointer"
                    title="Delete Case Study"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
          <div className="bg-[#0e0e18] border border-white/[0.08] rounded-3xl w-full max-w-2xl p-6 sm:p-8 space-y-6 my-8">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
              <h2 className="font-['Outfit'] text-xl font-bold text-[#f0ede8]">
                {editingItem ? "Edit Case Study" : "Add New Case Study"}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-[#8a8aa0] hover:text-[#f0ede8] hover:bg-white/[0.04] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">
                  Case Study Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Braj Mahotsav & Rangotsav"
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] rounded-xl text-sm text-[#f0ede8] outline-none focus:border-[#e8a020]/50"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">
                    Client Name
                  </label>
                  <input
                    type="text"
                    value={form.client}
                    onChange={(e) => setForm({ ...form, client: e.target.value })}
                    placeholder="e.g. District Administration & Tourism Board"
                    className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] rounded-xl text-sm text-[#f0ede8] outline-none focus:border-[#e8a020]/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">
                    Timeline
                  </label>
                  <input
                    type="text"
                    value={form.timeline}
                    onChange={(e) => setForm({ ...form, timeline: e.target.value })}
                    placeholder="e.g. March 2026 · 5-Day Mega Festival"
                    className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] rounded-xl text-sm text-[#f0ede8] outline-none focus:border-[#e8a020]/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">
                  Client Brief *
                </label>
                <textarea
                  required
                  rows={2}
                  value={form.brief}
                  onChange={(e) => setForm({ ...form, brief: e.target.value })}
                  placeholder="The challenge or objective given by the client..."
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] rounded-xl text-sm text-[#f0ede8] outline-none focus:border-[#e8a020]/50 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">
                  Execution Details *
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.execution}
                  onChange={(e) => setForm({ ...form, execution: e.target.value })}
                  placeholder="How our team planned, deployed equipment, and executed the shoot..."
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] rounded-xl text-sm text-[#f0ede8] outline-none focus:border-[#e8a020]/50 resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">
                    Impact Metrics (Comma-separated)
                  </label>
                  <input
                    type="text"
                    value={form.metricsInput}
                    onChange={(e) => setForm({ ...form, metricsInput: e.target.value })}
                    placeholder="e.g. 500K+ Views, 48-hr Turnaround, 3 Aftermovies"
                    className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] rounded-xl text-sm text-[#f0ede8] outline-none focus:border-[#e8a020]/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">
                    Tags (Comma-separated)
                  </label>
                  <input
                    type="text"
                    value={form.tagsInput}
                    onChange={(e) => setForm({ ...form, tagsInput: e.target.value })}
                    placeholder="e.g. Multi-Cam, Drone, Live Broadcast"
                    className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] rounded-xl text-sm text-[#f0ede8] outline-none focus:border-[#e8a020]/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">
                    Button Text
                  </label>
                  <input
                    type="text"
                    value={form.buttonText}
                    onChange={(e) => setForm({ ...form, buttonText: e.target.value })}
                    placeholder="e.g. Discuss a Similar Project"
                    className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] rounded-xl text-sm text-[#f0ede8] outline-none focus:border-[#e8a020]/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">
                    Status
                  </label>
                  <label className="flex items-center gap-3 p-3 bg-[#07070c] border border-white/[0.08] rounded-xl cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.active}
                      onChange={(e) => setForm({ ...form, active: e.target.checked })}
                      className="w-4 h-4 accent-[#e8a020] cursor-pointer"
                    />
                    <span className="text-xs text-[#f0ede8] font-medium">Visible on Public Website</span>
                  </label>
                </div>
              </div>

              {/* Cover Image */}
              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">
                  Case Study Media (Image or Video) *
                </label>
                <div className="space-y-3">
                  <div className="flex gap-3">
                    <input
                      type="text"
                      required
                      value={form.image}
                      onChange={(e) => setForm({ ...form, image: e.target.value })}
                      placeholder="Paste image/video URL (https://...) or upload below"
                      className="flex-1 px-4 py-3 bg-[#07070c] border border-white/[0.08] rounded-xl text-sm text-[#f0ede8] outline-none focus:border-[#e8a020]/50"
                    />
                    <label className="px-4 py-3 bg-white/[0.05] hover:bg-white/10 text-xs font-bold text-[#f0ede8] rounded-xl flex items-center gap-2 cursor-pointer transition-colors border border-white/[0.06]">
                      {uploadingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                      <span>Upload Media</span>
                      <input type="file" accept="image/*,video/*" onChange={handleImageUpload} className="hidden" disabled={uploadingImage} />
                    </label>
                  </div>
                  {form.image && (
                    <div className="w-full h-36 rounded-xl overflow-hidden border border-white/[0.06] bg-[#07070c] relative">
                      {isVideoUrl(form.image) ? (
                        <video
                          src={form.image}
                          autoPlay
                          loop
                          muted
                          playsInline
                          controls
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <img src={form.image} alt="Preview" className="w-full h-full object-cover" />
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-[#8a8aa0] hover:text-[#f0ede8] hover:bg-white/[0.04] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingImage}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#e8a020] to-[#b37010] text-[#07070c] font-bold text-xs uppercase tracking-wider hover:shadow-lg transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>{editingItem ? "Save Changes" : "Create Case Study"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
