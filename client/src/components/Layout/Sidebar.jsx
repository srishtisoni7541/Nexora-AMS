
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
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";
import { logoutService } from "../../services/auth.service";

const sidebarMenus = {
  admin: [
    {
      label: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Employees",
      path: "/admin/employees",
      icon: Users,
    },
    {
      label: "Managers",
      path: "/admin/managers",
      icon: UserCheck,
    },
    {
      label: "Departments",
      path: "/admin/departments",
      icon: Building2,
    },
    {
      label: "Attendance",
      path: "/admin/attendance",
      icon: ClipboardCheck,
    },
    {
      label: "Office Locations",
      path: "/admin/offices",
      icon: MapPin,
    },
    {
      label: "Reports",
      path: "/admin/reports",
      icon: CalendarDays,
    },
    {
      label: "Company Policy",
      path: "/admin/company-policy",
      icon: Settings,
    },
  ],

  manager: [
    {
      label: "Dashboard",
      path: "/manager/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "My Team",
      path: "/manager/team",
      icon: Users,
    },
    {
      label: "Attendance",
      path: "/manager/attendance",
      icon: ClipboardCheck,
    },
    {
      label: "Reports",
      path: "/manager/reports",
      icon: FileText,
    },
  ],

  employee: [
    {
      label: "Dashboard",
      path: "/employee/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "My Attendance",
      path: "/employee/attendance",
      icon: ClipboardCheck,
    },
    {
      label: "Attendance History",
      path: "/employee/history",
      icon: CalendarDays,
    },
  ],
};

const roleTitles = {
  admin: "Administration",
  manager: "Manager Portal",
  employee: "Employee Portal",
};

function Sidebar({ role }) {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const currentRole = role || user?.role;
  const menuItems = sidebarMenus[currentRole] || [];

  const handleLogout = () => {
    logoutService();
    navigate("/login", { replace: true });
  };

  return (
    <aside className="w-64 min-h-screen bg-slate-950 text-white hidden md:flex flex-col shrink-0">

      {/* Brand */}
      <div className="px-6 py-6 border-b border-slate-800">
        <h1 className="text-2xl font-bold">
          CWS<span className="text-blue-500">AMS</span>
        </h1>

        <p className="text-xs text-slate-400 mt-1">
          {roleTitles[currentRole] || "Portal"}
        </p>
      </div>

      {/* Navigation */}
      <div className="p-5 flex-1">
        <p className="text-xs uppercase text-slate-500 mb-4">
          Main Menu
        </p>

        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end
                className={({ isActive }) =>
                  `flex items-center gap-3 w-full px-3 py-3 rounded-xl text-sm transition ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon size={19} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* User + Logout */}
      <div className="p-5 border-t border-slate-800">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">
              {user?.name || "User"}
            </p>

            <p className="text-xs text-slate-400 capitalize">
              {currentRole}
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 text-slate-400 hover:text-red-400 w-full px-3 py-2 transition"
        >
          <LogOut size={19} />
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
