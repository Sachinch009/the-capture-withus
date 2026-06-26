import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { 
  Inbox, 
  Briefcase, 
  Camera, 
  HelpCircle, 
  ArrowUpRight, 
  ShieldCheck,
  Percent,
  ListTodo
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    leads: 0,
    services: 0,
    gallery: 0,
    faqs: 0,
  });
  const [recentLeads, setRecentLeads] = useState([]);
  const [recentLogs, setRecentLogs] = useState([]);
  const [allLeads, setAllLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch leads (callbacks)
        const leadsRes = await fetch("/api/callback");
        const leadsResult = await leadsRes.json();

        // Fetch services
        const servicesRes = await fetch("/api/services?all=true");
        const servicesResult = await servicesRes.json();

        // Fetch gallery
        const galleryRes = await fetch("/api/gallery");
        const galleryResult = await galleryRes.json();

        // Fetch faqs
        const faqsRes = await fetch("/api/faqs?all=true");
        const faqsResult = await faqsRes.json();

        // Fetch logs
        const logsRes = await fetch("/api/logs");
        const logsResult = await logsRes.json();

        setStats({
          leads: leadsResult.success ? leadsResult.count : 0,
          services: servicesResult.success ? servicesResult.data.length : 0,
          gallery: galleryResult.success ? galleryResult.data.length : 0,
          faqs: faqsResult.success ? faqsResult.data.length : 0,
        });

        if (leadsResult.success) {
          setAllLeads(leadsResult.data);
          setRecentLeads(leadsResult.data.slice(0, 5));
        }

        if (logsResult.success) {
          setRecentLogs(logsResult.data);
        }
      } catch (err) {
        console.error("Dashboard data load error:", err);
        toast.error("Failed to load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#e8a020]"></div>
      </div>
    );
  }

  // Compute analytics
  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  
  const startOfWeek = new Date();
  startOfWeek.setDate(startOfWeek.getDate() - 7);
  
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const todayLeadsCount = allLeads.filter(l => new Date(l.createdAt) >= startOfToday).length;
  const weekLeadsCount = allLeads.filter(l => new Date(l.createdAt) >= startOfWeek).length;
  const monthLeadsCount = allLeads.filter(l => new Date(l.createdAt) >= startOfMonth).length;

  const pendingCount = allLeads.filter(l => l.status === "New" && !l.archived).length;
  const contactedCount = allLeads.filter(l => l.status === "Contacted" && !l.archived).length;
  const completedCount = allLeads.filter(l => l.status === "Completed" && !l.archived).length;
  const archivedCount = allLeads.filter(l => l.archived).length;

  // Conversion rate excluding archived leads
  const activeLeads = allLeads.filter(l => !l.archived);
  const activeCompletedCount = activeLeads.filter(l => l.status === "Completed").length;
  const conversionRate = activeLeads.length > 0 ? ((activeCompletedCount / activeLeads.length) * 100).toFixed(1) : "0.0";

  // Last 7 days helper
  const last7Days = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split("T")[0];
  }).reverse();

  const dailyData = last7Days.map(dateStr => {
    const count = allLeads.filter(l => {
      const leadDate = new Date(l.createdAt).toISOString().split("T")[0];
      return leadDate === dateStr;
    }).length;
    const dateObj = new Date(dateStr);
    const label = dateObj.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    return { dateStr, label, count };
  });

  const maxDailyCount = Math.max(...dailyData.map(d => d.count), 2);

  const svgWidth = 500;
  const svgHeight = 140;
  const paddingLeft = 35;
  const paddingRight = 15;
  const paddingTop = 15;
  const paddingBottom = 20;
  
  const chartWidth = svgWidth - paddingLeft - paddingRight;
  const chartHeight = svgHeight - paddingTop - paddingBottom;

  const points = dailyData.map((d, i) => {
    const x = paddingLeft + (i / 6) * chartWidth;
    const y = paddingTop + chartHeight - (d.count / maxDailyCount) * chartHeight;
    return { x, y, ...d };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${paddingTop + chartHeight} L ${points[0].x} ${paddingTop + chartHeight} Z`;

  const gridLines = [0, 0.5, 1].map(ratio => {
    const y = paddingTop + chartHeight - ratio * chartHeight;
    const val = Math.round(ratio * maxDailyCount);
    return { y, val };
  });

  const hasNoData = dailyData.every(d => d.count === 0);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome banner */}
      <div>
        <h1 className="font-['Barlow_Condensed'] text-3xl font-black uppercase text-[#f0ede8]">
          Welcome Back, {user?.name || (user?.email ? user.email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : "Admin")}!
        </h1>
        <p className="text-sm text-[#8a8aa0] mt-1">
          Here is a summary of your website contents and latest requests.
        </p>
      </div>

      {/* Analytics Grid Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { 
            name: "Total Enquiries", 
            value: stats.leads, 
            subtitle: `Today: ${todayLeadsCount} | Week: ${weekLeadsCount}`, 
            icon: Inbox, 
            color: "from-blue-500/10 to-blue-500/5", 
            text: "text-blue-400" 
          },
          { 
            name: "Enquiry Pipeline", 
            value: `${pendingCount} New`, 
            subtitle: `${contactedCount} Contacted | ${completedCount} Completed`, 
            icon: ListTodo, 
            color: "from-amber-500/10 to-amber-500/5", 
            text: "text-amber-400" 
          },
          { 
            name: "Conversion Rate", 
            value: `${conversionRate}%`, 
            subtitle: `${activeCompletedCount} / ${activeLeads.length} active leads completed`, 
            icon: Percent, 
            color: "from-emerald-500/10 to-emerald-500/5", 
            text: "text-emerald-400" 
          },
          { 
            name: "Active Resources", 
            value: `${stats.services} Services`, 
            subtitle: `${stats.gallery} Photos | ${stats.faqs} FAQs`, 
            icon: Briefcase, 
            color: "from-purple-500/10 to-purple-500/5", 
            text: "text-purple-400" 
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className={`bg-[#0e0e18]/80 border border-white/[0.04] p-6 rounded-2xl flex flex-col justify-between bg-gradient-to-br ${stat.color} h-32`}>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-[#8a8aa0] font-semibold uppercase tracking-wider">{stat.name}</p>
                  <h3 className="text-2xl font-bold mt-1 text-[#f0ede8]">{stat.value}</h3>
                </div>
                <div className={`p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.04] ${stat.text}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <p className="text-[10px] text-[#8a8aa0] font-medium border-t border-white/[0.03] pt-2 mt-2">
                {stat.subtitle}
              </p>
            </div>
          );
        })}
      </div>

      {/* Visual Analytics Chart and Status Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* SVG Area Chart */}
        <div className="lg:col-span-3 bg-[#0e0e18]/80 border border-white/[0.04] rounded-2xl p-6 flex flex-col h-[280px]">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-sm font-bold text-[#f0ede8] uppercase tracking-wider">Leads Volume (Last 7 Days)</h2>
              <p className="text-[11px] text-[#8a8aa0] mt-0.5">Daily incoming callback enquiries count</p>
            </div>
            <div className="flex gap-2 items-center">
              <span className="inline-block w-2 h-2 rounded-full bg-[#e8a020]"></span>
              <span className="text-[10px] text-[#8a8aa0] font-semibold">Incoming Requests</span>
            </div>
          </div>
          
          <div className="flex-1 min-h-0 w-full relative mt-2">
            <svg className="w-full h-full" viewBox="0 0 500 140" preserveAspectRatio="none">
              <defs>
                <linearGradient id="chartLineGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#e8a020" />
                  <stop offset="100%" stopColor="#f43f5e" />
                </linearGradient>
                <linearGradient id="chartAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#e8a020" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#e8a020" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Grid lines & Y labels */}
              {gridLines.map((line, i) => (
                <g key={i}>
                  <line 
                    x1={paddingLeft} 
                    y1={line.y} 
                    x2={svgWidth - paddingRight} 
                    y2={line.y} 
                    className="stroke-white/[0.03]" 
                    strokeDasharray="2 3" 
                  />
                  <text 
                    x={paddingLeft - 8} 
                    y={line.y + 3} 
                    textAnchor="end" 
                    className="text-[9px] fill-[#8a8aa0] font-mono"
                  >
                    {line.val}
                  </text>
                </g>
              ))}

              {/* X Labels */}
              {points.map((p, i) => (
                <text 
                  key={i} 
                  x={p.x} 
                  y={svgHeight - 4} 
                  textAnchor="middle" 
                  className="text-[9px] fill-[#8a8aa0] font-semibold"
                >
                  {p.label}
                </text>
              ))}

              {/* Line area */}
              <path d={areaPath} fill="url(#chartAreaGrad)" />

              {/* Line path */}
              <path 
                d={linePath} 
                fill="none" 
                stroke="url(#chartLineGrad)" 
                strokeWidth="2.2" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
              />

              {/* Points */}
              {points.map((p, i) => (
                <g key={i} className="group">
                  <circle 
                    cx={p.x} 
                    cy={p.y} 
                    r="4" 
                    className="fill-[#0e0e18] stroke-[#e8a020] stroke-[1.5]" 
                  />
                  <circle 
                    cx={p.x} 
                    cy={p.y} 
                    r="1.5" 
                    className="fill-[#e8a020]" 
                  />
                  
                  {p.count > 0 && (
                    <g>
                      <rect 
                        x={p.x - 10} 
                        y={p.y - 18} 
                        width="20" 
                        height="12" 
                        rx="3" 
                        className="fill-[#161624]/90 stroke-white/[0.06] stroke-[0.5]" 
                      />
                      <text 
                        x={p.x} 
                        y={p.y - 9} 
                        textAnchor="middle" 
                        className="text-[8px] font-bold fill-[#f0ede8] font-mono"
                      >
                        {p.count}
                      </text>
                    </g>
                  )}
                </g>
              ))}

              {/* Overlaid empty state message */}
              {hasNoData && (
                <text 
                  x={(svgWidth + paddingLeft - paddingRight) / 2} 
                  y={(svgHeight + paddingTop - paddingBottom) / 2} 
                  textAnchor="middle" 
                  className="text-[10px] font-bold fill-[#8a8aa0]/60 tracking-wider uppercase"
                >
                  No enquiries received this week
                </text>
              )}
            </svg>
          </div>
        </div>

        {/* Funnel Progress Bars */}
        <div className="lg:col-span-2 bg-[#0e0e18]/80 border border-white/[0.04] rounded-2xl p-6 flex flex-col h-[280px]">
          <div>
            <h2 className="text-sm font-bold text-[#f0ede8] uppercase tracking-wider">Leads Status Funnel</h2>
            <p className="text-[11px] text-[#8a8aa0] mt-0.5">Enquiry breakdown by current state</p>
          </div>

          <div className="flex-1 flex flex-col justify-center space-y-4 mt-2">
            {[
              { label: "New", count: pendingCount, color: "bg-blue-500", text: "text-blue-400" },
              { label: "Contacted", count: contactedCount, color: "bg-amber-500", text: "text-amber-400" },
              { label: "Completed", count: completedCount, color: "bg-emerald-500", text: "text-emerald-400" },
              { label: "Archived", count: archivedCount, color: "bg-gray-600", text: "text-gray-400" },
            ].map((item) => {
              const percentage = allLeads.length > 0 ? (item.count / allLeads.length) * 100 : 0;
              return (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-[#f0ede8]">{item.label}</span>
                    <span className={item.text}>{item.count} ({percentage.toFixed(0)}%)</span>
                  </div>
                  <div className="w-full h-2 bg-white/[0.02] border border-white/[0.04] rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${item.color} rounded-full transition-all duration-500`} 
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent callback requests & log split */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Recent Callback Requests */}
        <div className="xl:col-span-2 bg-[#0e0e18]/80 border border-white/[0.04] rounded-2xl p-6 space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-bold text-[#f0ede8]">Recent Booking Enquiries</h2>
              <p className="text-xs text-[#8a8aa0] mt-1">Latest callback requests received</p>
            </div>
            <Link to="/admin/leads" className="flex items-center gap-1 text-xs font-semibold text-[#e8a020] hover:underline">
              View All <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-white/[0.04] text-[#8a8aa0] text-xs uppercase tracking-wider">
                  <th className="pb-4 font-semibold">Client</th>
                  <th className="pb-4 font-semibold">Phone</th>
                  <th className="pb-4 font-semibold">Service Required</th>
                  <th className="pb-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04] text-[#f0ede8]">
                {recentLeads.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="py-8 text-center text-xs text-[#8a8aa0]">
                      No callback requests received yet.
                    </td>
                  </tr>
                ) : (
                  recentLeads.map((lead) => (
                    <tr key={lead._id} className="hover:bg-white/[0.01] transition-colors">
                      <td className="py-4">
                        <div className="font-semibold">{lead.name}</div>
                        <div className="text-[10px] text-[#8a8aa0]">{lead.location}</div>
                      </td>
                      <td className="py-4 text-xs font-mono">{lead.phone}</td>
                      <td className="py-4 text-xs">{lead.eventType}</td>
                      <td className="py-4">
                        <span className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                          lead.status === "New" 
                            ? "bg-blue-500/10 text-blue-400 border-blue-500/20" 
                            : lead.status === "Contacted" 
                            ? "bg-amber-500/10 text-amber-400 border-amber-500/20" 
                            : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                        }`}>
                          {lead.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent CMS Activity Audit Log */}
        <div className="bg-[#0e0e18]/80 border border-white/[0.04] rounded-2xl p-6 flex flex-col h-[460px]">
          <div>
            <h2 className="text-lg font-bold text-[#f0ede8]">System Audit Logs</h2>
            <p className="text-xs text-[#8a8aa0] mt-1">Latest changes made in CMS</p>
          </div>

          <div className="flex-1 overflow-y-auto pr-1 space-y-4 sleek-scrollbar mt-4">
            {recentLogs.length === 0 ? (
              <p className="text-center text-xs text-[#8a8aa0] py-8">No audit logs available.</p>
            ) : (
              recentLogs.map((log) => (
                <div key={log._id} className="flex gap-4 items-start p-3 bg-white/[0.01] border border-white/[0.02] rounded-xl hover:border-white/[0.04] transition-colors">
                  <div className="p-2 rounded-lg bg-[#e8a020]/10 text-[#e8a020] shrink-0 mt-0.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-2">
                      <p className="text-xs font-semibold text-[#f0ede8] truncate">{log.action}</p>
                      <span className="text-[9px] text-[#8a8aa0] font-mono whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleTimeString("en-IN", { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-[10px] text-[#8a8aa0] mt-1">{log.details || `Modified ${log.entity} item`}</p>
                    <p className="text-[9px] text-[#e8a020]/60 mt-1">
                      By: {log.admin ? (log.admin.name || log.admin.email) : "System"}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
