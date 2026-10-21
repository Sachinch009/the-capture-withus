import { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  LayoutDashboard,
  Settings,
  Camera,
  Briefcase,
  MessageSquare,
  HelpCircle,
  Inbox,
  LogOut,
  Loader2,
  Play,
  Menu,
  X,
  FolderKanban,
  FileText,
} from "lucide-react";
import { toast } from "sonner";

const navigation = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Leads / Requests", href: "/admin/leads", icon: Inbox },
  { name: "Major Projects", href: "/admin/projects", icon: FolderKanban },
  { name: "Case Studies", href: "/admin/case-studies", icon: FileText },
  { name: "Services", href: "/admin/services", icon: Briefcase },
  { name: "Gallery", href: "/admin/gallery", icon: Camera },
  { name: "Featured Reels", href: "/admin/reels", icon: Play },
  { name: "Testimonials", href: "/admin/testimonials", icon: MessageSquare },
  { name: "FAQs", href: "/admin/faqs", icon: HelpCircle },
  { name: "Settings", href: "/admin/settings", icon: Settings },
];

export default function AdminLayout() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/admin/login");
    }
  }, [user, loading, navigate]);

  // Close sidebar on route change
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    const result = await logout();
    if (result.success) {
      toast.success("Logged out successfully.");
      navigate("/admin/login");
    } else {
      toast.error("Logout failed.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07070c] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#e8a020]" />
      </div>
    );
  }

  if (!user) return null;

  const SidebarContent = () => (
    <>
      <div>
        <div className="mb-8">
          <Link to="/admin" className="font-['Barlow_Condensed'] text-2xl font-black uppercase text-[#e8a020]">
            THE CAPTURE
          </Link>
          <p className="text-[10px] text-[#8a8aa0] tracking-wider uppercase mt-1">Management CMS</p>
        </div>

        <nav className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-[#e8a020]/10 text-[#e8a020]"
                    : "text-[#8a8aa0] hover:text-[#f0ede8] hover:bg-white/[0.02]"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/[0.04] pt-6 space-y-4">
        <div className="flex flex-col min-w-0">
          <span className="text-sm font-semibold text-[#f0ede8] truncate">
            {user.name || user.email.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
          </span>
          <span className="text-[10px] text-[#8a8aa0] truncate mt-0.5">{user.email}</span>
          <span className="text-[9px] text-[#e8a020] uppercase font-bold tracking-wider mt-1.5">Administrator</span>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-red-950/20 hover:bg-red-900/30 border border-red-500/10 text-red-400 text-xs font-bold rounded-xl cursor-pointer transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          Log Out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#07070c] text-[#f0ede8] flex">

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar — desktop fixed, mobile slide-in */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 w-64 shrink-0 bg-[#0e0e18] border-r border-white/[0.04] flex flex-col justify-between p-6 transition-transform duration-300 md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Close button — mobile only */}
        <button
          onClick={() => setSidebarOpen(false)}
          className="absolute top-4 right-4 md:hidden text-[#8a8aa0] hover:text-[#f0ede8] transition-colors"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
        <SidebarContent />
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-y-auto h-screen min-w-0">
        {/* Top Navbar */}
        <header className="h-14 md:h-16 border-b border-white/[0.04] bg-[#0e0e18]/40 backdrop-blur-sm flex items-center justify-between px-4 md:px-8 shrink-0 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {/* Hamburger — mobile only */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden w-9 h-9 flex items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.06] text-[#f0ede8] shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-4.5 h-4.5" />
            </button>
            <h2 className="text-sm font-bold text-[#8a8aa0] truncate">
              {navigation.find((n) => n.href === location.pathname)?.name || "CMS Portal"}
            </h2>
          </div>
          <div className="shrink-0">
            <Link
              to="/"
              target="_blank"
              className="text-xs font-semibold text-[#e8a020] bg-[#e8a020]/10 hover:bg-[#e8a020]/20 px-3 md:px-4 py-2 rounded-xl transition-all whitespace-nowrap"
            >
              View Live Site
            </Link>
          </div>
        </header>

        {/* Content Outlet */}
        <main className="flex-1 p-4 md:p-8 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
