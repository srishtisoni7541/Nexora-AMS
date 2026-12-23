import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Clock,
  MapPin,
  House,
  Building2,
  RefreshCw,
  Coffee,
  LogIn,
  LogOut,
  CalendarDays,
  BriefcaseBusiness,
} from "lucide-react";

import { AuthContext } from "../../context/AuthContext";
import { useAttendance } from "../../context/AttendanceContext";

const formatTime = (seconds = 0) => {
  const safe = Math.max(0, Math.floor(seconds));

  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;

  return [hrs, mins, secs]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
};

const formatDateTime = (date) => {
  if (!date) return "--";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "--";

  return parsed.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const calculateAttendanceTime = (sessions = [], now = Date.now()) => {
  let totalWorkingSeconds = 0;
  let totalBreakSeconds = 0;

  sessions.forEach((session) => {
    if (!session.checkInAt) return;

    const start = new Date(session.checkInAt).getTime();

    const end = session.checkOutAt
      ? new Date(session.checkOutAt).getTime()
      : now;

    const elapsed = Math.max(0, Math.floor((end - start) / 1000));

    let breakSeconds = 0;

    (session.breaks || []).forEach((item) => {
      if (!item.startedAt) return;

      const breakStart = new Date(item.startedAt).getTime();

      const breakEnd = item.endedAt ? new Date(item.endedAt).getTime() : end;

      breakSeconds += Math.max(0, Math.floor((breakEnd - breakStart) / 1000));
    });

    totalBreakSeconds += breakSeconds;
    totalWorkingSeconds += Math.max(0, elapsed - breakSeconds);
  });

  return {
    totalWorkingSeconds,
    totalBreakSeconds,
  };
};

const MyAttendance = ({ showHistoryOnly = false }) => {
  const { user } = useContext(AuthContext);

  const {
    attendance,
    history,
    loading,
    actionLoading,
    error,
    fetchTodayAttendance,
    fetchAttendanceHistory,
    checkIn,
    checkOut,
    startLunch,
    endLunch,
    trackEmployeeLocation,
  } = useAttendance();

  const assignedOffice = user?.assignedOffice;

  const officeId =
    typeof assignedOffice === "string" ? assignedOffice : assignedOffice?._id;

  const [workMode, setWorkMode] = useState("office");
  const [elapsed, setElapsed] = useState(0);

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [message, setMessage] = useState("");

  const locationTrackingRef = useRef(trackEmployeeLocation);

  const checkedIn = Boolean(attendance?.checkedIn);
  const checkedOut = Boolean(attendance?.checkedOut);

  const activeBreak = attendance?.activeBreak;
  const activeSession = attendance?.activeSession;

  const onLunch = Boolean(activeBreak);

  const sessions = attendance?.sessions || [];
  const lastSession = sessions[sessions.length - 1];

  const activeWorkMode =
    activeSession?.workMode || lastSession?.workMode || workMode;

  const displayOffice =
    activeSession?.office?.name ||
    lastSession?.office?.name ||
    (typeof assignedOffice === "object" ? assignedOffice?.name : null) ||
    "--";

  const displayCheckIn = activeSession?.checkInAt || lastSession?.checkInAt;

  const currentStatus = useMemo(() => {
    if (!checkedIn) return "Not Checked In";
    if (checkedOut) return "Checked Out";
    if (onLunch) return "On Lunch";
    return "Present";
  }, [checkedIn, checkedOut, onLunch]);

  useEffect(() => {
    const calculateWorkingTime = () => {
      const result = calculateAttendanceTime(attendance?.sessions || []);

      if (!attendance?.sessions?.length) {
        setElapsed(attendance?.summary?.totalWorkingSeconds || 0);
        return;
      }

      setElapsed(result.totalWorkingSeconds);
    };

    calculateWorkingTime();

    const timer = setInterval(calculateWorkingTime, 1000);

    return () => clearInterval(timer);
  }, [attendance]);

  useEffect(() => {
    fetchTodayAttendance().catch((err) => {
      console.error("Today's attendance fetch failed:", err);
    });
  }, [fetchTodayAttendance]);

  const loadHistory = useCallback(
    async (currentPage = 1) => {
      try {
        const params = {
          page: currentPage,
          limit: 10,
        };

        if (fromDate) params.fromDate = fromDate;
        if (toDate) params.toDate = toDate;
        if (statusFilter) params.status = statusFilter;

        const result = await fetchAttendanceHistory(params);

        setPagination(result?.pagination || null);
        setPage(currentPage);

        return result;
      } catch (err) {
        console.error("History fetch failed:", err);
        throw err;
      }
    },
    [fromDate, toDate, statusFilter, fetchAttendanceHistory],
  );

  useEffect(() => {
    loadHistory(1).catch(() => {});
  }, [loadHistory]);

  useEffect(() => {
    locationTrackingRef.current = trackEmployeeLocation;
  }, [trackEmployeeLocation]);

  // GPS tracking only for office attendance.
  useEffect(() => {
    if (
      !activeSession?.sessionId ||
      activeWorkMode !== "office" ||
      checkedOut ||
      onLunch
    ) {
      return;
    }

    let isMounted = true;
    let timeoutId = null;
    let isTracking = false;

    const trackLocation = async () => {
      // Prevent multiple GPS requests at the same time
      if (!isMounted || isTracking) return;

      isTracking = true;

      try {
        await locationTrackingRef.current?.();
      } catch (err) {
        console.error("Location tracking failed:", err);
      } finally {
        isTracking = false;

        // Start next tracking only after current request completes
        if (isMounted) {
          timeoutId = setTimeout(trackLocation, 30000);
        }
      }
    };

    // Initial location tracking
    trackLocation();

    return () => {
      isMounted = false;

      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [activeSession?.sessionId, activeWorkMode, checkedOut, onLunch]);

  const handleAction = async (action, successMessage) => {
    try {
      setMessage("");

      await action();

      setMessage(successMessage);

      await fetchTodayAttendance();
      await loadHistory(1);
    } catch (err) {
      setMessage(
        err.response?.data?.message || err.message || "Something went wrong",
      );
    }
  };

  const handleCheckIn = () => {
    if (workMode === "office" && !officeId) {
      setMessage("Assigned office not found. Please contact your admin.");
      return;
    }

    handleAction(
      () => checkIn(workMode === "office" ? officeId : null, workMode),
      `Successfully checked in (${workMode.toUpperCase()}).`,
    );
  };

  const handleCheckOut = () => {
    handleAction(() => checkOut(), "You have successfully checked out.");
  };

  const handleStartLunch = () => {
    handleAction(() => startLunch(), "Lunch break started.");
  };

  const handleEndLunch = () => {
    handleAction(() => endLunch(), "Lunch break ended.");
  };

  const handleFilter = () => {
    if (fromDate && toDate && fromDate > toDate) {
      setMessage("From date cannot be greater than To date.");
      return;
    }

    setMessage("");
    loadHistory(1).catch(() => {});
  };

  const handleRefresh = async () => {
    try {
      setMessage("");
      await fetchTodayAttendance();
      await loadHistory(1);
    } catch (err) {
      setMessage(
        err.response?.data?.message || err.message || "Refresh failed",
      );
    }
  };

  const statusColor = {
    present: "bg-green-100 text-green-700",
    on_lunch: "bg-yellow-100 text-yellow-700",
    checked_out: "bg-blue-100 text-blue-700",
  };

  const historyContent = (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <CalendarDays size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Attendance History
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              View your previous attendance records.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-4 p-6">
        <div>
          <label className="mb-2 block text-sm text-slate-600">From date</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-slate-600">To date</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-slate-600">Status</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">All Status</option>
            <option value="present">Present</option>
            <option value="on_lunch">On Lunch</option>
            <option value="checked_out">Checked Out</option>
          </select>
        </div>

        <button
          onClick={handleFilter}
          className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-700"
        >
          Apply Filters
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Work Mode</th>
              <th className="px-6 py-4">Check-in</th>
              <th className="px-6 py-4">Check-out</th>
              <th className="px-6 py-4">Working Hours</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>

          <tbody>
            {history?.length > 0 ? (
              history.map((record) => {
                const firstSession = record.sessions?.[0];
                const lastSession =
                  record.sessions?.[record.sessions.length - 1];

                const modes = [
                  ...new Set(
                    (record.sessions || []).map(
                      (session) => session.workMode || "office",
                    ),
                  ),
                ];

                return (
                  <tr
                    key={record._id}
                    className="border-t border-slate-100 hover:bg-slate-50"
                  >
                    <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-800">
                      {record.date || "--"}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {modes.map((mode) => mode.toUpperCase()).join(", ") ||
                        "--"}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                      {formatDateTime(firstSession?.checkInAt)}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                      {formatDateTime(lastSession?.checkOutAt)}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {formatTime(record.totalWorkingSeconds || 0)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          statusColor[record.status] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {record.status?.replace("_", " ") || "Unknown"}
                      </span>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan="6"
                  className="px-6 py-10 text-center text-slate-500"
                >
                  {loading
                    ? "Loading attendance..."
                    : "No attendance records found."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between border-t p-5">
          <p className="text-sm text-slate-500">
            Page {pagination.currentPage} of {pagination.totalPages}
          </p>

          <div className="flex gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => loadHistory(page - 1)}
              className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
            >
              Previous
            </button>

            <button
              disabled={page >= pagination.totalPages || loading}
              onClick={() => loadHistory(page + 1)}
              className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );

  if (showHistoryOnly) {
    return (
      <div className="space-y-5">
        {message && (
          <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {message}
          </div>
        )}
        {historyContent}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-blue-600">
            EMPLOYEE WORKSPACE
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            My Attendance
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your daily attendance and working hours.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {(error || message) && (
        <div
          className={`rounded-xl p-4 text-sm ${
            message && !error
              ? "bg-blue-50 text-blue-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {message || error}
        </div>
      )}

      {/* STATUS + TIMER */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-2xl bg-slate-950 p-6 text-white lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm text-slate-400">
                Today's attendance status
              </p>

              <h2 className="mt-2 text-3xl font-bold">{currentStatus}</h2>

              <p className="mt-2 text-sm text-slate-400">
                {new Date().toLocaleDateString("en-IN", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>

            <span className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium">
              {activeWorkMode.toUpperCase()}
            </span>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-white/10 p-4">
              <div className="flex items-center gap-2 text-slate-400">
                <Clock size={17} />
                <span className="text-sm">Working Time</span>
              </div>
              <h3 className="mt-3 text-3xl font-bold tracking-wider">
                {formatTime(elapsed)}
              </h3>
            </div>

            <div className="rounded-xl bg-white/10 p-4">
              <div className="flex items-center gap-2 text-slate-400">
                <Coffee size={17} />
                <span className="text-sm">Break Time</span>
              </div>
              <h3 className="mt-3 text-3xl font-bold tracking-wider">
                {formatTime(
                  calculateAttendanceTime(sessions).totalBreakSeconds,
                )}
              </h3>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <p className="text-sm font-medium text-slate-500">Session Details</p>

          <div className="mt-5 space-y-5">
            <div>
              <p className="text-xs text-slate-400">Check-in time</p>
              <p className="mt-1 text-lg font-bold text-slate-800">
                {formatDateTime(displayCheckIn)}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">Assigned office</p>
              <p className="mt-1 font-semibold text-slate-800">
                {displayOffice}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">Work mode</p>
              <p className="mt-1 font-semibold capitalize text-slate-800">
                {activeWorkMode}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* WORK MODE SELECTION */}
      {!checkedIn && !checkedOut && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Select your work mode
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Choose where you are working from today.
            </p>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setWorkMode("office")}
              className={`rounded-xl border-2 p-5 text-left transition ${
                workMode === "office"
                  ? "border-blue-600 bg-blue-50"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
                  <Building2 size={24} />
                </div>
                <span className="text-sm font-semibold text-blue-700">
                  {workMode === "office" ? "Selected" : "Select"}
                </span>
              </div>

              <h3 className="mt-4 font-bold text-slate-900">
                Work from Office
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                GPS verification and 100m geofence required.
              </p>

              <p className="mt-3 text-xs font-medium text-slate-600">
                {assignedOffice?.name || "Assigned office"}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setWorkMode("wfh")}
              className={`rounded-xl border-2 p-5 text-left transition ${
                workMode === "wfh"
                  ? "border-purple-600 bg-purple-50"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
                  <House size={24} />
                </div>
                <span className="text-sm font-semibold text-purple-700">
                  {workMode === "wfh" ? "Selected" : "Select"}
                </span>
              </div>

              <h3 className="mt-4 font-bold text-slate-900">Work From Home</h3>

              <p className="mt-1 text-sm text-slate-500">
                No office geofence verification required.
              </p>

              <p className="mt-3 text-xs font-medium text-slate-600">
                Remote working
              </p>
            </button>
          </div>
        </div>
      )}

      {/* ATTENDANCE ACTIONS */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Attendance Actions
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage your check-in, lunch and check-out.
            </p>
          </div>

          <span className="rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-600">
            {checkedIn ? "SESSION ACTIVE" : "READY"}
          </span>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {!checkedIn && (
            <button
              onClick={handleCheckIn}
              disabled={actionLoading || (workMode === "office" && !officeId)}
              className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
            >
              <LogIn size={18} />
              {actionLoading ? "Please wait..." : "Check In"}
            </button>
          )}

          {checkedIn && !checkedOut && !onLunch && (
            <>
              <button
                onClick={handleStartLunch}
                disabled={actionLoading}
                className="flex items-center gap-2 rounded-xl bg-yellow-500 px-6 py-3 text-sm font-semibold text-white hover:bg-yellow-600 disabled:opacity-50"
              >
                <Coffee size={18} />
                Start Lunch
              </button>

              <button
                onClick={handleCheckOut}
                disabled={actionLoading}
                className="flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                <LogOut size={18} />
                Check Out
              </button>
            </>
          )}

          {checkedIn && !checkedOut && onLunch && (
            <button
              onClick={handleEndLunch}
              disabled={actionLoading}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Coffee size={18} />
              End Lunch
            </button>
          )}

          {checkedOut && (
            <div className="rounded-xl bg-blue-50 px-5 py-3 text-sm font-semibold text-blue-700">
              Today's attendance is completed.
            </div>
          )}
        </div>

        {workMode === "office" && !checkedIn && !officeId && (
          <p className="mt-4 text-sm text-red-600">
            Assigned office not found. Please contact your admin.
          </p>
        )}

        <p className="mt-4 flex items-center gap-2 text-xs text-slate-400">
          {workMode === "office" ? (
            <>
              <MapPin size={14} />
              Office attendance requires location verification.
            </>
          ) : (
            <>
              <House size={14} />
              WFH attendance does not require office GPS verification.
            </>
          )}
        </p>

        {actionLoading && (
          <p className="mt-3 text-sm text-slate-500">
            Processing your request...
          </p>
        )}
      </div>

      {/* HISTORY */}
      {historyContent}
    </div>
  );
};

export default MyAttendance;
