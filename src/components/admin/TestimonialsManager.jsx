import { useEffect, useState } from "react";
import { toast } from "sonner";
import { isVideoUrl, MediaRenderer, uploadMedia } from "../../utils/media";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Upload, 
  X, 
  Loader2, 
  Check, 
  AlertCircle, 
  Star 
} from "lucide-react";

export default function TestimonialsManager() {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [form, setForm] = useState({
    name: "",
    type: "",
    rating: 5,
    review: "",
    image: "",
    active: true,
    displayOrder: 0,
  });

  const loadTestimonials = async () => {
    try {
      const res = await fetch("/api/testimonials?all=true");
      const result = await res.json();
      if (res.ok && result.success) {
        setTestimonials(result.data);
      } else {
        toast.error("Failed to load testimonials.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error loading testimonials.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTestimonials();
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setForm({
      name: "",
      type: "",
      rating: 5,
      review: "",
      image: "",
      active: true,
      displayOrder: testimonials.length,
    });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      type: item.type,
      rating: item.rating,
      review: item.review,
      image: item.image || "",
      active: item.active,
      displayOrder: item.displayOrder,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const localPreview = URL.createObjectURL(file);
      setForm((prev) => ({ ...prev, image: localPreview }));
    } catch {}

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
    if (!form.name || !form.type || !form.review) {
      toast.error("Name, project type, and review are required.");
      return;
    }

    setSaving(true);
    const method = editingItem ? "PUT" : "POST";
    const url = editingItem ? `/api/testimonials/${editingItem._id}` : "/api/testimonials";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success(editingItem ? "Testimonial updated." : "Testimonial created.");
        setModalOpen(false);
        loadTestimonials();
      } else {
        toast.error(result.message || "Failed to save testimonial.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error saving testimonial.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this testimonial?")) return;

    try {
      const res = await fetch(`/api/testimonials/${id}`, { method: "DELETE" });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success("Testimonial deleted.");
        loadTestimonials();
      } else {
        toast.error(result.message || "Failed to delete.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error deleting testimonial.");
    }
  };

  const toggleActive = async (item) => {
    try {
      const res = await fetch(`/api/testimonials/${item._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !item.active }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success(`Testimonial ${!item.active ? "enabled" : "disabled"}.`);
        loadTestimonials();
      }
    } catch (err) {
      console.error(err);
      toast.error("Error toggling status.");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#e8a020]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-['Barlow_Condensed'] text-3xl font-black uppercase text-[#f0ede8]">
            Testimonial Reviews
          </h1>
          <p className="text-sm text-[#8a8aa0] mt-1">
            Display positive review quotes from clients on the home page.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="px-5 py-3 bg-gradient-to-r from-[#e8a020] to-[#b37010] text-[#07070c] text-sm font-bold rounded-xl flex items-center gap-2 cursor-pointer transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Testimonial
        </button>
      </div>

      {/* Testimonials List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {testimonials.length === 0 ? (
          <div className="md:col-span-2 bg-[#0e0e18]/80 border border-white/[0.04] p-16 rounded-3xl text-center">
            <p className="text-xs text-[#8a8aa0]">No testimonials found. Add the first client review.</p>
          </div>
        ) : (
          testimonials.map((item) => (
            <div
              key={item._id}
              className="bg-[#0e0e18]/80 border border-white/[0.04] hover:border-[#e8a020]/25 rounded-3xl p-6 flex flex-col justify-between gap-4 transition-all"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start gap-4">
                  <div className="flex gap-3 items-center">
                    {item.image ? (
                      <div className="w-10 h-10 rounded-full overflow-hidden border border-white/[0.08] shrink-0">
                        <MediaRenderer
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-10 h-10 bg-[#07070c] rounded-full border border-white/[0.08] flex items-center justify-center text-[10px] text-[#8a8aa0] font-bold shrink-0">
                        {item.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <h4 className="font-semibold text-sm text-[#f0ede8]">{item.name}</h4>
                      <p className="text-[10px] text-[#e8a020] uppercase font-bold tracking-wider mt-0.5">{item.type}</p>
                    </div>
                  </div>

                  <div className="flex gap-0.5 text-[#e8a020]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-3.5 h-3.5"
                        fill={i < item.rating ? "#e8a020" : "none"}
                        stroke={i < item.rating ? "none" : "#e8a020"}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-[#8a8aa0] leading-relaxed italic">
                  "{item.review}"
                </p>
              </div>

              <div className="flex justify-between items-center pt-4 border-t border-white/[0.04]">
                <div className="flex items-center gap-4">
                  <span className="text-[10px] text-[#8a8aa0] font-semibold">Order: {item.displayOrder}</span>
                  <button
                    onClick={() => toggleActive(item)}
                    className={`inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border cursor-pointer transition-colors ${
                      item.active
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                        : "bg-red-500/10 text-red-400 border-red-500/20"
                    }`}
                  >
                    {item.active ? "Active" : "Disabled"}
                  </button>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => openEditModal(item)}
                    className="p-1.5 hover:bg-white/[0.04] text-[#8a8aa0] hover:text-[#f0ede8] rounded-md transition-colors cursor-pointer"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="p-1.5 hover:bg-red-500/10 text-[#8a8aa0] hover:text-red-400 rounded-md transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Testimonial Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-[#07070c]/80 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-6">
          <div className="bg-[#0e0e18] border border-white/[0.04] rounded-3xl w-full max-w-lg p-5 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-6 right-6 text-[#8a8aa0] hover:text-[#f0ede8] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="font-['Barlow_Condensed'] text-2xl font-black uppercase text-[#e8a020] mb-6">
              {editingItem ? "Edit Testimonial" : "Add Testimonial"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Client Name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                    placeholder="e.g., Jane Doe"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Client Category</label>
                  <input
                    type="text"
                    required
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                    placeholder="e.g., Wedding Client"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Rating Stars</label>
                  <select
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                    className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                  >
                    {[5, 4, 3, 2, 1].map((r) => (
                      <option key={r} value={r} className="bg-[#0e0e18]">
                        {r} Star{r > 1 ? "s" : ""}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Display Order</label>
                  <input
                    type="number"
                    value={form.displayOrder}
                    onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })}
                    className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Review quote</label>
                <textarea
                  required
                  rows="3"
                  value={form.review}
                  onChange={(e) => setForm({ ...form, review: e.target.value })}
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none resize-none"
                  placeholder="Insert quote review text here..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Client Media (Photo or Video Feedback)</label>
                  <div className="flex gap-4 items-center">
                    <input
                      type="text"
                      value={form.image}
                      onChange={(e) => setForm({ ...form, image: e.target.value })}
                      className="flex-1 px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                      placeholder="Image URL or upload"
                    />
                    <label className="px-4 py-3.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap">
                      {uploadingImage ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      Upload
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*,video/*"
                        onChange={handleImageUpload}
                      />
                    </label>
                  </div>
                  {form.image && (
                    <div className="mt-2 flex items-center gap-3 p-2 bg-[#07070c] border border-white/[0.06] rounded-xl">
                      <div className="w-12 h-12 rounded-xl overflow-hidden border border-white/[0.08] shrink-0">
                        <MediaRenderer src={form.image} alt="Preview" className="w-full h-full object-cover" />
                      </div>
                      <span className="text-xs text-[#8a8aa0]">Media preview</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="form-active"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="rounded border-white/[0.08] bg-[#07070c] text-[#e8a020] focus:ring-0 w-4 h-4 cursor-pointer"
                />
                <label htmlFor="form-active" className="text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider select-none cursor-pointer">
                  Display reviews publicly
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/[0.04]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-3 bg-white/[0.04] hover:bg-white/[0.08] text-sm font-semibold rounded-xl cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-3 bg-gradient-to-r from-[#e8a020] to-[#b37010] text-[#07070c] text-sm font-bold rounded-xl cursor-pointer transition-colors disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Testimonial"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
