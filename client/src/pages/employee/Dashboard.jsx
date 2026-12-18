
import {
  LayoutDashboard,
  ClipboardCheck,
  LogOut,
  Bell,
} from "lucide-react";

import { useContext } from "react";
import { NavLink, useNavigate } from "react-router-dom";

import { AuthContext } from "../../context/AuthContext";

function EmployeeDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const menuItems = [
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
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex">

      {/* Sidebar */}
      <aside className="w-64 bg-slate-950 text-white hidden md:flex flex-col shrink-0">

        <div className="px-6 py-6 border-b border-slate-800">
          <h1 className="text-2xl font-bold">
            CWS<span className="text-blue-500">AMS</span>
          </h1>

          <p className="text-xs text-slate-400 mt-1">
            Employee Portal
          </p>
        </div>

        <div className="p-5 flex-1">
          <p className="text-xs uppercase text-slate-500 mb-4">
            My Workspace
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
              {user?.name?.charAt(0)?.toUpperCase() || "E"}
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">
                {user?.name || "Employee"}
              </p>

              <p className="text-xs text-slate-400">
                Employee
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 text-slate-400 hover:text-red-400 w-full px-3 py-2"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">

        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-5 md:px-8 py-4 flex justify-between items-center">

          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Employee Dashboard
            </h2>

            <p className="text-sm text-slate-500">
              Welcome back, {user?.name || "Employee"}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Bell size={21} className="text-slate-500" />

            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              {user?.name?.charAt(0)?.toUpperCase() || "E"}
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-4 md:p-8">

          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-800">
              Good day, {user?.name || "Employee"}!
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Manage your attendance and track your working hours.
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-6">
            <h3 className="text-lg font-semibold text-slate-800">
              Welcome to your workspace
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Open My Attendance from the sidebar to check in,
              check out, manage lunch breaks and view attendance history.
            </p>

            <NavLink
              to="/employee/attendance"
              className="inline-flex mt-5 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Open My Attendance
            </NavLink>
          </div>

        </div>
      </main>
    </div>
  );
}

export default EmployeeDashboard;
