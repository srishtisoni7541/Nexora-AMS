import { useState } from "react";
import {
  Users,
  CalendarCheck,
  FileText,
  ArrowLeft,
  UserCheck,
  UserX,
  Clock3,
  TrendingUp,
  MapPin,
} from "lucide-react";
import AdminPageShell, {
  SearchInput,
  StatusBadge,
} from "../layout/AdminPageShell";

// Demo employee report data
const reportData = [
  {
    id: 1,
    name: "Rahul Sharma",
    employeeCode: "EMP001",
    email: "rahul@example.com",
    department: "Development",
    designation: "Software Developer",
    present: 22,
    absent: 1,
    late: 2,
    workingDays: 23,
    attendance: "Present",
    dailyRecords: [
      { date: "22 Dec 2026", checkIn: "09:05 AM", checkOut: "06:10 PM", mode: "Office", status: "Present" },
      { date: "21 Dec 2026", checkIn: "09:00 AM", checkOut: "06:00 PM", mode: "Office", status: "Present" },
      { date: "20 Dec 2026", checkIn: "09:30 AM", checkOut: "06:15 PM", mode: "WFH", status: "Late" },
      { date: "19 Dec 2026", checkIn: "-", checkOut: "-", mode: "-", status: "Absent" },
    ],
  },
  {
    id: 2,
    name: "Amit Verma",
    employeeCode: "EMP002",
    email: "amit@example.com",
    department: "HR",
    designation: "HR Manager",
    present: 20,
    absent: 3,
    late: 4,
    workingDays: 23,
    attendance: "Present",
    dailyRecords: [
      { date: "22 Dec 2026", checkIn: "09:45 AM", checkOut: "06:00 PM", mode: "Office", status: "Late" },
      { date: "21 Dec 2026", checkIn: "09:10 AM", checkOut: "06:00 PM", mode: "Office", status: "Present" },
      { date: "20 Dec 2026", checkIn: "-", checkOut: "-", mode: "-", status: "Absent" },
    ],
  },
  {
    id: 3,
    name: "Priya Singh",
    employeeCode: "EMP003",
    email: "priya@example.com",
    department: "Finance",
    designation: "Accountant",
    present: 18,
    absent: 5,
    late: 1,
    workingDays: 23,
    attendance: "Absent",
    dailyRecords: [
      { date: "22 Dec 2026", checkIn: "-", checkOut: "-", mode: "-", status: "Absent" },
      { date: "21 Dec 2026", checkIn: "09:00 AM", checkOut: "06:00 PM", mode: "Office", status: "Present" },
      { date: "20 Dec 2026", checkIn: "09:15 AM", checkOut: "06:10 PM", mode: "WFH", status: "Present" },
    ],
  },
];

function Reports() {
  const [search, setSearch] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  const filtered = reportData.filter((item) =>
    `${item.name} ${item.employeeCode} ${item.department}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  if (selectedEmployee) {
    return (
      <EmployeeReport
        employee={selectedEmployee}
        onBack={() => setSelectedEmployee(null)}
      />
    );
  }

  return (
    <AdminPageShell
      title="Reports"
      description="Review employee attendance and organization reports."
    >
      <div className="mobile-page mobile-container space-y-6">
        {/* Summary Cards */}
        <div className="mobile-grid">
          <Stat
            title="Total Employees"
            value={120}
            icon={<Users size={20} />}
          />
          <Stat
            title="Working Days"
            value={23}
            icon={<CalendarCheck size={20} />}
          />
          <Stat
            title="Report Type"
            value="Monthly"
            icon={<FileText size={20} />}
          />
        </div>

        {/* Employee Report List */}
        <div className="mobile-card rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mobile-flex mb-5">
            <div className="min-w-0">
              <h3 className="font-bold text-slate-800">
                Employee Attendance Report
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Click any employee to view their detailed report.
              </p>
            </div>

            <div className="w-full sm:w-auto">
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search employees..."
              />
            </div>
          </div>

          <div className="mobile-table-wrapper">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-5 py-4">Employee</th>
                  <th className="px-5 py-4">Department</th>
                  <th className="px-5 py-4">Present</th>
                  <th className="px-5 py-4">Absent</th>
                  <th className="px-5 py-4">Attendance</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filtered.map((employee) => {
                  const percentage = employee.workingDays
                    ? Math.round(
                        (employee.present / employee.workingDays) * 100
                      )
                    : 0;

                  return (
                    <tr
                      key={employee.id}
                      onClick={() => setSelectedEmployee(employee)}
                      className="cursor-pointer transition hover:bg-blue-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                            {employee.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800">
                              {employee.name}
                            </p>
                            <p className="text-xs text-slate-400">
                              {employee.employeeCode}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {employee.department}
                      </td>
                      <td className="px-5 py-4 font-semibold text-green-600">
                        {employee.present}
                      </td>
                      <td className="px-5 py-4 font-semibold text-red-500">
                        {employee.absent}
                      </td>
                      <td className="px-5 py-4 font-semibold text-slate-700">
                        {percentage}%
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={employee.attendance} />
                      </td>
                    </tr>
                  );
                })}

                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan="6"
                      className="py-10 text-center text-slate-500"
                    >
                      No employees found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminPageShell>
  );
}

// Individual Employee Report
function EmployeeReport({ employee, onBack }) {
  const percentage = employee.workingDays
    ? Math.round((employee.present / employee.workingDays) * 100)
    : 0;

  const columns = [
    "Date",
    "Check In",
    "Check Out",
    "Work Mode",
    "Status",
  ];

  return (
    <AdminPageShell
      title="Employee Report"
      description="Individual attendance performance and daily records."
      action={
        <button
          onClick={onBack}
          className="mobile-full-width flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft size={17} />
          Back to Reports
        </button>
      }
    >
      <div className="mobile-page mobile-container space-y-6">
        {/* Employee Profile */}
        <div className="mobile-card mb-7 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mobile-flex">
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-2xl font-bold text-blue-700">
                {employee.name.charAt(0)}
              </div>

              <div className="min-w-0">
                <h2 className="break-words text-xl font-bold text-slate-800">
                  {employee.name}
                </h2>
                <p className="mt-1 break-words text-sm text-slate-500">
                  {employee.employeeCode} · {employee.designation}
                </p>
                <p className="break-all text-sm text-slate-500">
                  {employee.email}
                </p>
              </div>
            </div>
          </div>

          <div className="mobile-form-grid mt-6 border-t border-slate-100 pt-5">
            <div>
              <p className="text-xs text-slate-400">Department</p>
              <p className="mt-1 font-semibold text-slate-700">
                {employee.department}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Attendance Period</p>
              <p className="mt-1 font-semibold text-slate-700">
                Monthly Report
              </p>
            </div>
          </div>
        </div>

        {/* Employee Stats */}
        <div className="mobile-grid">
          <Stat
            title="Present Days"
            value={employee.present}
            icon={<UserCheck size={20} />}
            color="green"
          />
          <Stat
            title="Absent Days"
            value={employee.absent}
            icon={<UserX size={20} />}
            color="red"
          />
          <Stat
            title="Late Arrivals"
            value={employee.late}
            icon={<Clock3 size={20} />}
            color="orange"
          />
          <Stat
            title="Attendance Rate"
            value={`${percentage}%`}
            icon={<TrendingUp size={20} />}
            color="blue"
          />
        </div>

        {/* Attendance Progress */}
        <div className="mobile-card rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mobile-flex mb-4">
            <h3 className="font-bold text-slate-800">
              Attendance Performance
            </h3>
            <span className="font-bold text-blue-600">
              {percentage}%
            </span>
          </div>

          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all"
              style={{ width: `${percentage}%` }}
            />
          </div>

          <div className="mobile-flex mt-3 text-xs text-slate-500">
            <span>Present: {employee.present} days</span>
            <span>Total working days: {employee.workingDays}</span>
          </div>
        </div>

        {/* Daily Attendance History */}
        <div className="mobile-card rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="mb-5 font-bold text-slate-800">
            Daily Attendance History
          </h3>

          <div className="mobile-table-wrapper">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  {columns.map((column) => (
                    <th
                      key={column}
                      className="whitespace-nowrap px-5 py-4"
                    >
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {employee.dailyRecords.map((record, index) => (
                  <tr key={index} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-700">
                      {record.date}
                    </td>
                    <td className="px-5 py-4">{record.checkIn}</td>
                    <td className="px-5 py-4">{record.checkOut}</td>
                    <td className="px-5 py-4">
                      <span className="flex items-center gap-2">
                        {record.mode !== "-" && <MapPin size={15} />}
                        {record.mode}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={record.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminPageShell>
  );
}

function Stat({ title, value, icon, color = "blue" }) {
  const styles = {
    blue: "bg-blue-100 text-blue-600",
    green: "bg-green-100 text-green-600",
    red: "bg-red-100 text-red-600",
    orange: "bg-orange-100 text-orange-600",
  };

  return (
    <div className="mobile-card rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-500">{title}</p>
        <div className={`shrink-0 rounded-xl p-3 ${styles[color]}`}>
          {icon}
        </div>
      </div>

      <h3 className="mt-5 break-words text-2xl font-bold text-slate-800">
        {value}
      </h3>
    </div>
  );
}

export default Reports;