import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Users,
  UserCheck,
  Coffee,
  LogOut,
  RefreshCw,
} from "lucide-react";

import AdminPageShell, {
  DataTable,
  SearchInput,
  StatusBadge,
} from "../layout/AdminPageShell";

import {
  getAdminAttendanceDashboard,
  getOrganizationAttendanceHistory,
} from "../../services/attendance.service";

function AdminAttendanceDashboard() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [summary, setSummary] = useState({
    employeesWithAttendance: 0,
    present: 0,
    onLunch: 0,
    checkedOut: 0,
    pendingReviews: 0,
    unresolvedExceptions: 0,
  });

  const [attendance, setAttendance] = useState([]);
  const [attendanceDate, setAttendanceDate] = useState("");

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalRecords: 0,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const limit = 10;

  // FORMAT TIME
  const formatTime = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    });
  };

  // FORMAT STATUS
  const formatStatus = (status) => {
    const statusMap = {
      present: "Present",
      on_lunch: "On Lunch",
      checked_out: "Checked Out",
    };

    return statusMap[status] || status || "Unknown";
  };

  // FETCH ATTENDANCE DATA
  const fetchAttendance = async () => {
    try {
      setLoading(true);
      setError("");

      // STEP 1: GET DASHBOARD SUMMARY
      const dashboardResponse =
        await getAdminAttendanceDashboard();

      const dashboardData = dashboardResponse || {};

      setSummary(
        dashboardData.summary || {
          employeesWithAttendance: 0,
          present: 0,
          onLunch: 0,
          checkedOut: 0,
          pendingReviews: 0,
          unresolvedExceptions: 0,
        }
      );

      const date = dashboardData.date;

      setAttendanceDate(date || "");

      // STEP 2: GET EMPLOYEE-WISE ATTENDANCE
      const historyResponse =
        await getOrganizationAttendanceHistory({
          fromDate: date,
          toDate: date,
          page: currentPage,
          limit,
        });

      setAttendance(historyResponse?.records || []);

      setPagination(
        historyResponse?.pagination || {
          currentPage: 1,
          totalPages: 1,
          totalRecords: 0,
        }
      );
    } catch (err) {
      console.error("Attendance fetch error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to fetch attendance records."
      );
    } finally {
      setLoading(false);
    }
  };

  // INITIAL FETCH + PAGINATION
  useEffect(() => {
    fetchAttendance();
  }, [currentPage]);

  // SEARCH
  const filteredAttendance = attendance.filter((record) => {
    const employee = record.employee || {};

    const searchText = [
      employee.name,
      employee.email,
      employee.employeeCode,
      employee.designation,
      employee.department?.name,
      employee.department,
      record.status,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchText.includes(search.toLowerCase().trim());
  });

  // TABLE DATA
  const rows = filteredAttendance.map((record) => {
    const employee = record.employee || {};

    const sessions = record.sessions || [];

    const firstSession = sessions[0];
    const lastSession = sessions[sessions.length - 1];

    return {
      ...record,

      id: record._id,

      employeeId: employee._id || employee.id,

      employeeCode: employee.employeeCode || "—",

      name: employee.name || "Unknown Employee",

      department:
        typeof employee.department === "object"
          ? employee.department?.name || "—"
          : employee.department || "—",

      checkIn: formatTime(firstSession?.checkInAt),

      checkOut: formatTime(lastSession?.checkOutAt),

      status: formatStatus(record.status),
    };
  });

  // TABLE COLUMNS
  const columns = [
    {
      key: "employeeCode",
      label: "Employee ID",
    },
    {
      key: "name",
      label: "Employee",
      render: (value, row) => (
        <button
          type="button"
          onClick={() =>
            navigate(
              `/admin/attendance/employee/${row.employeeId}`
            )
          }
          disabled={!row.employeeId}
          className="text-left font-semibold text-blue-600 transition hover:text-blue-800 hover:underline disabled:cursor-not-allowed disabled:text-slate-400"
          title="View monthly attendance"
        >
          {value}
          {row.employeeId && (
            <span className="ml-1">↗</span>
          )}
        </button>
      ),
    },
    {
      key: "department",
      label: "Department",
    },
    {
      key: "checkIn",
      label: "Check In",
    },
    {
      key: "checkOut",
      label: "Check Out",
    },
    {
      key: "status",
      label: "Status",
      render: (value) => (
        <StatusBadge status={value} />
      ),
    },
  ];

  return (
    <AdminPageShell
      title="Attendance"
      description="Monitor employee attendance and working status."
      action={
        <button
          type="button"
          onClick={fetchAttendance}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />

          Refresh
        </button>
      }
    >
      {/* ATTENDANCE DATE */}
      {attendanceDate && (
        <div className="mb-5 text-sm text-slate-500">
          Attendance Date:{" "}
          <span className="font-semibold text-slate-700">
            {attendanceDate}
          </span>
        </div>
      )}

      {/* STAT CARDS */}
      <div className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          title="Employees With Attendance"
          value={summary.employeesWithAttendance}
          icon={<Users />}
        />

        <Stat
          title="Present"
          value={summary.present}
          icon={<UserCheck />}
        />

        <Stat
          title="On Lunch"
          value={summary.onLunch}
          icon={<Coffee />}
        />

        <Stat
          title="Checked Out"
          value={summary.checkedOut}
          icon={<LogOut />}
        />
      </div>

      {/* ADDITIONAL SUMMARY */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-medium text-amber-700">
            Pending Auto Checkout Reviews
          </p>

          <p className="mt-2 text-2xl font-bold text-amber-800">
            {summary.pendingReviews}
          </p>
        </div>

        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-700">
            Unresolved Exceptions
          </p>

          <p className="mt-2 text-2xl font-bold text-red-800">
            {summary.unresolvedExceptions}
          </p>
        </div>
      </div>

      {/* TABLE HEADER */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-slate-800">
            Today's Attendance Records
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Total records: {pagination.totalRecords}
          </p>
        </div>

        <div className="w-full sm:w-72">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search attendance..."
          />
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* TABLE */}
      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">
          <RefreshCw
            size={25}
            className="mx-auto mb-3 animate-spin"
          />

          Fetching attendance records...
        </div>
      ) : (
        <DataTable
          columns={columns}
          rows={rows}
        />
      )}

      {/* PAGINATION */}
      <div className="mt-5 flex items-center justify-between">
        <p className="text-sm text-slate-500">
          Total records: {pagination.totalRecords}
        </p>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={
              currentPage <= 1 || loading
            }
            onClick={() =>
              setCurrentPage((prev) => prev - 1)
            }
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40"
          >
            Previous
          </button>

          <span className="text-sm text-slate-600">
            {pagination.currentPage || currentPage} /{" "}
            {Math.max(1, pagination.totalPages || 1)}
          </span>

          <button
            type="button"
            disabled={
              currentPage >= (pagination.totalPages || 1) ||
              loading
            }
            onClick={() =>
              setCurrentPage((prev) => prev + 1)
            }
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </AdminPageShell>
  );
}

// STAT CARD
function Stat({ title, value, icon }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-2 text-sm text-slate-500">
        {title}

        <span className="text-blue-600">
          {icon}
        </span>
      </div>

      <p className="mt-4 text-3xl font-bold text-slate-800">
        {value}
      </p>
    </div>
  );
}

export default AdminAttendanceDashboard;