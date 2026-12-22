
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
import AdminPageShell, { SearchInput, StatusBadge } from "../layout/AdminPageShell";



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

  // Individual employee report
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
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-7">
        <Stat
          title="Total Employees"
          value={120}
          icon={<Users />}
        />

        <Stat
          title="Working Days"
          value={23}
          icon={<CalendarCheck />}
        />

        <Stat
          title="Report Type"
          value="Monthly"
          icon={<FileText />}
        />
      </div>

      {/* Employee Report List */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5">

        <div className="flex flex-wrap justify-between items-center gap-4 mb-5">
          <div>
            <h3 className="font-bold text-slate-800">
              Employee Attendance Report
            </h3>

            <p className="text-xs text-slate-500 mt-1">
              Click any employee to view their detailed report.
            </p>
          </div>

          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search employees..."
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">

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
                    className="cursor-pointer hover:bg-blue-50 transition"
                  >

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">

                        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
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

                    <td className="px-5 py-4">
                      <span className="font-semibold text-slate-700">
                        {percentage}%
                      </span>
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
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft size={17} />
          Back to Reports
        </button>
      }
    >

      {/* Employee Profile */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-7">

        <div className="flex flex-wrap items-center gap-4">

          <div className="w-16 h-16 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center text-2xl font-bold">
            {employee.name.charAt(0)}
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-800">
              {employee.name}
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              {employee.employeeCode} · {employee.designation}
            </p>

            <p className="text-sm text-slate-500">
              {employee.email}
            </p>
          </div>

        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 pt-5 border-t border-slate-100">

          <div>
            <p className="text-xs text-slate-400">Department</p>
            <p className="font-semibold text-slate-700 mt-1">
              {employee.department}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">Attendance Period</p>
            <p className="font-semibold text-slate-700 mt-1">
              Monthly Report
            </p>
          </div>

        </div>

      </div>

      {/* Employee Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-7">

        <Stat
          title="Present Days"
          value={employee.present}
          icon={<UserCheck />}
          color="green"
        />

        <Stat
          title="Absent Days"
          value={employee.absent}
          icon={<UserX />}
          color="red"
        />

        <Stat
          title="Late Arrivals"
          value={employee.late}
          icon={<Clock3 />}
          color="orange"
        />

        <Stat
          title="Attendance Rate"
          value={`${percentage}%`}
          icon={<TrendingUp />}
          color="blue"
        />

      </div>

      {/* Attendance Progress */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-7">

        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-slate-800">
            Attendance Performance
          </h3>

          <span className="font-bold text-blue-600">
            {percentage}%
          </span>
        </div>

        <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-blue-600 rounded-full transition-all"
            style={{ width: `${percentage}%` }}
          />
        </div>

        <div className="flex justify-between text-xs text-slate-500 mt-3">
          <span>Present: {employee.present} days</span>
          <span>Total working days: {employee.workingDays}</span>
        </div>

      </div>

      {/* Daily Attendance History */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5">

        <h3 className="font-bold text-slate-800 mb-5">
          Daily Attendance History
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">

            <thead className="bg-slate-50 text-slate-500">
              <tr>
                {columns.map((column) => (
                  <th key={column} className="px-5 py-4 whitespace-nowrap">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {employee.dailyRecords.map((record, index) => (
                <tr key={index} className="hover:bg-slate-50">

                  <td className="px-5 py-4 font-medium text-slate-700">
                    {record.date}
                  </td>

                  <td className="px-5 py-4">
                    {record.checkIn}
                  </td>

                  <td className="px-5 py-4">
                    {record.checkOut}
                  </td>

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
    <div className="bg-white rounded-2xl border border-slate-200 p-5">

      <div className="flex justify-between items-center">

        <p className="text-sm text-slate-500">
          {title}
        </p>

        <div className={`p-3 rounded-xl ${styles[color]}`}>
          {icon}
        </div>

      </div>

      <h3 className="text-2xl font-bold text-slate-800 mt-5">
        {value}
      </h3>

    </div>
  );
}

export default Reports;
