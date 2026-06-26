import { useEffect, useState } from "react";
import { toast } from "sonner";
import { 
  Plus, 
  Edit, 
  Trash2, 
  ArrowUp, 
  ArrowDown, 
  Save, 
  X, 
  Loader2, 
  Check, 
  AlertCircle 
} from "lucide-react";

export default function FAQsManager() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [reordering, setReordering] = useState(false);

  const [form, setForm] = useState({
    question: "",
    answer: "",
    active: true,
  });

  const loadFaqs = async () => {
    try {
      const res = await fetch("/api/faqs?all=true");
      const result = await res.json();
      if (res.ok && result.success) {
        setFaqs(result.data);
      } else {
        toast.error("Failed to load FAQs.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error loading FAQs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFaqs();
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setForm({ question: "", answer: "", active: true });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      question: item.question,
      answer: item.answer,
      active: item.active,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.question || !form.answer) {
      toast.error("Question and answer are required.");
      return;
    }

    setSaving(true);
    const method = editingItem ? "PUT" : "POST";
    const url = editingItem ? `/api/faqs/${editingItem._id}` : "/api/faqs";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success(editingItem ? "FAQ updated successfully." : "FAQ created successfully.");
        setModalOpen(false);
        loadFaqs();
      } else {
        toast.error(result.message || "Failed to save FAQ.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error saving FAQ.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this FAQ?")) return;

    try {
      const res = await fetch(`/api/faqs/${id}`, { method: "DELETE" });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success("FAQ deleted.");
        loadFaqs();
      } else {
        toast.error(result.message || "Failed to delete.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error deleting FAQ.");
    }
  };

  const toggleActive = async (item) => {
    try {
      const res = await fetch(`/api/faqs/${item._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !item.active }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success(`FAQ ${!item.active ? "enabled" : "disabled"}.`);
        loadFaqs();
      }
    } catch (err) {
      console.error(err);
      toast.error("Error toggling FAQ status.");
    }
  };

  const moveItem = (index, direction) => {
    const newFaqs = [...faqs];
    const targetIndex = direction === "up" ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= newFaqs.length) return;

    // Swap
    const temp = newFaqs[index];
    newFaqs[index] = newFaqs[targetIndex];
    newFaqs[targetIndex] = temp;

    setFaqs(newFaqs);
  };

  const saveOrder = async () => {
    setReordering(true);
    const ids = faqs.map((f) => f._id);
    try {
      const res = await fetch("/api/faqs/reorder", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success("FAQ order saved successfully.");
        loadFaqs();
      } else {
        toast.error(result.message || "Failed to save order.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error saving FAQ order.");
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
            Frequently Asked Questions
          </h1>
          <p className="text-sm text-[#8a8aa0] mt-1">
            Manage public FAQs list on the home page. Reorder items using arrows.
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
            Add FAQ
          </button>
        </div>
      </div>

      {/* FAQs Table */}
      <div className="bg-[#0e0e18]/80 border border-white/[0.04] rounded-3xl overflow-hidden">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-white/[0.04] text-[#8a8aa0] text-xs uppercase tracking-wider">
              <th className="p-6 font-semibold w-16">Sort</th>
              <th className="p-6 font-semibold">Question</th>
              <th className="p-6 font-semibold">Answer</th>
              <th className="p-6 font-semibold">Status</th>
              <th className="p-6 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04] text-[#f0ede8]">
            {faqs.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-12 text-center text-xs text-[#8a8aa0]">
                  No FAQs listed yet. Add your first FAQ.
                </td>
              </tr>
            ) : (
              faqs.map((item, index) => (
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
                        disabled={index === faqs.length - 1}
                        className="p-1 hover:text-[#e8a020] disabled:opacity-30 disabled:hover:text-inherit cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="p-6 font-semibold max-w-xs truncate">
                    {item.question}
                  </td>
                  <td className="p-6 text-xs text-[#8a8aa0] max-w-sm truncate">
                    {item.answer}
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
              {editingItem ? "Edit FAQ" : "Add FAQ"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Question</label>
                <input
                  type="text"
                  required
                  value={form.question}
                  onChange={(e) => setForm({ ...form, question: e.target.value })}
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                  placeholder="e.g., Do you travel for events?"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Answer</label>
                <textarea
                  required
                  rows="4"
                  value={form.answer}
                  onChange={(e) => setForm({ ...form, answer: e.target.value })}
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none resize-none"
                  placeholder="Write answer details..."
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
                  {saving ? "Saving..." : "Save FAQ"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
