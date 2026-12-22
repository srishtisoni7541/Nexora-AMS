
import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import AdminPageShell, { DataTable, SearchInput, StatusBadge } from "../layout/AdminPageShell";

const exceptions = [
  { id: 1, employee: "Amit Verma", employeeCode: "EMP002", date: "22 Dec 2026", type: "Late Arrival", time: "09:45 AM", status: "Pending" },
  { id: 2, employee: "Neha Jain", employeeCode: "EMP004", date: "22 Dec 2026", type: "Missed Check Out", time: "06:00 PM", status: "Pending" },
  { id: 3, employee: "Rahul Sharma", employeeCode: "EMP001", date: "21 Dec 2026", type: "Attendance Correction", time: "09:05 AM", status: "Approved" },
];

function AttendanceException() {
  const [search, setSearch] = useState("");

  const filtered = exceptions.filter((item) =>
    `${item.employee} ${item.employeeCode} ${item.type} ${item.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const columns = [
    { key: "employeeCode", label: "Employee ID" },
    { key: "employee", label: "Employee" },
    { key: "date", label: "Date" },
    { key: "type", label: "Exception Type" },
    { key: "time", label: "Time" },
    { key: "status", label: "Status", render: (value) => <StatusBadge status={value} /> },
  ];

  return (
    <AdminPageShell
      title="Attendance Exceptions"
      description="Review attendance irregularities and correction requests."
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-7">
        <Stat title="Total Exceptions" value={exceptions.length} />
        <Stat title="Pending Review" value={exceptions.filter(e => e.status === "Pending").length} />
        <Stat title="Approved" value={exceptions.filter(e => e.status === "Approved").length} />
      </div>

      <div className="flex flex-wrap justify-between items-center gap-4 mb-5">
        <div className="flex items-center gap-2">
          <AlertTriangle className="text-orange-500" size={20} />
          <h3 className="font-bold text-slate-800">Exception Records</h3>
        </div>

        <SearchInput value={search} onChange={setSearch} placeholder="Search exceptions..." />
      </div>

      <DataTable columns={columns} rows={filtered} />
    </AdminPageShell>
  );
}

function Stat({ title, value }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <p className="text-sm text-slate-500">{title}</p>
      <h3 className="text-2xl font-bold text-slate-800 mt-3">{value}</h3>
    </div>
  );
}

export default AttendanceException;
