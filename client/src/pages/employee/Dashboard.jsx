
import { useState, useContext } from "react";
import {
  LayoutDashboard,
  ClipboardCheck,
  History,
  LogOut,
  Bell,
  Menu,
  X,
  UserRound,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import MyAttendance from "./MyAttendance";
import Profile from "../profile/Profile";

function EmployeeDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);

  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const menuItems = [
    { label: "Dashboard", id: "dashboard", icon: LayoutDashboard },
    { label: "My Attendance", id: "attendance", icon: ClipboardCheck },
    { label: "Attendance History", id: "history", icon: History },
    { label: "My Profile", id: "profile", icon: UserRound },
  ];

  const handleMenuClick = (id) => {
    setActiveTab(id);
    setSidebarOpen(false);
  };

  return (
    <div className="h-dvh w-full overflow-hidden bg-slate-100 flex">

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 h-dvh bg-slate-950 text-white flex flex-col shrink-0 overflow-hidden transition-transform duration-300 md:relative md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="shrink-0 px-6 py-6 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">
              CWS<span className="text-blue-500">AMS</span>
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Employee Portal
            </p>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden text-slate-400 hover:text-white"
          >
            <X size={21} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5">
          <p className="text-xs uppercase tracking-wider text-slate-500 mb-4">
            My Workspace
          </p>

          <nav className="flex flex-col gap-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleMenuClick(item.id)}
                  className={`flex items-center gap-3 w-full shrink-0 px-3 py-3 rounded-xl text-sm transition ${
                    isActive
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-900/30"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <Icon size={19} className="shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User + Logout */}
        <div className="shrink-0 p-5 border-t border-slate-800 bg-slate-950">

          <button
            type="button"
            onClick={() => handleMenuClick("profile")}
            className={`flex items-center gap-3 mb-4 w-full text-left rounded-xl p-2 transition ${
              activeTab === "profile"
                ? "bg-slate-800"
                : "hover:bg-slate-900"
            }`}
          >
            <div className="w-10 h-10 shrink-0 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold overflow-hidden">
              {user?.profileImage ? (
                <img
                  src={user.profileImage}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                user?.name?.charAt(0)?.toUpperCase() || "E"
              )}
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">
                {user?.name || "Employee"}
              </p>
              <p className="text-xs text-slate-400">
                {user?.designation || "Employee"}
              </p>
            </div>
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 text-slate-400 hover:text-red-400 w-full px-3 py-2 rounded-lg transition hover:bg-slate-900"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 h-dvh overflow-y-auto overscroll-contain">

        {/* Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-5 md:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden text-slate-600"
            >
              <Menu size={23} />
            </button>

            <div>
              <h2 className="text-xl font-bold text-slate-800">
                {activeTab === "dashboard"
                  ? "Employee Dashboard"
                  : activeTab === "attendance"
                    ? "My Attendance"
                    : activeTab === "history"
                      ? "Attendance History"
                      : "My Profile"}
              </h2>

              <p className="text-sm text-slate-500">
                Welcome back, {user?.name || "Employee"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative text-slate-500 hover:text-blue-600">
              <Bell size={21} />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>

            <button
              type="button"
              onClick={() => handleMenuClick("profile")}
              className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold overflow-hidden"
            >
              {user?.profileImage ? (
                <img
                  src={user.profileImage}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                user?.name?.charAt(0)?.toUpperCase() || "E"
              )}
            </button>
          </div>
        </header>

        {/* Page Content */}
        {activeTab === "profile" ? (
          <Profile />
        ) : (
          <div className="p-4 md:p-8">

            {activeTab === "dashboard" && (
              <>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-slate-800">
                    Good day, {user?.name || "Employee"}!
                  </h2>

                  <p className="text-sm text-slate-500 mt-1">
                    Manage your attendance and track your working hours.
                  </p>
                </div>

                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  <div className="bg-white border border-slate-200 rounded-2xl p-6">
                    <p className="text-sm text-slate-500">Employee</p>
                    <h3 className="text-xl font-bold text-slate-800 mt-2">
                      {user?.name || "Employee"}
                    </h3>
                    <p className="text-sm text-slate-500 mt-1">
                      {user?.designation || "Team Member"}
                    </p>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl p-6">
                    <p className="text-sm text-slate-500">Department</p>
                    <h3 className="text-xl font-bold text-slate-800 mt-2">
                      {user?.department || "--"}
                    </h3>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl p-6">
                    <p className="text-sm text-slate-500">Attendance</p>
                    <h3 className="text-xl font-bold text-slate-800 mt-2">
                      Track your day
                    </h3>
                    <button
                      onClick={() => setActiveTab("attendance")}
                      className="mt-3 text-sm font-semibold text-blue-600 hover:text-blue-700"
                    >
                      Open attendance →
                    </button>
                  </div>
                </div>
              </>
            )}

            {activeTab === "attendance" && <MyAttendance />}

            {activeTab === "history" && (
              <MyAttendance showHistoryOnly />
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default EmployeeDashboard;
