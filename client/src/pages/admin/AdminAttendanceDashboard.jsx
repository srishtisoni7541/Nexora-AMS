
import { useState } from "react";
import { Users, UserCheck, UserX, Clock3 } from "lucide-react";
import AdminPageShell, { DataTable, SearchInput, StatusBadge } from "../layout/AdminPageShell";

const attendance = [
  { id: 1, name: "Rahul Sharma", employeeCode: "EMP001", checkIn: "09:05 AM", checkOut: "06:10 PM", status: "Present" },
  { id: 2, name: "Amit Verma", employeeCode: "EMP002", checkIn: "09:45 AM", checkOut: "-", status: "Late" },
  { id: 3, name: "Priya Singh", employeeCode: "EMP003", checkIn: "-", checkOut: "-", status: "Absent" },
  { id: 4, name: "Neha Jain", employeeCode: "EMP004", checkIn: "09:00 AM", checkOut: "06:00 PM", status: "Present" },
];

function AdminAttendanceDashboard() {
  const [search, setSearch] = useState("");

  const filtered = attendance.filter((item) =>
    `${item.name} ${item.employeeCode} ${item.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const present = attendance.filter(a => a.status === "Present").length;
  const absent = attendance.filter(a => a.status === "Absent").length;
  const late = attendance.filter(a => a.status === "Late").length;

  const columns = [
    { key: "employeeCode", label: "Employee ID" },
    { key: "name", label: "Employee" },
    { key: "checkIn", label: "Check In" },
    { key: "checkOut", label: "Check Out" },
    { key: "status", label: "Status", render: (value) => <StatusBadge status={value} /> },
  ];

  return (
    <AdminPageShell
      title="Attendance"
      description="Monitor today's employee attendance."
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-7">
        <Stat title="Total Employees" value={120} icon={<Users />} />
        <Stat title="Present" value={present} icon={<UserCheck />} />
        <Stat title="Absent" value={absent} icon={<UserX />} />
        <Stat title="Late Arrivals" value={late} icon={<Clock3 />} />
      </div>

      <div className="flex flex-wrap justify-between items-center gap-4 mb-5">
        <h3 className="font-bold text-slate-800">Today's Records</h3>
        <SearchInput value={search} onChange={setSearch} placeholder="Search attendance..." />
      </div>

      <DataTable columns={columns} rows={filtered} />
    </AdminPageShell>
  );
}

function Stat({ title, value, icon }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between text-sm text-slate-500">
        {title}
        <span className="text-blue-600">{icon}</span>
      </div>
      <p className="mt-4 text-3xl font-bold text-slate-800">{value}</p>
    </div>
  );
}

export default AdminAttendanceDashboard;
