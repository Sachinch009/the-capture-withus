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
  AlertCircle 
} from "lucide-react";

const EVENT_TYPES = [
  "All",
  "Wedding Shoot",
  "Pre-Wedding / Couple Shoot",
  "Birthday / Party Coverage",
  "Engagement Ceremony",
  "Event Coverage (Other)",
  "Digital Marketing / Reels",
];

export default function LeadsManager() {
  const [leads, setLeads] = useState([]);
  const [filteredLeads, setFilteredLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [eventFilter, setEventFilter] = useState("All");
  const [showArchived, setShowArchived] = useState(false);

  // Modal
  const [viewingLead, setViewingLead] = useState(null);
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

  // Apply search & dropdown filters locally
  useEffect(() => {
    let temp = [...leads];

    if (statusFilter !== "All") {
      temp = temp.filter((l) => l.status === statusFilter);
    }

    if (eventFilter !== "All") {
      temp = temp.filter((l) => l.eventType.includes(eventFilter) || eventFilter.includes(l.eventType));
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      temp = temp.filter(
        (l) =>
          l.name.toLowerCase().includes(q) ||
          l.phone.toLowerCase().includes(q) ||
          (l.email && l.email.toLowerCase().includes(q)) ||
          l.location.toLowerCase().includes(q)
      );
    }

    setFilteredLeads(temp);
  }, [leads, search, statusFilter, eventFilter]);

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
        toast.error(result.message || "Failed to archive.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error during archive toggle.");
    }
  };

  const hardDelete = async (id) => {
    if (!window.confirm("WARNING: This will permanently delete the lead from database. Proceed?")) return;

    try {
      const res = await fetch(`/api/callback/${id}`, { method: "DELETE" });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success("Lead permanently deleted.");
        setViewingLead(null);
        loadLeads();
      } else {
        toast.error(result.message || "Failed to delete.");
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
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="font-['Barlow_Condensed'] text-3xl font-black uppercase text-[#f0ede8]">
            Callback Requests & Leads
          </h1>
          <p className="text-sm text-[#8a8aa0] mt-1">
            Manage, filter, status-track, and archive incoming project inquiries.
          </p>
        </div>
        
        {/* Action buttons */}
        <div className="flex items-center gap-3">
          {/* Refresh button */}
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="px-4 py-3 border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.06] rounded-xl text-sm font-semibold flex items-center gap-2 cursor-pointer transition-colors text-[#8a8aa0] hover:text-[#f0ede8] disabled:opacity-50"
            title="Refresh leads"
          >
            <svg
              className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
              fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>

          {/* Archive toggle button */}
          <button
            onClick={() => setShowArchived(!showArchived)}
            className={`px-5 py-3 border rounded-xl text-sm font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
              showArchived
                ? "bg-[#e8a020] text-[#07070c] border-[#e8a020]"
                : "bg-[#e8a020]/10 border-[#e8a020]/20 text-[#e8a020] hover:bg-[#e8a020]/15"
            }`}
          >
            <Archive className="w-4 h-4" />
            {showArchived ? "Viewing Archived Leads" : "View Archived Leads"}
          </button>
        </div>
      </div>

      {/* Filter ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Search bar */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#8a8aa0] pointer-events-none">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, city..."
            className="w-full pl-10 pr-4 py-3 bg-[#0e0e18] border border-white/[0.04] rounded-xl text-xs text-[#f0ede8] outline-none focus:border-[#e8a020]/40"
          />
        </div>

        {/* Status Dropdown */}
        <div className="relative flex items-center bg-[#0e0e18] border border-white/[0.04] rounded-xl px-3">
          <Filter className="w-4 h-4 text-[#8a8aa0] mr-2 shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-transparent border-none text-xs text-[#f0ede8] outline-none py-3"
          >
            <option value="All" className="bg-[#0e0e18]">All Status</option>
            <option value="New" className="bg-[#0e0e18]">New</option>
            <option value="Contacted" className="bg-[#0e0e18]">Contacted</option>
            <option value="Completed" className="bg-[#0e0e18]">Completed</option>
          </select>
        </div>

        {/* Event category dropdown */}
        <div className="relative flex items-center bg-[#0e0e18] border border-white/[0.04] rounded-xl px-3">
          <Filter className="w-4 h-4 text-[#8a8aa0] mr-2 shrink-0" />
          <select
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
            className="w-full bg-transparent border-none text-xs text-[#f0ede8] outline-none py-3"
          >
            {EVENT_TYPES.map((type) => (
              <option key={type} value={type} className="bg-[#0e0e18]">
                {type === "All" ? "All Services" : type}
              </option>
            ))}
          </select>
        </div>

        {/* Info label */}
        <div className="flex items-center justify-end text-xs text-[#8a8aa0] pr-2">
          Found {filteredLeads.length} lead{filteredLeads.length !== 1 && "s"}
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-[#0e0e18]/80 border border-white/[0.04] rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse min-w-[700px]">
          <thead>
            <tr className="border-b border-white/[0.04] text-[#8a8aa0] text-xs uppercase tracking-wider">
              <th className="p-6 font-semibold">Date</th>
              <th className="p-6 font-semibold">Client Details</th>
              <th className="p-6 font-semibold">Service</th>
              <th className="p-6 font-semibold">Location</th>
              <th className="p-6 font-semibold">Status</th>
              <th className="p-6 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04] text-[#f0ede8]">
            {filteredLeads.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-12 text-center text-xs text-[#8a8aa0]">
                  No callback requests match current filters.
                </td>
              </tr>
            ) : (
              filteredLeads.map((lead) => (
                <tr key={lead._id} className="hover:bg-white/[0.01] transition-colors">
                  <td className="p-6 text-xs text-[#8a8aa0]">
                    {new Date(lead.createdAt).toLocaleDateString("en-IN")}
                  </td>
                  <td className="p-6">
                    <div className="font-semibold">{lead.name}</div>
                    <div className="text-xs font-mono text-[#8a8aa0]">{lead.phone}</div>
                  </td>
                  <td className="p-6 text-xs font-semibold text-[#e8a020]">
                    {lead.eventType}
                  </td>
                  <td className="p-6 text-xs text-[#8a8aa0]">
                    {lead.location}
                  </td>
                  <td className="p-6">
                    <select
                      value={lead.status}
                      onChange={(e) => updateStatus(lead._id, e.target.value)}
                      className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1.5 rounded-full border bg-transparent outline-none cursor-pointer ${
                        lead.status === "New"
                          ? "text-blue-400 border-blue-500/20"
                          : lead.status === "Contacted"
                          ? "text-amber-400 border-amber-500/20"
                          : "text-emerald-400 border-emerald-500/20"
                      }`}
                    >
                      <option value="New" className="bg-[#0e0e18]">New</option>
                      <option value="Contacted" className="bg-[#0e0e18]">Contacted</option>
                      <option value="Completed" className="bg-[#0e0e18]">Completed</option>
                    </select>
                  </td>
                  <td className="p-6 text-right">
                    <div className="flex gap-3 justify-end">
                      <button
                        onClick={() => setViewingLead(lead)}
                        className="px-3 py-1.5 text-xs font-semibold bg-[#e8a020]/10 hover:bg-[#e8a020]/20 text-[#e8a020] border border-[#e8a020]/20 hover:border-[#e8a020]/40 rounded-lg transition-colors cursor-pointer"
                        title="View details"
                      >
                        View
                      </button>
                      <button
                        onClick={() => toggleArchive(lead._id, !lead.archived)}
                        className="p-2 hover:bg-white/[0.04] text-[#8a8aa0] hover:text-[#f0ede8] rounded-lg transition-colors cursor-pointer"
                        title={lead.archived ? "Unarchive" : "Archive"}
                      >
                        <Archive className="w-4 h-4" />
                      </button>
                      {lead.archived && (
                        <button
                          onClick={() => hardDelete(lead._id)}
                          className="p-2 hover:bg-red-500/10 text-[#8a8aa0] hover:text-red-400 rounded-lg transition-colors cursor-pointer"
                          title="Hard Delete"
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

      {/* View Lead Details Modal */}
      {viewingLead && (
        <div className="fixed inset-0 bg-[#07070c]/80 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-6">
          <div className="bg-[#0e0e18] border border-white/[0.04] rounded-3xl w-full max-w-lg p-5 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setViewingLead(null)}
              className="absolute top-6 right-6 text-[#8a8aa0] hover:text-[#f0ede8] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="font-['Barlow_Condensed'] text-2xl font-black uppercase text-[#e8a020] mb-6">
              Booking Enquiry Details
            </h2>

            <div className="space-y-6 text-sm text-[#f0ede8]">
              {/* Top block */}
              <div className="flex justify-between items-start border-b border-white/[0.04] pb-4">
                <div>
                  <h3 className="font-bold text-lg">{viewingLead.name}</h3>
                  <p className="text-xs text-[#8a8aa0] mt-1 font-mono">{viewingLead.phone} | {viewingLead.email || "No email"}</p>
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                  viewingLead.status === "New"
                    ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                    : viewingLead.status === "Contacted"
                    ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                    : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                }`}>
                  {viewingLead.status}
                </span>
              </div>

              {/* Event block */}
              <div className="space-y-3 bg-white/[0.01] border border-white/[0.02] p-4 rounded-2xl">
                <div className="flex items-center gap-3 text-xs">
                  <FileText className="w-4 h-4 text-[#e8a020] shrink-0" />
                  <div>
                    <p className="text-[#8a8aa0] font-semibold uppercase text-[10px]">Service Requested</p>
                    <p className="font-bold text-[#f0ede8] mt-0.5">{viewingLead.eventType}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 text-xs border-t border-white/[0.04] pt-3">
                  <Calendar className="w-4 h-4 text-[#e8a020] shrink-0" />
                  <div>
                    <p className="text-[#8a8aa0] font-semibold uppercase text-[10px]">Event Dates</p>
                    <p className="font-semibold text-[#f0ede8] mt-0.5">
                      {new Date(viewingLead.eventStartDate).toLocaleDateString("en-IN")} — {new Date(viewingLead.eventEndDate).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs border-t border-white/[0.04] pt-3">
                  <MapPin className="w-4 h-4 text-[#e8a020] shrink-0" />
                  <div>
                    <p className="text-[#8a8aa0] font-semibold uppercase text-[10px]">Event Location / Venue</p>
                    <p className="font-semibold text-[#f0ede8] mt-0.5">{viewingLead.location}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs border-t border-white/[0.04] pt-3">
                  <Clock className="w-4 h-4 text-[#e8a020] shrink-0" />
                  <div>
                    <p className="text-[#8a8aa0] font-semibold uppercase text-[10px]">Preferred Calling Time</p>
                    <p className="font-semibold text-[#f0ede8] mt-0.5">{viewingLead.preferredTime || "Anytime / Not specified"}</p>
                  </div>
                </div>
              </div>

              {/* Note / Message */}
              <div>
                <p className="text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Devotee Message / Note</p>
                <div className="bg-[#07070c] border border-white/[0.08] p-4 rounded-2xl text-xs text-[#a0a0b8] leading-relaxed max-h-32 overflow-y-auto">
                  {viewingLead.message || "No custom message attached by the client."}
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex flex-wrap justify-between items-center pt-6 border-t border-white/[0.04] gap-3">
                <div className="flex gap-2">
                  <button
                    onClick={() => updateStatus(viewingLead._id, "Contacted")}
                    className="px-4 py-2.5 bg-amber-500/10 hover:bg-amber-500/15 border border-amber-500/20 text-amber-400 text-xs font-bold rounded-xl cursor-pointer transition-all"
                  >
                    Mark Contacted
                  </button>
                  <button
                    onClick={() => updateStatus(viewingLead._id, "Completed")}
                    className="px-4 py-2.5 bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 text-xs font-bold rounded-xl cursor-pointer transition-all"
                  >
                    Mark Completed
                  </button>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => toggleArchive(viewingLead._id, !viewingLead.archived)}
                    className="p-2.5 hover:bg-white/[0.04] text-[#8a8aa0] hover:text-[#f0ede8] rounded-xl border border-white/[0.04] transition-colors cursor-pointer"
                    title={viewingLead.archived ? "Unarchive" : "Archive"}
                  >
                    <Archive className="w-4 h-4" />
                  </button>
                  {viewingLead.archived && (
                    <button
                      onClick={() => hardDelete(viewingLead._id)}
                      className="p-2.5 hover:bg-red-500/10 text-[#8a8aa0] hover:text-red-400 rounded-xl border border-white/[0.04] transition-colors cursor-pointer"
                      title="Permanent Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
