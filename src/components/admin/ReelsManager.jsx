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
  ArrowUp, 
  ArrowDown, 
  Save,
  Instagram
} from "lucide-react";

export default function ReelsManager() {
  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [reordering, setReordering] = useState(false);

  const [form, setForm] = useState({
    thumbnail: "",
    reelUrl: "",
    active: true,
  });

  const loadReels = async () => {
    try {
      const res = await fetch("/api/reels");
      const result = await res.json();
      if (res.ok && result.success) {
        setReels(result.data);
      } else {
        toast.error("Failed to load reels.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error loading reels.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReels();
  }, []);

  const openAddModal = () => {
    if (reels.length >= 3) {
      toast.error("Maximum limit of 3 reels reached.");
      return;
    }
    setEditingItem(null);
    setForm({
      thumbnail: "",
      reelUrl: "",
      active: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      thumbnail: item.thumbnail,
      reelUrl: item.reelUrl,
      active: item.active,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const data = await uploadMedia(file);
      setForm((prev) => ({ ...prev, thumbnail: data.url }));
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
    if (!form.thumbnail || !form.reelUrl) {
      toast.error("Thumbnail and Instagram Reel URL are required.");
      return;
    }

    // Client-side regex check for Instagram Reel URL
    const reelRegex = /^(https?:\/\/)?(www\.)?instagram\.com\/reel\/[A-Za-z0-9_-]+\/?(\?.*)?$/;
    if (!reelRegex.test(form.reelUrl)) {
      toast.error("Invalid URL. Must be an Instagram Reel URL (e.g. https://www.instagram.com/reel/xxxxxx/)");
      return;
    }

    setSaving(true);
    const method = editingItem ? "PUT" : "POST";
    const url = editingItem ? `/api/reels/${editingItem._id}` : "/api/reels";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success(editingItem ? "Reel updated." : "Reel created.");
        setModalOpen(false);
        loadReels();
      } else {
        toast.error(result.message || "Failed to save reel.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error saving reel.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this reel?")) return;

    try {
      const res = await fetch(`/api/reels/${id}`, { method: "DELETE" });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success("Reel deleted.");
        loadReels();
      } else {
        toast.error(result.message || "Failed to delete.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error deleting reel.");
    }
  };

  const toggleActive = async (item) => {
    try {
      const res = await fetch(`/api/reels/${item._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !item.active }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success(`Reel ${!item.active ? "enabled" : "disabled"}.`);
        loadReels();
      }
    } catch (err) {
      console.error(err);
      toast.error("Error toggling status.");
    }
  };

  const moveItem = (index, direction) => {
    const newReels = [...reels];
    const targetIndex = direction === "up" ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= newReels.length) return;

    const temp = newReels[index];
    newReels[index] = newReels[targetIndex];
    newReels[targetIndex] = temp;

    setReels(newReels);
  };

  const saveOrder = async () => {
    setReordering(true);
    const ids = reels.map((r) => r._id);
    try {
      const res = await fetch("/api/reels/reorder", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success("Reel order saved successfully.");
        loadReels();
      } else {
        toast.error(result.message || "Failed to save order.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error saving reel order.");
    } finally {
      setReordering(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#e8a020]"></div>
      </div>
    );
  }

  // Detect unsaved order changes by comparing with database state or by simple state
  // We can just allow manual save order using a button
  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-['Barlow_Condensed'] text-3xl font-black uppercase text-[#f0ede8]">
            Featured Reels
          </h1>
          <p className="text-sm text-[#8a8aa0] mt-1">
            Display up to 3 Instagram reels in vertical 9:16 format on the homepage.
          </p>
        </div>
        <div className="flex gap-3">
          {reels.length > 1 && (
            <button
              onClick={saveOrder}
              disabled={reordering}
              className="px-5 py-3 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[#f0ede8] text-sm font-bold rounded-xl flex items-center gap-2 cursor-pointer disabled:opacity-50 transition-colors"
            >
              {reordering ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#e8a020]" />
              ) : (
                <Save className="w-4 h-4 text-[#e8a020]" />
              )}
              Save Order
            </button>
          )}
          <button
            onClick={openAddModal}
            disabled={reels.length >= 3}
            className="px-5 py-3 bg-gradient-to-r from-[#e8a020] to-[#b37010] text-[#07070c] text-sm font-bold rounded-xl flex items-center gap-2 cursor-pointer disabled:opacity-50 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Reel ({reels.length}/3)
          </button>
        </div>
      </div>

      {/* Reels List */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reels.length === 0 ? (
          <div className="md:col-span-3 bg-[#0e0e18]/80 border border-white/[0.04] p-16 rounded-3xl text-center">
            <p className="text-xs text-[#8a8aa0]">No featured reels found. Add your first Instagram reel.</p>
          </div>
        ) : (
          reels.map((item, index) => (
            <div
              key={item._id}
              className="bg-[#0e0e18]/80 border border-white/[0.04] hover:border-[#e8a020]/25 rounded-3xl p-6 flex flex-col justify-between gap-4 transition-all"
            >
              <div className="space-y-4">
                <div className="aspect-[9/16] w-full rounded-2xl overflow-hidden border border-white/[0.08] relative group bg-[#07070c]">
                  {isVideoUrl(item.thumbnail) ? (
                    <video
                      src={item.thumbnail}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 pointer-events-none"
                    />
                  ) : (
                    <img
                      src={item.thumbnail}
                      alt="Reel Thumbnail"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-[#e8a020] flex items-center justify-center text-[#07070c] shadow-lg">
                      <Instagram className="w-6 h-6" />
                    </div>
                  </div>
                  <div className="absolute bottom-3 left-3 bg-black/60 px-3 py-1 rounded-full text-[10px] font-semibold text-[#f0ede8] max-w-[90%] truncate">
                    {item.reelUrl}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    <button
                      onClick={() => moveItem(index, "up")}
                      disabled={index === 0}
                      className="p-2 bg-white/[0.02] border border-white/[0.04] text-[#8a8aa0] hover:text-[#f0ede8] hover:bg-white/[0.05] rounded-lg disabled:opacity-30 cursor-pointer transition-colors"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => moveItem(index, "down")}
                      disabled={index === reels.length - 1}
                      className="p-2 bg-white/[0.02] border border-white/[0.04] text-[#8a8aa0] hover:text-[#f0ede8] hover:bg-white/[0.05] rounded-lg disabled:opacity-30 cursor-pointer transition-colors"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </div>

                  <span className={`px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-full ${
                    item.active
                      ? "bg-emerald-500/10 text-emerald-400"
                      : "bg-white/[0.04] text-[#8a8aa0]"
                  }`}>
                    {item.active ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>

              <div className="flex gap-3 border-t border-white/[0.04] pt-4 mt-2">
                <button
                  onClick={() => toggleActive(item)}
                  className={`flex-1 py-2 text-xs font-semibold rounded-xl border cursor-pointer transition-colors ${
                    item.active
                      ? "bg-white/[0.02] hover:bg-white/[0.05] border-white/[0.08] text-[#8a8aa0] hover:text-[#f0ede8]"
                      : "bg-[#e8a020]/10 hover:bg-[#e8a020]/20 border-[#e8a020]/25 text-[#e8a020]"
                  }`}
                >
                  {item.active ? "Disable" : "Enable"}
                </button>
                <button
                  onClick={() => openEditModal(item)}
                  className="p-2.5 bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.08] text-[#f0ede8] rounded-xl cursor-pointer transition-colors"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(item._id)}
                  className="p-2.5 bg-red-950/20 hover:bg-red-900/30 border border-red-500/10 text-red-400 rounded-xl cursor-pointer transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Editor Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#0e0e18] border border-white/[0.04] w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-5 border-b border-white/[0.04]">
              <h3 className="font-['Barlow_Condensed'] text-xl font-bold uppercase text-[#f0ede8]">
                {editingItem ? "Edit Reel" : "Add Featured Reel"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-[#8a8aa0] hover:text-[#f0ede8] cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Thumbnail field */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider block">
                  Thumbnail Image (9:16 Aspect Ratio)
                </label>
                <div className="flex gap-4 items-center">
                  <div className="w-20 h-28 bg-[#07070c] border border-white/[0.08] rounded-xl overflow-hidden shrink-0 flex items-center justify-center">
                    {form.thumbnail ? (
                      <img src={form.thumbnail} alt="Thumbnail preview" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-[10px] text-[#8a8aa0]">No Image</span>
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.08] rounded-xl text-xs font-bold text-[#f0ede8] cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      {uploadingImage ? "Uploading..." : "Upload Thumbnail"}
                      <input
                        type="file"
                        accept="image/png, image/jpeg, image/jpg, image/webp"
                        onChange={handleImageUpload}
                        className="hidden"
                        disabled={uploadingImage}
                      />
                    </label>
                    <p className="text-[10px] text-[#8a8aa0]">
                      Accepts PNG, JPG, JPEG, WEBP. Use a portrait (9:16) image.
                    </p>
                  </div>
                </div>
              </div>

              {/* Instagram URL */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider block">
                  Instagram Reel URL
                </label>
                <input
                  type="url"
                  placeholder="https://www.instagram.com/reel/xxxxxx/"
                  value={form.reelUrl}
                  onChange={(e) => setForm((prev) => ({ ...prev, reelUrl: e.target.value }))}
                  className="w-full bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/40 rounded-xl px-4 py-3 text-sm text-[#f0ede8] placeholder-[#8a8aa0]/50 outline-none transition-colors"
                  required
                />
              </div>

              {/* Active Toggle */}
              <div className="flex items-center gap-3 py-2">
                <input
                  type="checkbox"
                  id="active"
                  checked={form.active}
                  onChange={(e) => setForm((prev) => ({ ...prev, active: e.target.checked }))}
                  className="w-4 h-4 accent-[#e8a020] rounded border-white/[0.08] cursor-pointer"
                />
                <label htmlFor="active" className="text-xs font-bold text-[#f0ede8] uppercase tracking-wider cursor-pointer">
                  Show on Website (Active)
                </label>
              </div>

              {/* Footer */}
              <div className="flex gap-3 pt-4 border-t border-white/[0.04] mt-6">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-3 bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.08] text-xs font-bold text-[#f0ede8] rounded-xl cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-3 bg-gradient-to-r from-[#e8a020] to-[#b37010] hover:brightness-110 text-xs font-bold text-[#07070c] rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  {saving ? "Saving..." : "Save Reel"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
