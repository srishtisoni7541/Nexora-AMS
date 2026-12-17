
import {
  LayoutDashboard,
  Clock3,
  CalendarDays,
  ClipboardCheck,
  LogOut,
  Bell,
  MapPin,
  Coffee,
  Timer,
  UserCheck,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { logoutService } from "../../services/auth.service";

function EmployeeDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogout = () => {
    logoutService();
    navigate("/login");
  };

  const attendance = [
    { day: "Monday", date: "14 Dec", checkIn: "09:05 AM", checkOut: "06:10 PM", status: "Present" },
    { day: "Tuesday", date: "15 Dec", checkIn: "09:15 AM", checkOut: "06:00 PM", status: "Present" },
    { day: "Wednesday", date: "16 Dec", checkIn: "09:45 AM", checkOut: "06:20 PM", status: "Late" },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex">

      {/* Sidebar */}
      <aside className="w-64 bg-slate-950 text-white hidden md:flex flex-col">
        <div className="px-6 py-6 border-b border-slate-800">
          <h1 className="text-2xl font-bold">
            CWS<span className="text-blue-500">AMS</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">Employee Portal</p>
        </div>

        <div className="p-5">
          <p className="text-xs uppercase text-slate-500 mb-4">My Workspace</p>
          <nav className="space-y-2">
            <SidebarItem icon={LayoutDashboard} label="Dashboard" active />
            <SidebarItem icon={ClipboardCheck} label="My Attendance" />
            <SidebarItem icon={CalendarDays} label="Attendance History" />
          </nav>
        </div>

        <div className="mt-auto p-5 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 text-slate-400 hover:text-red-400 w-full px-3 py-2"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0">
        <header className="bg-white border-b border-slate-200 px-5 md:px-8 py-4 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-slate-800">My Dashboard</h2>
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

        <div className="p-5 md:p-8">
          <div className="mb-7">
            <h2 className="text-2xl font-bold text-slate-800">Good day, {user?.name || "Employee"}!</h2>
            <p className="text-sm text-slate-500 mt-1">
              Here's your attendance summary.
            </p>
          </div>

          {/* Today's Status */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-6">
            <div className="flex flex-wrap justify-between items-center gap-4">
              <div>
                <p className="text-sm text-slate-500">Today's Attendance</p>
                <h3 className="text-2xl font-bold text-slate-800 mt-2">Not Punched In</h3>
                <p className="text-sm text-slate-400 mt-2">
                  Your attendance has not started yet.
                </p>
              </div>

              <button
                disabled
                className="px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold opacity-50 cursor-not-allowed"
              >
                Punch In
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            <StatCard icon={Clock3} title="Working Hours" value="00h 00m" color="blue" />
            <StatCard icon={UserCheck} title="Present Days" value="22" color="green" />
            <StatCard icon={CalendarDays} title="Absent Days" value="02" color="red" />
            <StatCard icon={Coffee} title="Lunch Break" value="Not Started" color="orange" />
          </div>

          {/* Work Information */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 mt-7">
            <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-6">
              <h3 className="font-bold text-slate-800 mb-5">My Attendance History</h3>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[550px] text-left">
                  <thead>
                    <tr className="text-xs text-slate-500 border-b border-slate-100">
                      <th className="pb-4 font-medium">Day</th>
                      <th className="pb-4 font-medium">Punch In</th>
                      <th className="pb-4 font-medium">Punch Out</th>
                      <th className="pb-4 font-medium">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {attendance.map((item) => (
                      <tr key={item.date} className="border-b border-slate-50 last:border-0">
                        <td className="py-4">
                          <p className="text-sm font-semibold text-slate-800">{item.day}</p>
                          <p className="text-xs text-slate-400">{item.date}</p>
                        </td>
                        <td className="py-4 text-sm text-slate-600">{item.checkIn}</td>
                        <td className="py-4 text-sm text-slate-600">{item.checkOut}</td>
                        <td className="py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            item.status === "Present"
                              ? "bg-green-100 text-green-700"
                              : "bg-orange-100 text-orange-700"
                          }`}>
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h3 className="font-bold text-slate-800 mb-5">Office Information</h3>

              <div className="flex gap-3 items-start mb-5">
                <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
                  <MapPin size={20} />
                </div>
                <div>
                  <p className="font-semibold text-sm text-slate-800">Office Location</p>
                  <p className="text-xs text-slate-500 mt-1">Office location will appear here</p>
                </div>
              </div>

              <div className="flex gap-3 items-start">
                <div className="p-3 bg-green-100 text-green-600 rounded-xl">
                  <Timer size={20} />
                </div>
                <div>
                  <p className="font-semibold text-sm text-slate-800">Office Timing</p>
                  <p className="text-xs text-slate-500 mt-1">As per company policy</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function SidebarItem({ icon: Icon, label, active = false }) {
  return (
    <button className={`flex items-center gap-3 w-full px-3 py-3 rounded-xl text-sm transition ${
      active ? "bg-blue-600 text-white" : "text-slate-400 hover:bg-slate-800 hover:text-white"
    }`}>
      <Icon size={19} />
      {label}
    </button>
  );
}

function StatCard({ icon: Icon, title, value, color }) {
  const colors = {
    blue: "bg-blue-100 text-blue-600",
    green: "bg-green-100 text-green-600",
    red: "bg-red-100 text-red-600",
    orange: "bg-orange-100 text-orange-600",
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">{title}</p>
        <div className={`p-3 rounded-xl ${colors[color]}`}>
          <Icon size={21} />
        </div>
      </div>
      <h3 className="text-2xl font-bold text-slate-800 mt-5">{value}</h3>
    </div>
  );
}

export default EmployeeDashboard;
