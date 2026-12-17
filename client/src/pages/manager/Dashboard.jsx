
import {
  LayoutDashboard,
  Users,
  ClipboardCheck,
  CalendarDays,
  Clock3,
  UserCheck,
  UserX,
  Bell,
  LogOut,
  Search,
  ChevronRight,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { logoutService } from "../../services/auth.service";

function ManagerDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogout = () => {
    logoutService();
    navigate("/login");
  };

  const stats = [
    { title: "Team Members", value: "32", icon: Users, color: "blue" },
    { title: "Present Today", value: "27", icon: UserCheck, color: "green" },
    { title: "Absent Today", value: "3", icon: UserX, color: "red" },
    { title: "Late Arrivals", value: "2", icon: Clock3, color: "orange" },
  ];

  const employees = [
    { name: "Rahul Sharma", department: "Development", status: "Present", time: "09:02 AM" },
    { name: "Priya Verma", department: "Design", status: "Present", time: "09:15 AM" },
    { name: "Aman Patel", department: "Development", status: "Absent", time: "--" },
    { name: "Neha Singh", department: "HR", status: "Late", time: "10:10 AM" },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex">

      {/* Sidebar */}
      <aside className="w-64 bg-slate-950 text-white hidden md:flex flex-col">
        <div className="px-6 py-6 border-b border-slate-800">
          <h1 className="text-2xl font-bold">
            CWS<span className="text-blue-500">AMS</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">Manager Portal</p>
        </div>

        <div className="p-5">
          <p className="text-xs uppercase text-slate-500 mb-4">Workspace</p>

          <nav className="space-y-2">
            <SidebarItem icon={LayoutDashboard} label="Dashboard" active />
            <SidebarItem icon={Users} label="My Team" />
            <SidebarItem icon={ClipboardCheck} label="Attendance" />
            <SidebarItem icon={CalendarDays} label="Team Reports" />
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
            <h2 className="text-xl font-bold text-slate-800">Team Dashboard</h2>
            <p className="text-sm text-slate-500">
              Welcome back, {user?.name || "Manager"}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Bell size={21} className="text-slate-500" />
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              {user?.name?.charAt(0)?.toUpperCase() || "M"}
            </div>
          </div>
        </header>

        <div className="p-5 md:p-8">
          <div className="mb-7">
            <h2 className="text-2xl font-bold text-slate-800">Team Overview</h2>
            <p className="text-sm text-slate-500 mt-1">
              Monitor your team's attendance and daily activity.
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
                <div key={item.title} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                  <div className="flex justify-between items-center">
                    <p className="text-sm text-slate-500">{item.title}</p>
                    <div className={`p-3 rounded-xl ${colors[item.color]}`}>
                      <Icon size={21} />
                    </div>
                  </div>
                  <h3 className="text-3xl font-bold text-slate-800 mt-5">{item.value}</h3>
                  <p className="text-xs text-slate-400 mt-2">Today's overview</p>
                </div>
              );
            })}
          </div>

          {/* Team Attendance */}
          <div className="bg-white rounded-2xl border border-slate-200 mt-7">
            <div className="p-6 flex flex-wrap justify-between items-center gap-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-800">Team Attendance</h3>
                <p className="text-sm text-slate-500 mt-1">Today's employee status</p>
              </div>
              <button className="text-sm text-blue-600 font-semibold flex items-center gap-1">
                View All <ChevronRight size={16} />
              </button>
            </div>

            <div className="p-5 overflow-x-auto">
              <table className="w-full min-w-[600px] text-left">
                <thead>
                  <tr className="text-xs text-slate-500 border-b border-slate-100">
                    <th className="pb-4 font-medium">Employee</th>
                    <th className="pb-4 font-medium">Department</th>
                    <th className="pb-4 font-medium">Punch In</th>
                    <th className="pb-4 font-medium">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {employees.map((employee) => (
                    <tr key={employee.name} className="border-b border-slate-50 last:border-0">
                      <td className="py-4 font-semibold text-sm text-slate-800">{employee.name}</td>
                      <td className="py-4 text-sm text-slate-500">{employee.department}</td>
                      <td className="py-4 text-sm text-slate-500">{employee.time}</td>
                      <td className="py-4">
                        <StatusBadge status={employee.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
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

function StatusBadge({ status }) {
  const styles = {
    Present: "bg-green-100 text-green-700",
    Absent: "bg-red-100 text-red-700",
    Late: "bg-orange-100 text-orange-700",
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${styles[status]}`}>
      {status}
    </span>
  );
}

export default ManagerDashboard;
