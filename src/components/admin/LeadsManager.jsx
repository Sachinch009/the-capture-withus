import { useEffect, useState } from "react";
import { toast } from "sonner";
import { 
  Search, 
  Filter, 
  Archive, 
  Trash2, 
  Eye, 
  X, 
  Calendar, 
  MapPin, 
  FileText, 
  Check, 
  Clock, 
  AlertCircle,
  MessageSquare,
  IndianRupee,
  Save,
  Loader2
} from "lucide-react";

const STATUS_OPTIONS = [
  "New",
  "Contacted",
  "In Discussion",
  "Proposal Sent",
  "Confirmed",
  "Completed",
  "Cancelled",
];

const STATUS_COLORS = {
  New: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  Contacted: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  "In Discussion": "text-purple-400 bg-purple-500/10 border-purple-500/20",
  "Proposal Sent": "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
  Confirmed: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  Completed: "text-teal-400 bg-teal-500/10 border-teal-500/20",
  Cancelled: "text-rose-400 bg-rose-500/10 border-rose-500/20",
};

export default function LeadsManager() {
  const [leads, setLeads] = useState([]);
  const [filteredLeads, setFilteredLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showArchived, setShowArchived] = useState(false);

  // Modal & Interaction Tracking
  const [viewingLead, setViewingLead] = useState(null);
  const [notes, setNotes] = useState("");
  const [quotedAmount, setQuotedAmount] = useState("");
  const [interactionStatus, setInteractionStatus] = useState("New");
  const [savingNotes, setSavingNotes] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadLeads();
    setRefreshing(false);
  };

  const loadLeads = async () => {
    try {
      const res = await fetch(`/api/callback?archived=${showArchived}`);
      const result = await res.json();
      if (res.ok && result.success) {
        setLeads(result.data);
      } else {
        toast.error("Failed to load callback requests.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error loading leads.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeads();
  }, [showArchived]);

  // Apply search & filters
  useEffect(() => {
    let temp = [...leads];

    if (statusFilter !== "All") {
      temp = temp.filter((l) => l.status === statusFilter);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      temp = temp.filter(
        (l) =>
          l.name.toLowerCase().includes(q) ||
          l.phone.toLowerCase().includes(q) ||
          (l.email && l.email.toLowerCase().includes(q)) ||
          (l.location && l.location.toLowerCase().includes(q)) ||
          (l.eventType && l.eventType.toLowerCase().includes(q))
      );
    }

    setFilteredLeads(temp);
  }, [leads, search, statusFilter]);

  const openLeadModal = (lead) => {
    setViewingLead(lead);
    setNotes(lead.notes || "");
    setQuotedAmount(lead.quotedAmount || "");
    setInteractionStatus(lead.status || "New");
  };

  const updateStatus = async (id, status) => {
    try {
      const res = await fetch(`/api/callback/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success("Lead status updated.");
        if (viewingLead && viewingLead._id === id) {
          setViewingLead(result.data);
          setInteractionStatus(result.data.status);
        }
        loadLeads();
      } else {
        toast.error(result.message || "Failed to update status.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error updating status.");
    }
  };

  const saveInteractionNotes = async () => {
    if (!viewingLead) return;
    setSavingNotes(true);
    try {
      const res = await fetch(`/api/callback/${viewingLead._id}/notes`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          notes,
          quotedAmount,
          status: interactionStatus,
        }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success("Client interaction details saved!");
        setViewingLead(result.data);
        loadLeads();
      } else {
        toast.error(result.message || "Failed to save interaction details.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error while saving notes.");
    } finally {
      setSavingNotes(false);
    }
  };

  const toggleArchive = async (id, archived) => {
    try {
      const res = await fetch(`/api/callback/${id}/archive`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ archived }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success(archived ? "Lead archived." : "Lead unarchived.");
        if (viewingLead && viewingLead._id === id) {
          setViewingLead(null);
        }
        loadLeads();
      } else {
        toast.error(result.message || "Failed to toggle archive.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error updating archive status.");
    }
  };

  const hardDelete = async (id) => {
    if (!window.confirm("Permanently delete this callback request? This cannot be undone.")) {
      return;
    }
    try {
      const res = await fetch(`/api/callback/${id}`, { method: "DELETE" });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success("Lead permanently deleted.");
        if (viewingLead && viewingLead._id === id) {
          setViewingLead(null);
        }
        loadLeads();
      } else {
        toast.error(result.message || "Failed to delete lead.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error deleting lead.");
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
    <div className="space-y-8 animate-fade-in text-left">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="font-['Barlow_Condensed'] text-3xl font-black uppercase text-[#f0ede8]">
            Client Enquiries & Callbacks
          </h1>
          <p className="text-sm text-[#8a8aa0] mt-1">
            Real-time leads, client requirements, pricing quotes, and interaction history.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowArchived(!showArchived)}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl border transition-all cursor-pointer ${
              showArchived
                ? "bg-[#e8a020]/20 text-[#e8a020] border-[#e8a020]/30"
                : "bg-white/[0.04] text-[#8a8aa0] border-white/[0.06] hover:text-[#f0ede8]"
            }`}
          >
            {showArchived ? "Viewing Archived" : "View Archived"}
          </button>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl bg-gradient-to-r from-[#e8a020] to-[#b37010] text-[#07070c] hover:shadow-lg transition-all cursor-pointer disabled:opacity-50"
          >
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Stats summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Leads", count: leads.length, color: "text-[#f0ede8]" },
          { label: "New Leads", count: leads.filter((l) => l.status === "New").length, color: "text-blue-400" },
          { label: "In Discussion", count: leads.filter((l) => l.status === "In Discussion" || l.status === "Proposal Sent").length, color: "text-purple-400" },
          { label: "Confirmed / Done", count: leads.filter((l) => l.status === "Confirmed" || l.status === "Completed").length, color: "text-emerald-400" },
        ].map((stat, i) => (
          <div key={i} className="bg-[#0e0e18] p-4 rounded-2xl border border-white/[0.04]">
            <p className="text-[10px] uppercase tracking-wider font-semibold text-[#8a8aa0]">{stat.label}</p>
            <p className={`text-2xl font-bold font-['Barlow_Condensed'] mt-1 ${stat.color}`}>{stat.count}</p>
          </div>
        ))}
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-[#0e0e18] p-4 rounded-2xl border border-white/[0.04]">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#8a8aa0] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by client name, phone, service..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#07070c] border border-white/[0.06] rounded-xl text-xs text-[#f0ede8] outline-none focus:border-[#e8a020]/40"
          />
        </div>

        <div className="flex gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {["All", ...STATUS_OPTIONS].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                statusFilter === status
                  ? "bg-[#e8a020] text-[#07070c]"
                  : "bg-white/[0.03] text-[#8a8aa0] hover:text-[#f0ede8]"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-[#0e0e18] rounded-3xl border border-white/[0.04] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/[0.04] text-[10px] font-bold uppercase tracking-wider text-[#8a8aa0] bg-[#07070c]/50">
                <th className="p-4 pl-6">Client / Phone</th>
                <th className="p-4">Service</th>
                <th className="p-4">Location</th>
                <th className="p-4">Status</th>
                <th className="p-4">Quote / Notes</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.02]">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-xs text-[#8a8aa0]">
                    No client enquiries found.
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => (
                  <tr key={lead._id} className="hover:bg-white/[0.01] transition-colors group">
                    <td className="p-4 pl-6">
                      <div className="font-bold text-sm text-[#f0ede8]">{lead.name}</div>
                      <div className="text-xs text-[#8a8aa0] font-mono mt-0.5">{lead.phone}</div>
                    </td>
                    <td className="p-4 text-xs font-semibold text-[#f0ede8]">
                      {lead.eventType}
                    </td>
                    <td className="p-4 text-xs text-[#8a8aa0]">
                      {lead.location || "Mathura, UP"}
                    </td>
                    <td className="p-4">
                      <select
                        value={lead.status}
                        onChange={(e) => updateStatus(lead._id, e.target.value)}
                        className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border bg-[#07070c] outline-none cursor-pointer ${
                          STATUS_COLORS[lead.status] || "text-[#8a8aa0] border-white/10"
                        }`}
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st} className="bg-[#0e0e18] text-[#f0ede8]">
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-4 text-xs">
                      {lead.quotedAmount ? (
                        <span className="font-bold text-[#e8a020]">{lead.quotedAmount}</span>
                      ) : (
                        <span className="text-[#8a8aa0] text-[11px] italic">No quote set</span>
                      )}
                      {lead.notes && (
                        <p className="text-[10px] text-[#8a8aa0] line-clamp-1 max-w-[140px] mt-0.5">
                          {lead.notes}
                        </p>
                      )}
                    </td>
                    <td className="p-4 pr-6 text-right">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => openLeadModal(lead)}
                          className="px-3 py-1.5 text-xs font-semibold bg-[#e8a020]/10 hover:bg-[#e8a020]/20 text-[#e8a020] border border-[#e8a020]/20 rounded-lg transition-colors cursor-pointer"
                        >
                          Manage
                        </button>
                        <button
                          onClick={() => toggleArchive(lead._id, !lead.archived)}
                          className="p-1.5 text-[#8a8aa0] hover:text-[#f0ede8] hover:bg-white/[0.04] rounded-lg transition-colors cursor-pointer"
                          title={lead.archived ? "Unarchive" : "Archive"}
                        >
                          <Archive className="w-4 h-4" />
                        </button>
                        {lead.archived && (
                          <button
                            onClick={() => hardDelete(lead._id)}
                            className="p-1.5 text-[#8a8aa0] hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                            title="Delete Permanently"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View & Manage Lead Details Modal */}
      {viewingLead && (
        <div className="fixed inset-0 bg-[#07070c]/80 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-[#0e0e18] border border-white/[0.08] rounded-3xl w-full max-w-2xl p-6 sm:p-8 shadow-2xl relative my-8">
            <button
              onClick={() => setViewingLead(null)}
              className="absolute top-6 right-6 text-[#8a8aa0] hover:text-[#f0ede8] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center justify-between border-b border-white/[0.06] pb-4 mb-6">
              <div>
                <h2 className="font-['Barlow_Condensed'] text-2xl font-black uppercase text-[#e8a020]">
                  Client Enquiry & Interaction
                </h2>
                <p className="text-xs text-[#8a8aa0] mt-0.5">
                  Received on {new Date(viewingLead.createdAt).toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            <div className="space-y-6 text-sm text-[#f0ede8]">
              {/* Client Info Block */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#07070c] p-4 rounded-2xl border border-white/[0.04]">
                <div>
                  <p className="text-[10px] uppercase font-bold text-[#8a8aa0]">Client Name</p>
                  <p className="font-bold text-base mt-0.5">{viewingLead.name}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-[#8a8aa0]">Phone / WhatsApp</p>
                  <a
                    href={`tel:${viewingLead.phone}`}
                    className="font-mono text-base font-bold text-[#e8a020] hover:underline mt-0.5 block"
                  >
                    {viewingLead.phone}
                  </a>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-[#8a8aa0]">Service Requested</p>
                  <p className="font-semibold text-sm mt-0.5">{viewingLead.eventType}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-[#8a8aa0]">Location / Venue</p>
                  <p className="font-semibold text-sm mt-0.5">{viewingLead.location || "Mathura, UP"}</p>
                </div>
              </div>

              {/* Client Message */}
              {viewingLead.message && (
                <div>
                  <p className="text-[10px] font-bold text-[#8a8aa0] uppercase tracking-wider mb-2">
                    Client's Initial Message / Requirements
                  </p>
                  <div className="bg-[#07070c] border border-white/[0.06] p-4 rounded-2xl text-xs text-[#a0a0b8] leading-relaxed">
                    {viewingLead.message}
                  </div>
                </div>
              )}

              {/* Interaction & Deal Management */}
              <div className="bg-gradient-to-b from-white/[0.03] to-white/[0.01] border border-white/[0.08] p-5 rounded-2xl space-y-4">
                <div className="flex items-center gap-2 border-b border-white/[0.06] pb-3">
                  <MessageSquare className="w-4 h-4 text-[#e8a020]" />
                  <h3 className="font-['Outfit'] font-bold text-sm text-[#f0ede8]">
                    Internal Client Notes & Deal Tracking
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">
                      Pipeline Status
                    </label>
                    <select
                      value={interactionStatus}
                      onChange={(e) => setInteractionStatus(e.target.value)}
                      className="w-full px-4 py-2.5 bg-[#07070c] border border-white/[0.08] rounded-xl text-xs text-[#f0ede8] outline-none focus:border-[#e8a020]/50"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st} className="bg-[#0e0e18] text-[#f0ede8]">
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">
                      Quoted Amount / Budget
                    </label>
                    <div className="relative">
                      <IndianRupee className="w-3.5 h-3.5 text-[#8a8aa0] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={quotedAmount}
                        onChange={(e) => setQuotedAmount(e.target.value)}
                        placeholder="e.g. ₹55,000 (Full 2-Day Coverage)"
                        className="w-full pl-9 pr-4 py-2.5 bg-[#07070c] border border-white/[0.08] rounded-xl text-xs text-[#f0ede8] outline-none focus:border-[#e8a020]/50 font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">
                    Client Interaction History & Discussion Notes
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Discussed on WhatsApp. Client confirmed 2 camera operators and drone coverage for evening sangeet..."
                    className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] rounded-xl text-xs text-[#f0ede8] outline-none focus:border-[#e8a020]/50 resize-none leading-relaxed"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    onClick={saveInteractionNotes}
                    disabled={savingNotes}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#e8a020] to-[#b37010] text-[#07070c] font-bold text-xs uppercase tracking-wider hover:shadow-lg transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50"
                  >
                    {savingNotes ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    <span>Save Interaction Details</span>
                  </button>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="flex justify-between items-center pt-4 border-t border-white/[0.06]">
                <button
                  onClick={() => toggleArchive(viewingLead._id, !viewingLead.archived)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl border border-white/[0.06] text-[#8a8aa0] hover:text-[#f0ede8] hover:bg-white/[0.04] transition-colors cursor-pointer"
                >
                  {viewingLead.archived ? "Unarchive Enquiry" : "Archive Enquiry"}
                </button>

                <button
                  onClick={() => setViewingLead(null)}
                  className="px-5 py-2 text-xs font-bold text-[#8a8aa0] hover:text-[#f0ede8] cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
