import { useCallback, useEffect, useMemo, useState } from "react";

import { AlertTriangle, CheckCircle, RefreshCw } from "lucide-react";

import AdminPageShell, {
  SearchInput,
  StatusBadge,
} from "../layout/AdminPageShell";

import {
  getUnresolvedExceptions,
  resolveAttendanceException,
} from "../../services/attendance.service";

function AttendanceException() {
  const [search, setSearch] = useState("");
  const [exceptions, setExceptions] = useState([]);

  const [loading, setLoading] = useState(false);
  const [resolvingId, setResolvingId] = useState(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  // --------------------------------
  // FETCH UNRESOLVED EXCEPTIONS
  // --------------------------------

  const fetchExceptions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getUnresolvedExceptions({
        page,
        limit: 10,
      });

      const records = response?.records || [];

      // Flatten attendance records and exceptions
      const formattedExceptions = records.flatMap((attendance) =>
        (attendance.exceptions || []).map((exception) => ({
          id: exception._id,

          attendanceId: attendance._id,

          employee: attendance.employee?.name || "Unknown Employee",

          employeeCode:
            attendance.employee?.employeeCode || "--",

          date: attendance.date,

          type: exception.type,

          description: exception.message,

          createdAt: exception.createdAt,

          status: exception.resolved ? "Resolved" : "Pending",
        }))
      );

      setExceptions(formattedExceptions);
      setPagination(response?.pagination || null);
    } catch (err) {
      console.error("Exception fetch failed:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to fetch attendance exceptions."
      );
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchExceptions();
  }, [fetchExceptions]);

  // --------------------------------
  // RESOLVE EXCEPTION
  // --------------------------------

  const handleResolve = async (item) => {
    const confirmed = window.confirm(
      `Are you sure you want to resolve this exception for ${item.employee}?`
    );

    if (!confirmed) return;

    try {
      setResolvingId(item.id);
      setError("");
      setMessage("");

      await resolveAttendanceException(
        item.attendanceId,
        item.id
      );

      setMessage("Attendance exception resolved successfully.");

      // Refresh current page
      await fetchExceptions();
    } catch (err) {
      console.error("Exception resolution failed:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to resolve attendance exception."
      );
    } finally {
      setResolvingId(null);
    }
  };

  // --------------------------------
  // SEARCH
  // --------------------------------

  const filtered = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    if (!searchValue) return exceptions;

    return exceptions.filter((item) =>
      [
        item.employee,
        item.employeeCode,
        item.type,
        item.description,
        item.status,
        item.date,
      ]
        .join(" ")
        .toLowerCase()
        .includes(searchValue)
    );
  }, [exceptions, search]);

  // --------------------------------
  // FORMAT DATE
  // --------------------------------

  const formatDate = (date) => {
    if (!date) return "--";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "--";

    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (date) => {
    if (!date) return "--";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "--";

    return parsed.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // --------------------------------
  // STATISTICS
  // --------------------------------

  const totalExceptions = exceptions.length;

  const pendingExceptions = exceptions.filter(
    (item) => item.status === "Pending"
  ).length;

  const uniqueEmployees = new Set(
    exceptions.map((item) => item.employeeCode)
  ).size;

  return (
    <AdminPageShell
      title="Attendance Exceptions"
      description="Review attendance irregularities and correction requests."
    >
      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-7">
        <Stat
          title="Exceptions on Page"
          value={totalExceptions}
        />

        <Stat
          title="Pending Resolution"
          value={pendingExceptions}
        />

        <Stat
          title="Employees Affected"
          value={uniqueEmployees}
        />
      </div>

      {/* HEADER */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-5">
        <div className="flex items-center gap-2">
          <AlertTriangle className="text-orange-500" size={20} />

          <h3 className="font-bold text-slate-800">
            Exception Records
          </h3>
        </div>

        <div className="flex items-center gap-3">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search exceptions..."
          />

          <button
            onClick={fetchExceptions}
            disabled={loading}
            className="rounded-lg border border-slate-200 p-2.5 hover:bg-slate-50 disabled:opacity-50"
            title="Refresh"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />
          </button>
        </div>
      </div>

      {/* SUCCESS MESSAGE */}
      {message && (
        <div className="mb-5 rounded-xl bg-green-50 border border-green-200 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <div className="mb-5 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* TABLE */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-5 py-4">Employee ID</th>
              <th className="px-5 py-4">Employee</th>
              <th className="px-5 py-4">Date</th>
              <th className="px-5 py-4">Exception Type</th>
              <th className="px-5 py-4">Time</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan="7"
                  className="py-10 text-center text-slate-500"
                >
                  Loading exceptions...
                </td>
              </tr>
            ) : filtered.length > 0 ? (
              filtered.map((item) => (
                <tr
                  key={item.id}
                  className="border-t border-slate-100 hover:bg-slate-50"
                >
                  <td className="px-5 py-4 font-medium text-slate-700">
                    {item.employeeCode}
                  </td>

                  <td className="px-5 py-4 font-medium text-slate-800">
                    {item.employee}
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {formatDate(item.date)}
                  </td>

                  <td className="px-5 py-4">
                    <div className="font-medium text-slate-700">
                      {item.type?.replaceAll("_", " ") || "--"}
                    </div>

                    {item.description && (
                      <p className="mt-1 max-w-xs text-xs text-slate-500">
                        {item.description}
                      </p>
                    )}
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {formatTime(item.createdAt)}
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={item.status} />
                  </td>

                  <td className="px-5 py-4">
                    {item.status === "Pending" ? (
                      <button
                        onClick={() => handleResolve(item)}
                        disabled={resolvingId === item.id}
                        className="flex items-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        <CheckCircle size={14} />

                        {resolvingId === item.id
                          ? "Resolving..."
                          : "Resolve"}
                      </button>
                    ) : (
                      <span className="text-xs text-green-600">
                        Completed
                      </span>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="7"
                  className="py-12 text-center text-slate-500"
                >
                  {search
                    ? "No matching exceptions found."
                    : "No unresolved attendance exceptions found."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex flex-wrap justify-between items-center gap-3 mt-5">
          <p className="text-sm text-slate-500">
            Page {pagination.currentPage} of{" "}
            {pagination.totalPages}
          </p>

          <div className="flex gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((prev) => prev - 1)}
              className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
            >
              Previous
            </button>

            <button
              disabled={
                page >= pagination.totalPages || loading
              }
              onClick={() => setPage((prev) => prev + 1)}
              className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </AdminPageShell>
  );
}

// --------------------------------
// STAT COMPONENT
// --------------------------------

function Stat({ title, value }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <p className="text-sm text-slate-500">{title}</p>

      <h3 className="mt-3 text-2xl font-bold text-slate-800">
        {value}
      </h3>
    </div>
  );
}

export default AttendanceException;