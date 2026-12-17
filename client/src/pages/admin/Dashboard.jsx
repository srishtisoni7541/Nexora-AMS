
import {
  Users,
  ClipboardCheck,
  MapPin,
  Bell,
  Clock3,
  UserCheck,
  UserX,
  CalendarDays,
} from "lucide-react";
import Sidebar from "../../components/Layout/Sidebar";


function AdminDashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const stats = [
    {
      title: "Total Employees",
      value: "120",
      icon: Users,
      color: "blue",
    },
    {
      title: "Present Today",
      value: "98",
      icon: UserCheck,
      color: "green",
    },
    {
      title: "Absent Today",
      value: "12",
      icon: UserX,
      color: "red",
    },
    {
      title: "Late Arrivals",
      value: "10",
      icon: Clock3,
      color: "orange",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex">

      {/* Common Role Based Sidebar */}
      <Sidebar role="admin" />

      {/* Main Content */}
      <main className="flex-1 min-w-0">

        {/* Topbar */}
        <header className="bg-white border-b border-slate-200 px-5 md:px-8 py-4 flex items-center justify-between gap-4">

          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Dashboard
            </h2>
            <p className="text-sm text-slate-500">
              Welcome back, {user?.name || "Admin"}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button className="text-slate-500 hover:text-blue-600">
              <Bell size={21} />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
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

        {/* Dashboard Body */}
        <div className="p-5 md:p-8">

          <div className="mb-7">
            <h2 className="text-2xl font-bold text-slate-800">
              Overview
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              Here's what's happening in your organization today.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

            {stats.map((item) => {
              const Icon = item.icon;

              const colors = {
                blue: "bg-blue-100 text-blue-600",
                green: "bg-green-100 text-green-600",
                red: "bg-red-100 text-red-600",
                orange: "bg-orange-100 text-orange-600",
              };

              return (
                <div
                  key={item.title}
                  className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm"
                >
                  <div className="flex justify-between items-center">
                    <p className="text-sm text-slate-500">
                      {item.title}
                    </p>

                    <div className={`p-3 rounded-xl ${colors[item.color]}`}>
                      <Icon size={21} />
                    </div>
                  </div>

                  <h3 className="text-3xl font-bold text-slate-800 mt-5">
                    {item.value}
                  </h3>

                  <p className="text-xs text-slate-400 mt-2">
                    Today's overview
                  </p>
                </div>
              );
            })}

          </div>

          {/* Attendance Overview */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 mt-7">

            <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="font-bold text-slate-800">
                    Today's Attendance
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Employee attendance summary
                  </p>
                </div>

                <span className="text-sm text-slate-500">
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
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h3 className="font-bold text-slate-800 mb-2">
                Quick Actions
              </h3>

              <p className="text-sm text-slate-500 mb-5">
                Manage your organization
              </p>

              <div className="space-y-3">
                <QuickAction
                  icon={Users}
                  label="Manage Employees"
                />
                <QuickAction
                  icon={ClipboardCheck}
                  label="View Attendance"
                />
                <QuickAction
                  icon={MapPin}
                  label="Manage Locations"
                />
                <QuickAction
                  icon={CalendarDays}
                  label="View Reports"
                />
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}

function AttendanceBar({ label, value, total, color }) {
  return (
    <div>
      <div className="flex justify-between text-sm mb-2">
        <span className="text-slate-600">{label}</span>
        <span className="font-semibold text-slate-800">
          {value} / {total}
        </span>
      </div>

      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
        <div
          className={`${color} h-full rounded-full`}
          style={{ width: `${(value / total) * 100}%` }}
        />
      </div>
    </div>
  );
}

function QuickAction({ icon: Icon, label }) {
  return (
    <button className="w-full flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition text-left">
      <Icon size={19} className="text-blue-600" />
      <span className="text-sm font-medium text-slate-700">
        {label}
      </span>
    </button>
  );
}

export default AdminDashboard;
