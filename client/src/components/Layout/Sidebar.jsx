import {
  LayoutDashboard,
  Users,
  ClipboardCheck,
  Building2,
  MapPin,
  Settings,
  LogOut,
  CalendarDays,
  UserCheck,
  FileText,
  AlertTriangle,
  Menu,
  X,
} from "lucide-react";

import {
  NavLink,
  useNavigate,
  useLocation,
} from "react-router-dom";

import { useEffect, useState } from "react";
import { logoutService } from "../../services/auth.service";

const sidebarMenus = {
  admin: [
    { label: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Employees", path: "/admin/employees", icon: Users },
    { label: "Managers", path: "/admin/managers", icon: UserCheck },
    { label: "Departments", path: "/admin/departments", icon: Building2 },
    { label: "Attendance", path: "/admin/attendance", icon: ClipboardCheck },
    {
      label: "Attendance Exceptions",
      path: "/admin/attendance/exceptions",
      icon: AlertTriangle,
    },
    { label: "Office Locations", path: "/admin/offices", icon: MapPin },
    { label: "Reports", path: "/admin/reports", icon: CalendarDays },
    { label: "Company Policy", path: "/admin/company-policy", icon: Settings },
  ],

  manager: [
    { label: "Dashboard", path: "/manager/dashboard", icon: LayoutDashboard },
    { label: "My Team", path: "/manager/team", icon: Users },
    { label: "Attendance", path: "/manager/attendance", icon: ClipboardCheck },
    { label: "Reports", path: "/manager/reports", icon: FileText },
  ],

  employee: [
    { label: "Dashboard", path: "/employee/dashboard", icon: LayoutDashboard },
    { label: "My Attendance", path: "/employee/attendance", icon: ClipboardCheck },
    { label: "Attendance History", path: "/employee/history", icon: CalendarDays },
  ],
};

const roleTitles = {
  admin: "Administration",
  manager: "Manager Portal",
  employee: "Employee Portal",
};

function Sidebar({ role }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const [user, setUser] = useState(() => {
    return JSON.parse(localStorage.getItem("user") || "null");
  });

  const currentRole = role || user?.role;
  const menuItems = sidebarMenus[currentRole] || [];

  // Refresh user details after profile update
  useEffect(() => {
    const refreshUser = () => {
      setUser(
        JSON.parse(localStorage.getItem("user") || "null")
      );
    };

    window.addEventListener("user-profile-updated", refreshUser);

    return () => {
      window.removeEventListener("user-profile-updated", refreshUser);
    };
  }, []);

  // Close mobile sidebar after navigation
  useEffect(() => {
    setIsMobileOpen(false);
  }, [location.pathname]);

  // Prevent background scrolling when mobile sidebar is open
  useEffect(() => {
    document.body.style.overflow = isMobileOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileOpen]);

  const handleLogout = async () => {
    try {
      await logoutService();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const handleProfileClick = () => {
    setIsMobileOpen(false);
    navigate(`/${currentRole}/profile`);
  };

  const sidebarContent = (
    <>
      {/* Brand */}
      <div className="shrink-0 px-6 py-6 border-b border-slate-800 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            CWS<span className="text-blue-500">AMS</span>
          </h1>

          <p className="text-xs text-slate-400 mt-1">
            {roleTitles[currentRole] || "Portal"}
          </p>
        </div>

        {/* Mobile Close Button */}
        <button
          onClick={() => setIsMobileOpen(false)}
          className="md:hidden p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
          aria-label="Close sidebar"
        >
          <X size={22} />
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5">
        <p className="text-xs uppercase tracking-wider text-slate-500 mb-4">
          Main Menu
        </p>

        <nav className="flex flex-col gap-2">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end
                className={({ isActive }) =>
                  `flex items-center gap-3 w-full shrink-0 px-3 py-3 rounded-xl text-sm transition ${
                    isActive
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-900/30"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon size={19} className="shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* User Profile + Logout */}
      <div className="shrink-0 p-5 border-t border-slate-800 bg-slate-950">
        <button
          type="button"
          onClick={handleProfileClick}
          className="flex items-center gap-3 mb-4 w-full text-left rounded-xl p-2 hover:bg-slate-900 transition"
        >
          <div className="w-10 h-10 shrink-0 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold overflow-hidden">
            {user?.profileImage ? (
              <img
                src={user.profileImage}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              user?.name?.charAt(0)?.toUpperCase() || "U"
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold truncate">
              {user?.name || "User"}
            </p>

            <p className="text-xs text-slate-400 capitalize">
              {currentRole}
            </p>
          </div>
        </button>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 text-slate-400 hover:text-red-400 w-full px-3 py-2 rounded-lg transition hover:bg-slate-900"
        >
          <LogOut size={19} className="shrink-0" />
          Logout
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Header */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-40 h-16 bg-slate-950 text-white flex items-center justify-between px-4 border-b border-slate-800 shadow-lg">
        <div>
          <h1 className="text-xl font-bold">
            CWS<span className="text-blue-500">AMS</span>
          </h1>

          <p className="text-[10px] text-slate-400">
            {roleTitles[currentRole] || "Portal"}
          </p>
        </div>

        <button
          onClick={() => setIsMobileOpen(true)}
          className="p-2 rounded-lg hover:bg-slate-800 transition"
          aria-label="Open sidebar"
          aria-expanded={isMobileOpen}
        >
          <Menu size={25} />
        </button>
      </header>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px]"
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={`md:hidden fixed inset-y-0 left-0 z-[60] flex flex-col w-[280px] max-w-[85vw] bg-slate-950 text-white shadow-2xl transition-transform duration-300 ease-in-out ${
          isMobileOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col fixed inset-y-0 left-0 z-40 w-64 h-dvh bg-slate-950 text-white overflow-hidden">
        {sidebarContent}
      </aside>
    </>
  );
}

export default Sidebar;