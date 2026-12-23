import {
  Users,
  ClipboardCheck,
  MapPin,
  Bell,
  Clock3,
  UserCheck,
  UserX,
  CalendarDays,
  ArrowUpRight,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

function AdminDashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const stats = [
    {
      title: "Total Employees",
      value: "120",
      icon: Users,
      color: "blue",
      description: "Registered employees",
    },
    {
      title: "Present Today",
      value: "98",
      icon: UserCheck,
      color: "green",
      description: "Employees present today",
    },
    {
      title: "Absent Today",
      value: "12",
      icon: UserX,
      color: "red",
      description: "Employees absent today",
    },
    {
      title: "Late Arrivals",
      value: "10",
      icon: Clock3,
      color: "orange",
      description: "Late check-ins today",
    },
  ];

  const colors = {
    blue: "bg-blue-100 text-blue-600",
    green: "bg-green-100 text-green-600",
    red: "bg-red-100 text-red-600",
    orange: "bg-orange-100 text-orange-600",
  };

  const quickActions = [
    {
      icon: Users,
      label: "Manage Employees",
      description: "View and manage employees",
      path: "/admin/employees",
    },
    {
      icon: ClipboardCheck,
      label: "View Attendance",
      description: "Check employee attendance",
      path: "/admin/attendance",
    },
    {
      icon: MapPin,
      label: "Manage Locations",
      description: "Manage office locations",
      path: "/admin/offices",
    },
    {
      icon: CalendarDays,
      label: "View Reports",
      description: "Attendance and employee reports",
      path: "/admin/reports",
    },
  ];

  return (
    <div className="min-h-full bg-slate-100">

      {/* Topbar */}
      <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 sm:px-5 md:px-8 py-3 sm:py-4 flex items-center justify-between gap-3">

        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl font-bold text-slate-800">
            Dashboard
          </h2>

          <p className="text-xs sm:text-sm text-slate-500 truncate">
            Welcome back, {user?.name || "Admin"}
          </p>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 shrink-0">

          <button
            type="button"
            className="relative text-slate-500 hover:text-blue-600 transition p-1"
            aria-label="Notifications"
          >
            <Bell size={21} />

            <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
          </button>

          <div className="flex items-center gap-2 sm:gap-3">

            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold shrink-0">
              {user?.name?.charAt(0)?.toUpperCase() || "A"}
            </div>

            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {user?.name || "Admin"}
              </p>

              <p className="text-xs text-slate-500">
                Administrator
              </p>
            </div>

          </div>
        </div>
      </header>

      {/* Dashboard Content */}
      <div className="p-4 sm:p-5 md:p-8">

        {/* Welcome Section */}
        <div className="mb-6 sm:mb-7">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-800">
            Overview
          </h2>

          <p className="text-slate-500 text-xs sm:text-sm mt-1">
            Here's what's happening in your organization today.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-5">

          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm hover:shadow-md transition min-w-0"
              >
                <div className="flex justify-between items-center gap-2">

                  <p className="text-xs sm:text-sm text-slate-500">
                    {item.title}
                  </p>

                  <div className={`p-2 sm:p-3 rounded-xl shrink-0 ${colors[item.color]}`}>
                    <Icon size={19} />
                  </div>

                </div>

                <h3 className="text-2xl sm:text-3xl font-bold text-slate-800 mt-4 sm:mt-5">
                  {item.value}
                </h3>

                <p className="text-[11px] sm:text-xs text-slate-400 mt-2">
                  {item.description}
                </p>
              </div>
            );
          })}

        </div>

        {/* Attendance Overview + Quick Actions */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-5 mt-5 sm:mt-7">

          {/* Attendance Overview */}
          <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 min-w-0">

            <div className="flex flex-wrap justify-between items-start sm:items-center gap-3 mb-6">

              <div>
                <h3 className="font-bold text-slate-800">
                  Today's Attendance
                </h3>

                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Employee attendance summary
                </p>
              </div>

              <span className="text-xs sm:text-sm text-slate-500">
                {new Date().toLocaleDateString("en-IN")}
              </span>

            </div>

            <div className="space-y-6">

              <AttendanceBar
                label="Present"
                value={98}
                total={120}
                color="bg-green-500"
              />

              <AttendanceBar
                label="Absent"
                value={12}
                total={120}
                color="bg-red-500"
              />

              <AttendanceBar
                label="Late Arrivals"
                value={10}
                total={120}
                color="bg-orange-500"
              />

            </div>

          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 min-w-0">

            <h3 className="font-bold text-slate-800 mb-2">
              Quick Actions
            </h3>

            <p className="text-xs sm:text-sm text-slate-500 mb-5">
              Manage your organization
            </p>

            <div className="space-y-3">

              {quickActions.map((action) => (
                <QuickAction
                  key={action.path}
                  icon={action.icon}
                  label={action.label}
                  description={action.description}
                  onClick={() => navigate(action.path)}
                />
              ))}

            </div>

          </div>

        </div>

        {/* Additional Information */}
        <div className="mt-5 sm:mt-7 bg-white rounded-2xl border border-slate-200 p-4 sm:p-6">

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

            <div className="min-w-0">
              <h3 className="font-bold text-slate-800">
                Attendance Management
              </h3>

              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Monitor attendance records and manage exceptions.
              </p>
            </div>

            <button
              onClick={() => navigate("/admin/attendance")}
              className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 transition shrink-0 self-start sm:self-auto"
            >
              View All
              <ArrowUpRight size={17} />
            </button>

          </div>

        </div>

      </div>
    </div>
  );
}

function AttendanceBar({ label, value, total, color }) {
  const percentage = total > 0 ? (value / total) * 100 : 0;

  return (
    <div>

      <div className="flex justify-between text-xs sm:text-sm mb-2 gap-2">

        <span className="text-slate-600">
          {label}
        </span>

        <span className="font-semibold text-slate-800 shrink-0">
          {value} / {total}
        </span>

      </div>

      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">

        <div
          className={`${color} h-full rounded-full transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        />

      </div>

    </div>
  );
}

function QuickAction({ icon: Icon, label, description, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 hover:border-blue-200 transition text-left group min-w-0"
    >

      <div className="p-2 rounded-lg bg-blue-50 group-hover:bg-blue-100 transition shrink-0">
        <Icon size={19} className="text-blue-600" />
      </div>

      <div className="flex-1 min-w-0">

        <p className="text-sm font-medium text-slate-700">
          {label}
        </p>

        <p className="text-xs text-slate-400 mt-0.5">
          {description}
        </p>

      </div>

      <ArrowUpRight
        size={16}
        className="text-slate-400 group-hover:text-blue-600 transition shrink-0"
      />

    </button>
  );
}

export default AdminDashboard;