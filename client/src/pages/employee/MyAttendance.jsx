
import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { AuthContext } from "../../context/AuthContext";
import { useAttendance } from "../../context/AttendanceContext";

// --------------------------------
// HELPERS
// --------------------------------

const formatTime = (seconds = 0) => {
  const safeSeconds = Math.max(0, Math.floor(seconds));

  const hrs = Math.floor(safeSeconds / 3600);
  const mins = Math.floor((safeSeconds % 3600) / 60);
  const secs = safeSeconds % 60;

  return [hrs, mins, secs]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
};

const formatDateTime = (date) => {
  if (!date) return "--";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "--";

  return parsedDate.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Calculate working and break seconds across all sessions
const calculateAttendanceTime = (sessions = [], now = Date.now()) => {
  let totalWorkingSeconds = 0;
  let totalBreakSeconds = 0;

  sessions.forEach((session) => {
    if (!session.checkInAt) return;

    const checkInTime = new Date(session.checkInAt).getTime();

    const sessionEnd = session.checkOutAt
      ? new Date(session.checkOutAt).getTime()
      : now;

    const elapsedSeconds = Math.max(
      0,
      Math.floor((sessionEnd - checkInTime) / 1000)
    );

    let sessionBreakSeconds = 0;

    (session.breaks || []).forEach((item) => {
      if (!item.startedAt) return;

      const breakStart = new Date(item.startedAt).getTime();

      const breakEnd = item.endedAt
        ? new Date(item.endedAt).getTime()
        : sessionEnd;

      sessionBreakSeconds += Math.max(
        0,
        Math.floor((breakEnd - breakStart) / 1000)
      );
    });

    totalBreakSeconds += sessionBreakSeconds;

    totalWorkingSeconds += Math.max(
      0,
      elapsedSeconds - sessionBreakSeconds
    );
  });

  return {
    totalWorkingSeconds,
    totalBreakSeconds,
  };
};

// --------------------------------
// COMPONENT
// --------------------------------

const MyAttendance = () => {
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

  // --------------------------------
  // ASSIGNED OFFICE
  // --------------------------------

  const assignedOffice = user?.assignedOffice;

  const officeId =
    typeof assignedOffice === "string"
      ? assignedOffice
      : assignedOffice?._id;

  // --------------------------------
  // STATES
  // --------------------------------

  const [elapsed, setElapsed] = useState(0);

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  const [message, setMessage] = useState("");

  const locationTrackingRef = useRef(trackEmployeeLocation);

  // --------------------------------
  // ATTENDANCE DATA
  // --------------------------------

  const checkedIn = Boolean(attendance?.checkedIn);
  const checkedOut = Boolean(attendance?.checkedOut);

  const activeBreak = attendance?.activeBreak;
  const activeSession = attendance?.activeSession;

  const onLunch = Boolean(activeBreak);

  const sessions = attendance?.sessions || [];

  const lastSession = sessions[sessions.length - 1];

  const displayOffice =
    activeSession?.office?.name ||
    lastSession?.office?.name ||
    (typeof assignedOffice === "object"
      ? assignedOffice?.name
      : null) ||
    "--";

  const displayCheckIn =
    activeSession?.checkInAt ||
    sessions[0]?.checkInAt;

  // --------------------------------
  // CURRENT STATUS
  // --------------------------------

  const currentStatus = useMemo(() => {
    if (!checkedIn) return "Not Checked In";
    if (checkedOut) return "Checked Out";
    if (onLunch) return "On Lunch";

    return "Present";
  }, [checkedIn, checkedOut, onLunch]);

  // --------------------------------
  // WORKING TIMER
  // --------------------------------

  useEffect(() => {
    const calculateWorkingTime = () => {
      const result = calculateAttendanceTime(
        attendance?.sessions || []
      );

      // When there are no session records, use backend summary.
      if (!attendance?.sessions?.length) {
        setElapsed(
          attendance?.summary?.totalWorkingSeconds || 0
        );

        return;
      }

      setElapsed(result.totalWorkingSeconds);
    };

    calculateWorkingTime();

    const timer = setInterval(calculateWorkingTime, 1000);

    return () => clearInterval(timer);
  }, [attendance]);

  // --------------------------------
  // FETCH TODAY'S ATTENDANCE
  // --------------------------------

  useEffect(() => {
    fetchTodayAttendance().catch((err) => {
      console.error("Today's attendance fetch failed:", err);
    });
  }, [fetchTodayAttendance]);

  // --------------------------------
  // FETCH ATTENDANCE HISTORY
  // --------------------------------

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
    [
      fromDate,
      toDate,
      statusFilter,
      fetchAttendanceHistory,
    ]
  );

  useEffect(() => {
    loadHistory(1).catch(() => {});
  }, [loadHistory]);

  // --------------------------------
  // LOCATION TRACKING
  // --------------------------------

  useEffect(() => {
    locationTrackingRef.current = trackEmployeeLocation;
  }, [trackEmployeeLocation]);

  useEffect(() => {
    if (
      !activeSession?.sessionId ||
      checkedOut ||
      onLunch
    ) {
      return;
    }

    const trackLocation = () => {
      locationTrackingRef.current?.().catch((err) => {
        console.error("Location tracking failed:", err);
      });
    };

    // Initial location update
    trackLocation();

    // Track location every 30 seconds
    const interval = setInterval(trackLocation, 30000);

    return () => clearInterval(interval);
  }, [
    activeSession?.sessionId,
    checkedOut,
    onLunch,
  ]);

  // --------------------------------
  // COMMON ACTION HANDLER
  // --------------------------------

  const handleAction = async (action, successMessage) => {
    try {
      setMessage("");

      await action();

      setMessage(successMessage);

      await fetchTodayAttendance();

      await loadHistory(1);
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
        err.message ||
        "Something went wrong"
      );
    }
  };

  // --------------------------------
  // CHECK-IN
  // --------------------------------

  const handleCheckIn = () => {
    if (!officeId) {
      setMessage(
        "Assigned office not found. Please contact your admin."
      );

      return;
    }

    handleAction(
      () => checkIn(officeId),
      "You have successfully checked in."
    );
  };

  // --------------------------------
  // CHECK-OUT
  // --------------------------------

  const handleCheckOut = () => {
    handleAction(
      () => checkOut(),
      "You have successfully checked out."
    );
  };

  // --------------------------------
  // START LUNCH
  // --------------------------------

  const handleStartLunch = () => {
    handleAction(
      () => startLunch(),
      "Lunch break started."
    );
  };

  // --------------------------------
  // END LUNCH
  // --------------------------------

  const handleEndLunch = () => {
    handleAction(
      () => endLunch(),
      "Lunch break ended."
    );
  };

  // --------------------------------
  // FILTER HISTORY
  // --------------------------------

  const handleFilter = () => {
    if (fromDate && toDate && fromDate > toDate) {
      setMessage("From date cannot be greater than To date.");
      return;
    }

    setMessage("");
    loadHistory(1).catch(() => {});
  };

  // --------------------------------
  // REFRESH
  // --------------------------------

  const handleRefresh = async () => {
    try {
      setMessage("");

      await fetchTodayAttendance();
      await loadHistory(1);
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
        err.message ||
        "Refresh failed"
      );
    }
  };

  // --------------------------------
  // UI CLASSES
  // --------------------------------

  const buttonClass =
    "rounded-xl px-5 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50";

  const statusColor = {
    present: "bg-green-100 text-green-700",
    on_lunch: "bg-yellow-100 text-yellow-700",
    checked_out: "bg-blue-100 text-blue-700",
  };

  // --------------------------------
  // RENDER
  // --------------------------------

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              My Attendance
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Track your working hours and attendance.
            </p>
          </div>

          <button
            onClick={handleRefresh}
            disabled={loading}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* MESSAGES */}

        {(error || message) && (
          <div
            className={`rounded-xl p-4 text-sm ${
              message && !error
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-700"
            }`}
          >
            {message || error}
          </div>
        )}

        {/* TODAY'S ATTENDANCE */}

        <div className="grid gap-6 lg:grid-cols-3">

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm text-slate-500">
                  Today's status
                </p>

                <h2 className="mt-2 text-2xl font-bold text-slate-900">
                  {currentStatus}
                </h2>
              </div>

              <span
                className={`rounded-full px-4 py-2 text-sm font-semibold ${
                  currentStatus === "Present"
                    ? "bg-green-100 text-green-700"
                    : currentStatus === "On Lunch"
                      ? "bg-yellow-100 text-yellow-700"
                      : currentStatus === "Checked Out"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-slate-100 text-slate-600"
                }`}
              >
                {currentStatus}
              </span>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">
                  Check-in time
                </p>

                <h3 className="mt-2 text-xl font-semibold text-slate-900">
                  {formatDateTime(displayCheckIn)}
                </h3>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">
                  Office
                </p>

                <h3 className="mt-2 text-xl font-semibold text-slate-900">
                  {displayOffice}
                </h3>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">
                  Total working time
                </p>

                <h3 className="mt-2 text-xl font-semibold text-slate-900">
                  {formatTime(elapsed)}
                </h3>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">
                  Total break time
                </p>

                <h3 className="mt-2 text-xl font-semibold text-slate-900">
                  {formatTime(
                    calculateAttendanceTime(
                      sessions
                    ).totalBreakSeconds
                  )}
                </h3>
              </div>

            </div>
          </div>

          {/* ATTENDANCE ACTIONS */}

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <h2 className="text-lg font-semibold text-slate-900">
              Attendance Actions
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Manage your attendance.
            </p>

            <div className="mt-6 flex flex-col gap-3">

              {!checkedIn && (
                <button
                  onClick={handleCheckIn}
                  disabled={actionLoading || !officeId}
                  className={`${buttonClass} bg-green-600 hover:bg-green-700`}
                >
                  {actionLoading ? "Please wait..." : "Check In"}
                </button>
              )}

              {checkedIn && !checkedOut && !onLunch && (
                <>
                  <button
                    onClick={handleStartLunch}
                    disabled={actionLoading}
                    className={`${buttonClass} bg-yellow-500 hover:bg-yellow-600`}
                  >
                    Start Lunch
                  </button>

                  <button
                    onClick={handleCheckOut}
                    disabled={actionLoading}
                    className={`${buttonClass} bg-red-600 hover:bg-red-700`}
                  >
                    Check Out
                  </button>
                </>
              )}

              {checkedIn && !checkedOut && onLunch && (
                <button
                  onClick={handleEndLunch}
                  disabled={actionLoading}
                  className={`${buttonClass} bg-blue-600 hover:bg-blue-700`}
                >
                  End Lunch
                </button>
              )}

              {checkedOut && (
                <div className="rounded-xl bg-blue-50 p-4 text-center text-sm font-medium text-blue-700">
                  Today's attendance is completed.
                </div>
              )}

              {!officeId && !checkedIn && (
                <p className="text-xs text-red-600">
                  Assigned office not found. Contact your admin.
                </p>
              )}

            </div>

            {actionLoading && (
              <p className="mt-4 text-center text-sm text-slate-500">
                Processing your request...
              </p>
            )}

            <p className="mt-5 text-xs text-slate-400">
              Location permission is required for attendance actions.
            </p>

          </div>
        </div>

        {/* ATTENDANCE HISTORY */}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Attendance History
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              View your previous attendance records.
            </p>
          </div>

          {/* FILTERS */}

          <div className="flex flex-wrap items-end gap-4 p-6">

            <div>
              <label className="mb-2 block text-sm text-slate-600">
                From date
              </label>

              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-600">
                To date
              </label>

              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-600">
                Status
              </label>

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

          {/* TABLE */}

          <div className="overflow-x-auto">

            <table className="w-full text-left text-sm">

              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Office</th>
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
                      record.sessions?.[
                        record.sessions.length - 1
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
                          {firstSession?.office?.name || "--"}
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

          {/* PAGINATION */}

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
                  disabled={
                    page >= pagination.totalPages || loading
                  }
                  onClick={() => loadHistory(page + 1)}
                  className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
                >
                  Next
                </button>

              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default MyAttendance;
