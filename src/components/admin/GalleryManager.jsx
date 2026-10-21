import { useEffect, useState } from "react";
import { toast } from "sonner";
import { isVideoUrl, MediaRenderer, uploadMedia } from "../../utils/media";
import { 
  Plus, 
  Edit, 
  Trash2, 
  ArrowLeft, 
  ArrowRight, 
  Save, 
  Upload, 
  X, 
  Loader2, 
  Star, 
  Filter 
} from "lucide-react";

const CATEGORIES = [
  "Wedding",
  "Pre Wedding",
  "Birthday",
  "Celebrity",
  "Festival",
  "Digital Marketing",
];

export default function GalleryManager() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [reordering, setReordering] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [form, setForm] = useState({
    image: "",
    alt: "",
    caption: "",
    category: "Wedding",
    featured: false,
  });

  const loadGallery = async () => {
    try {
      let url = "/api/gallery";
      if (selectedCategory !== "All") {
        url += `?category=${encodeURIComponent(selectedCategory)}`;
      }
      const res = await fetch(url);
      const result = await res.json();
      if (res.ok && result.success) {
        setItems(result.data);
      } else {
        toast.error("Failed to load gallery items.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error loading gallery.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGallery();
  }, [selectedCategory]);

  const openAddModal = () => {
    setEditingItem(null);
    setForm({
      image: "",
      alt: "",
      caption: "",
      category: "Wedding",
      featured: false,
    });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      image: item.image,
      alt: item.alt || "",
      caption: item.caption || "",
      category: item.category,
      featured: item.featured,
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
    if (!form.image || !form.category) {
      toast.error("Image and category are required.");
      return;
    }

    setSaving(true);
    const method = editingItem ? "PUT" : "POST";
    const url = editingItem ? `/api/gallery/${editingItem._id}` : "/api/gallery";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success(editingItem ? "Gallery item updated." : "Gallery item created.");
        setModalOpen(false);
        loadGallery();
      } else {
        toast.error(result.message || "Failed to save item.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error saving gallery item.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this gallery image?")) return;

    try {
      const res = await fetch(`/api/gallery/${id}`, { method: "DELETE" });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success("Gallery item deleted.");
        loadGallery();
      } else {
        toast.error(result.message || "Failed to delete.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error deleting gallery item.");
    }
  };

  const toggleFeatured = async (item) => {
    try {
      const res = await fetch(`/api/gallery/${item._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ featured: !item.featured }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success(item.featured ? "Removed from featured." : "Marked as featured.");
        loadGallery();
      }
    } catch (err) {
      console.error(err);
      toast.error("Error toggling featured status.");
    }
  };

  const moveItem = (index, direction) => {
    const newItems = [...items];
    const targetIndex = direction === "left" ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= newItems.length) return;

    // Swap
    const temp = newItems[index];
    newItems[index] = newItems[targetIndex];
    newItems[targetIndex] = temp;

    setItems(newItems);
  };

  const saveOrder = async () => {
    setReordering(true);
    const ids = items.map((i) => i._id);
    try {
      const res = await fetch("/api/gallery/reorder", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success("Order saved successfully.");
        loadGallery();
      } else {
        toast.error(result.message || "Failed to save order.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error saving gallery order.");
    } finally {
      setReordering(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="font-['Barlow_Condensed'] text-3xl font-black uppercase text-[#f0ede8]">
            Gallery Management
          </h1>
          <p className="text-sm text-[#8a8aa0] mt-1">
            Upload images, customize captions, organize into categories, and select featured items.
          </p>
        </div>
        <div className="flex gap-3 shrink-0">
          <button
            onClick={saveOrder}
            disabled={reordering || selectedCategory !== "All"}
            title={selectedCategory !== "All" ? "Reordering only allowed when viewing all categories" : "Save current order"}
            className="px-5 py-3 bg-[#e8a020]/10 border border-[#e8a020]/20 hover:bg-[#e8a020]/15 text-[#e8a020] text-sm font-semibold rounded-xl flex items-center gap-2 cursor-pointer transition-colors disabled:opacity-40"
          >
            {reordering ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Order
          </button>
          <button
            onClick={openAddModal}
            className="px-5 py-3 bg-gradient-to-r from-[#e8a020] to-[#b37010] text-[#07070c] text-sm font-bold rounded-xl flex items-center gap-2 cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Image
          </button>
        </div>
      </div>

      {/* Categories Filter Ribbon */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
        <button
          onClick={() => setSelectedCategory("All")}
          className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
            selectedCategory === "All"
              ? "bg-[#e8a020] text-[#07070c] border-[#e8a020]"
              : "bg-white/[0.02] border-white/[0.04] text-[#8a8aa0] hover:text-[#f0ede8] hover:bg-white/[0.04]"
          }`}
        >
          All Categories
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
              selectedCategory === cat
                ? "bg-[#e8a020] text-[#07070c] border-[#e8a020]"
                : "bg-white/[0.02] border-white/[0.04] text-[#8a8aa0] hover:text-[#f0ede8] hover:bg-white/[0.04]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#e8a020]"></div>
        </div>
      ) : items.length === 0 ? (
        <div className="bg-[#0e0e18]/80 border border-white/[0.04] p-16 rounded-3xl text-center">
          <p className="text-xs text-[#8a8aa0]">No images found in this category.</p>
        </div>
      ) : (
        /* Gallery Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {items.map((item, index) => (
            <div
              key={item._id}
              className="bg-[#0e0e18]/80 border border-white/[0.04] rounded-2xl overflow-hidden group hover:border-[#e8a020]/25 transition-all flex flex-col justify-between"
            >
              {/* Image Preview Container */}
              <div className="relative aspect-[3/2] bg-[#07070c] overflow-hidden">
                {isVideoUrl(item.image) ? (
                  <video
                    src={item.image}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 pointer-events-none"
                  />
                ) : (
                  <img
                    src={item.image}
                    alt={item.alt}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                )}
                
                {/* Category Badge */}
                <span className="absolute top-3 left-3 text-[9px] font-bold uppercase tracking-wider px-2 py-1 bg-[#07070c]/80 backdrop-blur-sm border border-white/[0.08] text-[#e8a020] rounded-md">
                  {item.category}
                </span>

                {/* Featured Star toggle */}
                <button
                  onClick={() => toggleFeatured(item)}
                  title={item.featured ? "Remove from Featured" : "Mark as Featured"}
                  className={`absolute top-3 right-3 p-1.5 rounded-lg border backdrop-blur-sm transition-colors cursor-pointer ${
                    item.featured
                      ? "bg-[#e8a020]/20 border-[#e8a020]/30 text-[#e8a020]"
                      : "bg-[#07070c]/80 border-white/[0.08] text-[#8a8aa0] hover:text-[#f0ede8]"
                  }`}
                >
                  <Star className="w-3.5 h-3.5" fill={item.featured ? "#e8a020" : "none"} />
                </button>

                {/* Sorting handles overlay */}
                {selectedCategory === "All" && (
                  <div className="absolute inset-x-0 bottom-0 py-2 bg-gradient-to-t from-black/80 to-transparent flex justify-center gap-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button
                      onClick={() => moveItem(index, "left")}
                      disabled={index === 0}
                      className="p-1 text-white hover:text-[#e8a020] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <span className="text-[10px] text-[#8a8aa0] font-bold uppercase self-center select-none">
                      Order {index + 1}
                    </span>
                    <button
                      onClick={() => moveItem(index, "right")}
                      disabled={index === items.length - 1}
                      className="p-1 text-white hover:text-[#e8a020] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Contents & Actions */}
              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="font-semibold text-sm text-[#f0ede8] line-clamp-1">
                    {item.caption || "Untitled Caption"}
                  </h4>
                  <p className="text-[10px] text-[#8a8aa0] mt-1 line-clamp-1 italic">
                    Alt: "{item.alt || "None"}"
                  </p>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-white/[0.04]">
                  <span className="text-[9px] font-semibold text-[#8a8aa0]">ID: ...{item._id.slice(-6)}</span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditModal(item)}
                      className="p-1.5 hover:bg-white/[0.04] text-[#8a8aa0] hover:text-[#f0ede8] rounded-md transition-colors cursor-pointer"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(item._id)}
                      className="p-1.5 hover:bg-red-500/10 text-[#8a8aa0] hover:text-red-400 rounded-md transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Gallery Modal */}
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
              {editingItem ? "Edit Image Details" : "Upload Gallery Image"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat} className="bg-[#0e0e18]">
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Caption / Title</label>
                <input
                  type="text"
                  value={form.caption}
                  onChange={(e) => setForm({ ...form, caption: e.target.value })}
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                  placeholder="Cinematic Shot in Mathura..."
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Alt Text (For accessibility & SEO)</label>
                <input
                  type="text"
                  value={form.alt}
                  onChange={(e) => setForm({ ...form, alt: e.target.value })}
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                  placeholder="Couple pre-wedding shoot on sunrise..."
                />
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="form-featured"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="rounded border-white/[0.08] bg-[#07070c] text-[#e8a020] focus:ring-0 w-4 h-4 cursor-pointer"
                />
                <label htmlFor="form-featured" className="text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider select-none cursor-pointer">
                  Featured (Show on Home Page Collage)
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Media File (Photo or Video)</label>
                <div className="space-y-3">
                  <div className="flex gap-4 items-center">
                    <input
                      type="text"
                      required
                      value={form.image}
                      onChange={(e) => setForm({ ...form, image: e.target.value })}
                      className="flex-1 px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                      placeholder="Image or Video URL or upload"
                    />
                  <label className="px-4 py-3.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors">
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
                  {saving ? "Saving..." : "Save Image"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
