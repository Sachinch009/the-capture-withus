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
  MapPin,
  Tag,
  Search,
  Eye,
  EyeOff
} from "lucide-react";

export default function ProjectsManager() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [form, setForm] = useState({
    title: "",
    client: "",
    subtitle: "Event Photography & Reel Production",
    category: "Cultural Festival",
    location: "Mathura, Uttar Pradesh",
    badge: "Cultural Festival",
    year: "2026",
    tagsInput: "",
    summary: "",
    buttonText: "Enquire About This Service",
    image: "",
    active: true,
  });

  const loadProjects = async () => {
    try {
      const res = await fetch("/api/projects?all=true");
      const result = await res.json();
      if (res.ok && result.success) {
        setProjects(result.data);
      } else {
        toast.error("Failed to fetch projects.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error loading projects.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setForm({
      title: "",
      client: "",
      subtitle: "Event Photography & Reel Production",
      category: "Cultural Festival",
      location: "Mathura, Uttar Pradesh",
      badge: "Cultural Festival",
      year: "2026",
      tagsInput: "Cultural Festival, Event Coverage",
      summary: "",
      buttonText: "Enquire About This Service",
      image: "",
      active: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      title: item.title,
      client: item.client || "",
      subtitle: item.subtitle || "",
      category: item.category || "Cultural Festival",
      location: item.location || "Mathura, Uttar Pradesh",
      badge: item.badge || "Cultural Festival",
      year: item.year || "2026",
      tagsInput: Array.isArray(item.tags) ? item.tags.join(", ") : "",
      summary: item.summary || "",
      buttonText: item.buttonText || "Enquire About This Service",
      image: item.image || "",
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
    if (!form.title.trim() || !form.summary.trim() || !form.image.trim()) {
      toast.error("Title, summary, and image are required.");
      return;
    }

    const tagsArray = form.tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    setSaving(true);
    try {
      const url = editingItem ? `/api/projects/${editingItem._id}` : "/api/projects";
      const method = editingItem ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title.trim(),
          client: form.client.trim(),
          subtitle: form.subtitle.trim(),
          category: form.category.trim(),
          location: form.location.trim(),
          badge: form.badge.trim(),
          year: form.year.trim(),
          tags: tagsArray,
          summary: form.summary.trim(),
          buttonText: form.buttonText.trim(),
          image: form.image.trim(),
          active: form.active,
        }),
      });

      const result = await res.json();
      if (res.ok && result.success) {
        toast.success(editingItem ? "Project updated successfully." : "Project created successfully.");
        setModalOpen(false);
        loadProjects();
      } else {
        toast.error(result.message || "Failed to save project.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error while saving project.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success("Project deleted successfully.");
        loadProjects();
      } else {
        toast.error(result.message || "Failed to delete project.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error deleting project.");
    }
  };

  const toggleActive = async (item) => {
    try {
      const res = await fetch(`/api/projects/${item._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !item.active }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success(`Project ${!item.active ? "activated" : "deactivated"}.`);
        loadProjects();
      } else {
        toast.error(result.message || "Failed to update status.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error toggling status.");
    }
  };

  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      search === "" ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.location.toLowerCase().includes(search.toLowerCase()) ||
      (p.tags && p.tags.some((t) => t.toLowerCase().includes(search.toLowerCase())));

    const matchesCategory =
      categoryFilter === "all" ||
      (categoryFilter === "cultural" && p.category.toLowerCase().includes("cultural")) ||
      (categoryFilter === "tourism" && (p.category.toLowerCase().includes("tourism") || p.category.toLowerCase().includes("public"))) ||
      (categoryFilter === "other" && !p.category.toLowerCase().includes("cultural") && !p.category.toLowerCase().includes("tourism"));

    return matchesSearch && matchesCategory;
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
            Major Events & Projects Manager
          </h1>
          <p className="text-sm text-[#8a8aa0] mt-1">
            Manage, publish, edit, or archive major events and projects shown in the portfolio.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#e8a020] to-[#b37010] text-[#07070c] font-bold text-xs uppercase tracking-wider hover:shadow-lg hover:shadow-[#e8a020]/20 transition-all cursor-pointer w-full sm:w-auto"
        >
          <Plus className="w-4 h-4" /> Add New Project
        </button>
      </div>

      {/* Filters and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-[#0e0e18] p-4 rounded-2xl border border-white/[0.04]">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#8a8aa0] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search projects by title, tag..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#07070c] border border-white/[0.06] rounded-xl text-xs text-[#f0ede8] outline-none focus:border-[#e8a020]/40"
          />
        </div>

        <div className="flex gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: "all", label: "All Projects" },
            { id: "cultural", label: "Cultural" },
            { id: "tourism", label: "Tourism & Public" },
            { id: "other", label: "Other" },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                categoryFilter === cat.id
                  ? "bg-[#e8a020] text-[#07070c]"
                  : "bg-white/[0.03] text-[#8a8aa0] hover:text-[#f0ede8]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Projects List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredProjects.length === 0 ? (
          <div className="col-span-full text-center py-12 bg-[#0e0e18] border border-white/[0.04] rounded-2xl">
            <p className="text-sm text-[#8a8aa0]">No projects found matching your criteria.</p>
          </div>
        ) : (
          filteredProjects.map((project) => (
            <div
              key={project._id}
              className={`rounded-2xl border bg-[#0e0e18] overflow-hidden flex flex-col justify-between transition-all group ${
                project.active ? "border-white/[0.04] hover:border-white/10" : "border-red-500/20 opacity-60"
              }`}
            >
              <div>
                <div className="h-44 w-full relative overflow-hidden bg-[#07070c]">
                  {isVideoUrl(project.image) ? (
                    <video
                      src={project.image}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 pointer-events-none"
                    />
                  ) : (
                    <img
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                  <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#07070c]/80 backdrop-blur-md text-[#e8a020] border border-white/10">
                      {project.badge || project.category}
                    </span>
                    {project.year && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/10 backdrop-blur-md text-[#f0ede8]">
                        {project.year}
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5 space-y-3">
                  {project.client && (
                    <div className="text-[11px] font-semibold text-[#e8a020] uppercase tracking-wider">
                      {project.client}
                    </div>
                  )}
                  <h3 className="font-['Outfit'] text-lg font-bold text-[#f0ede8] leading-tight">
                    {project.title}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs text-[#8a8aa0]">
                    <MapPin className="w-3.5 h-3.5 text-[#e8a020] shrink-0" />
                    <span>{project.location}</span>
                  </div>
                  <p className="text-xs text-[#8a8aa0] line-clamp-3 leading-relaxed">
                    {project.summary}
                  </p>
                  {project.tags && project.tags.length > 0 && (
                    <div className="flex gap-1.5 flex-wrap pt-1">
                      {project.tags.map((t, idx) => (
                        <span key={idx} className="text-[10px] bg-white/[0.04] text-[#8a8aa0] px-2 py-0.5 rounded-md">
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="p-4 border-t border-white/[0.04] flex items-center justify-between gap-2 bg-[#07070c]/50">
                <button
                  onClick={() => toggleActive(project)}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    project.active ? "text-emerald-400 bg-emerald-400/10" : "text-amber-400 bg-amber-400/10"
                  }`}
                >
                  {project.active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {project.active ? "Active" : "Hidden"}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEditModal(project)}
                    className="p-2 rounded-lg bg-white/[0.04] text-[#8a8aa0] hover:text-[#f0ede8] hover:bg-white/10 transition-colors cursor-pointer"
                    title="Edit Project"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(project._id, project.title)}
                    className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors cursor-pointer"
                    title="Delete Project"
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
                {editingItem ? "Edit Project / Event" : "Add New Event / Project"}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-[#8a8aa0] hover:text-[#f0ede8] hover:bg-white/[0.04] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Braj Raj Utsav 2026"
                    className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] rounded-xl text-sm text-[#f0ede8] outline-none focus:border-[#e8a020]/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">
                    Subtitle
                  </label>
                  <input
                    type="text"
                    value={form.subtitle}
                    onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                    placeholder="e.g. Event Photography & Videography"
                    className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] rounded-xl text-sm text-[#f0ede8] outline-none focus:border-[#e8a020]/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">
                    Client / Organization
                  </label>
                  <input
                    type="text"
                    value={form.client}
                    onChange={(e) => setForm({ ...form, client: e.target.value })}
                    placeholder="e.g. Uttar Pradesh Tourism, Brajteerth Vikas Parishad"
                    className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] rounded-xl text-sm text-[#f0ede8] outline-none focus:border-[#e8a020]/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] rounded-xl text-sm text-[#f0ede8] outline-none focus:border-[#e8a020]/50"
                  >
                    <option value="Cultural Festival">Cultural Festival</option>
                    <option value="Tourism & Public Events">Tourism & Public Events</option>
                    <option value="Wedding & Royal Celebration">Wedding & Royal Celebration</option>
                    <option value="Corporate Summit">Corporate Summit</option>
                    <option value="Other Projects">Other Projects</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">
                    Location
                  </label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="e.g. Mathura, Vrindavan"
                    className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] rounded-xl text-sm text-[#f0ede8] outline-none focus:border-[#e8a020]/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">
                    Year / Timeline
                  </label>
                  <input
                    type="text"
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    placeholder="e.g. 2026"
                    className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] rounded-xl text-sm text-[#f0ede8] outline-none focus:border-[#e8a020]/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">
                    Badge Label
                  </label>
                  <input
                    type="text"
                    value={form.badge}
                    onChange={(e) => setForm({ ...form, badge: e.target.value })}
                    placeholder="e.g. Cultural Festival"
                    className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] rounded-xl text-sm text-[#f0ede8] outline-none focus:border-[#e8a020]/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">
                    Tags (Comma Separated)
                  </label>
                  <input
                    type="text"
                    value={form.tagsInput}
                    onChange={(e) => setForm({ ...form, tagsInput: e.target.value })}
                    placeholder="e.g. Janmashtami, Event Coverage"
                    className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] rounded-xl text-sm text-[#f0ede8] outline-none focus:border-[#e8a020]/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">
                  Project Summary *
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  placeholder="Describe the coverage, scale, key highlights, or visual deliverables..."
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] rounded-xl text-sm text-[#f0ede8] outline-none focus:border-[#e8a020]/50 resize-none"
                />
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
                    placeholder="e.g. Enquire About This Service"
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

              {/* Image upload / URL */}
              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">
                  Project Cover Media (Image or Video) *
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
                  <span>{editingItem ? "Save Changes" : "Create Project"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
