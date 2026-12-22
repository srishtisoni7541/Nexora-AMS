
import { useState } from "react";
import { History } from "lucide-react";
import AdminPageShell, { DataTable, SearchInput, StatusBadge } from "../layout/AdminPageShell";

const history = [
  { id: 1, employee: "Rahul Sharma", employeeCode: "EMP001", date: "22 Dec 2026", checkIn: "09:05 AM", checkOut: "06:10 PM", status: "Present" },
  { id: 2, employee: "Amit Verma", employeeCode: "EMP002", date: "22 Dec 2026", checkIn: "09:45 AM", checkOut: "-", status: "Late" },
  { id: 3, employee: "Priya Singh", employeeCode: "EMP003", date: "22 Dec 2026", checkIn: "-", checkOut: "-", status: "Absent" },
  { id: 4, employee: "Neha Jain", employeeCode: "EMP004", date: "21 Dec 2026", checkIn: "09:00 AM", checkOut: "06:00 PM", status: "Present" },
];

function AttendanceHistory() {
  const [search, setSearch] = useState("");

  const filtered = history.filter((item) =>
    `${item.employee} ${item.employeeCode} ${item.date} ${item.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const columns = [
    { key: "employeeCode", label: "Employee ID" },
    { key: "employee", label: "Employee" },
    { key: "date", label: "Date" },
    { key: "checkIn", label: "Check In" },
    { key: "checkOut", label: "Check Out" },
    { key: "status", label: "Status", render: (value) => <StatusBadge status={value} /> },
  ];

  return (
    <AdminPageShell
      title="Attendance History"
      description="View employee attendance records and previous activity."
    >
      <div className="flex flex-wrap justify-between items-center gap-4 mb-5">
        <div className="flex items-center gap-2">
          <History size={20} className="text-blue-600" />
          <h3 className="font-bold text-slate-800">Attendance Records</h3>
        </div>

        <SearchInput value={search} onChange={setSearch} placeholder="Search history..." />
      </div>

      <DataTable columns={columns} rows={filtered} />
    </AdminPageShell>
  );
}

export default AttendanceHistory;
