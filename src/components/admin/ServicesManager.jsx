import { useEffect, useState } from "react";
import { toast } from "sonner";
import { isVideoUrl, MediaRenderer, uploadMedia } from "../../utils/media";
import { 
  Plus, 
  Edit, 
  Trash2, 
  ArrowUp, 
  ArrowDown, 
  Save, 
  Upload, 
  X, 
  Loader2, 
  Check, 
  AlertCircle 
} from "lucide-react";

export default function ServicesManager() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [reordering, setReordering] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    badge: "",
    image: "",
    active: true,
  });

  const loadServices = async () => {
    try {
      const res = await fetch("/api/services?all=true");
      const result = await res.json();
      if (res.ok && result.success) {
        setServices(result.data);
      } else {
        toast.error("Failed to fetch services.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error loading services.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setForm({ title: "", description: "", badge: "", image: "", active: true });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      title: item.title,
      description: item.description,
      badge: item.badge || "",
      image: item.image || "",
      active: item.active,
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
    if (!form.title || !form.description) {
      toast.error("Title and description are required.");
      return;
    }

    setSaving(true);
    const method = editingItem ? "PUT" : "POST";
    const url = editingItem ? `/api/services/${editingItem._id}` : "/api/services";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success(editingItem ? "Service updated successfully." : "Service created successfully.");
        setModalOpen(false);
        loadServices();
      } else {
        toast.error(result.message || "Failed to save service.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error saving service.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this service?")) return;

    try {
      const res = await fetch(`/api/services/${id}`, { method: "DELETE" });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success("Service deleted.");
        loadServices();
      } else {
        toast.error(result.message || "Failed to delete.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error deleting service.");
    }
  };

  const toggleActive = async (item) => {
    try {
      const res = await fetch(`/api/services/${item._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !item.active }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success(`Service ${!item.active ? "enabled" : "disabled"}.`);
        loadServices();
      }
    } catch (err) {
      console.error(err);
      toast.error("Error toggling status.");
    }
  };

  // Move items in local state and hit API to save order
  const moveItem = (index, direction) => {
    const newServices = [...services];
    const targetIndex = direction === "up" ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= newServices.length) return;

    // Swap
    const temp = newServices[index];
    newServices[index] = newServices[targetIndex];
    newServices[targetIndex] = temp;

    setServices(newServices);
  };

  const saveOrder = async () => {
    setReordering(true);
    const ids = services.map((s) => s._id);
    try {
      const res = await fetch("/api/services/reorder", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success("Order saved successfully.");
        loadServices();
      } else {
        toast.error(result.message || "Failed to save order.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error saving service order.");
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

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-['Barlow_Condensed'] text-3xl font-black uppercase text-[#f0ede8]">
            Services Directory
          </h1>
          <p className="text-sm text-[#8a8aa0] mt-1">
            Create, update, and sort services offered by the studio.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={saveOrder}
            disabled={reordering}
            className="px-5 py-3 bg-[#e8a020]/10 border border-[#e8a020]/20 hover:bg-[#e8a020]/15 text-[#e8a020] text-sm font-semibold rounded-xl flex items-center gap-2 cursor-pointer transition-colors disabled:opacity-50"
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
            Add Service
          </button>
        </div>
      </div>

      {/* Services Table */}
      <div className="bg-[#0e0e18]/80 border border-white/[0.04] rounded-3xl overflow-hidden">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-white/[0.04] text-[#8a8aa0] text-xs uppercase tracking-wider">
              <th className="p-6 font-semibold w-16">Sort</th>
              <th className="p-6 font-semibold">Image</th>
              <th className="p-6 font-semibold">Title</th>
              <th className="p-6 font-semibold">Badge</th>
              <th className="p-6 font-semibold">Status</th>
              <th className="p-6 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04] text-[#f0ede8]">
            {services.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-12 text-center text-xs text-[#8a8aa0]">
                  No services listed yet. Add your first service.
                </td>
              </tr>
            ) : (
              services.map((item, index) => (
                <tr key={item._id} className="hover:bg-white/[0.01] transition-colors">
                  <td className="p-6">
                    <div className="flex flex-col gap-1 w-fit">
                      <button
                        onClick={() => moveItem(index, "up")}
                        disabled={index === 0}
                        className="p-1 hover:text-[#e8a020] disabled:opacity-30 disabled:hover:text-inherit cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => moveItem(index, "down")}
                        disabled={index === services.length - 1}
                        className="p-1 hover:text-[#e8a020] disabled:opacity-30 disabled:hover:text-inherit cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="p-6">
                    {item.image ? (
                      <div className="w-16 h-10 rounded-lg overflow-hidden border border-white/[0.08]">
                        <MediaRenderer
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-16 h-10 bg-[#07070c] rounded-lg border border-white/[0.08] flex items-center justify-center text-[9px] text-[#8a8aa0]">
                        No Image
                      </div>
                    )}
                  </td>
                  <td className="p-6">
                    <div className="font-semibold">{item.title}</div>
                    <div className="text-xs text-[#8a8aa0] truncate max-w-sm">{item.description}</div>
                  </td>
                  <td className="p-6">
                    {item.badge ? (
                      <span className="text-[10px] font-semibold text-[#e8a020] bg-[#e8a020]/10 border border-[#e8a020]/20 px-2.5 py-1 rounded-full">
                        {item.badge}
                      </span>
                    ) : (
                      <span className="text-xs text-[#8a8aa0]">—</span>
                    )}
                  </td>
                  <td className="p-6">
                    <button
                      onClick={() => toggleActive(item)}
                      className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border cursor-pointer transition-colors ${
                        item.active
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20"
                          : "bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20"
                      }`}
                    >
                      {item.active ? (
                        <>
                          <Check className="w-3 h-3" /> Enabled
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-3 h-3" /> Disabled
                        </>
                      )}
                    </button>
                  </td>
                  <td className="p-6 text-right">
                    <div className="flex gap-3 justify-end">
                      <button
                        onClick={() => openEditModal(item)}
                        className="p-2 hover:bg-white/[0.04] text-[#8a8aa0] hover:text-[#f0ede8] rounded-lg transition-colors cursor-pointer"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item._id)}
                        className="p-2 hover:bg-red-500/10 text-[#8a8aa0] hover:text-red-400 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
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
              {editingItem ? "Edit Service" : "Add Service"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Service Title</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                  placeholder="e.g., Wedding Photography"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Description</label>
                <textarea
                  required
                  rows="3"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none resize-none"
                  placeholder="Service summary detail..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Badge / Tag (Optional)</label>
                  <input
                    type="text"
                    value={form.badge}
                    onChange={(e) => setForm({ ...form, badge: e.target.value })}
                    className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                    placeholder="e.g., Creative"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Status</label>
                  <select
                    value={form.active ? "true" : "false"}
                    onChange={(e) => setForm({ ...form, active: e.target.value === "true" })}
                    className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                  >
                    <option value="true" className="bg-[#0e0e18]">Enabled</option>
                    <option value="false" className="bg-[#0e0e18]">Disabled</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Service Cover Media (Image or Video)</label>
                <div className="flex gap-4 items-center">
                  <input
                    type="text"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    className="flex-1 px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                    placeholder="Image URL or upload"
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
                  <div className="w-full h-36 rounded-xl overflow-hidden border border-white/[0.06] bg-[#07070c] relative mt-2">
                    <MediaRenderer src={form.image} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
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
                  {saving ? "Saving..." : "Save Service"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
