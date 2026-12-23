import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Coffee,
  LogIn,
  LogOut,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  BriefcaseBusiness,
  Timer,
  UserRound,
  X,
} from "lucide-react";

import AdminPageShell from "../layout/AdminPageShell";
import { getOrganizationAttendanceHistory } from "../../services/attendance.service";

const statusConfig = {
  present: {
    label: "Present",
    color: "bg-emerald-100 text-emerald-700",
    dot: "bg-emerald-500",
  },
  on_lunch: {
    label: "On Lunch",
    color: "bg-amber-100 text-amber-700",
    dot: "bg-amber-500",
  },
  checked_out: {
    label: "Checked Out",
    color: "bg-blue-100 text-blue-700",
    dot: "bg-blue-500",
  },
};

function EmployeeAttendanceDetails() {
  const navigate = useNavigate();
  const { employeeId } = useParams();

  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();

    return `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, "0")}`;
  });

  const [attendance, setAttendance] = useState([]);
  const [employee, setEmployee] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedDay, setSelectedDay] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [year, month] = selectedMonth.split("-").map(Number);
  const monthIndex = month - 1;

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    });
  };

  const formatTime = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    });
  };

  const getWorkingHours = (sessions = []) => {
    const totalMilliseconds = sessions.reduce((total, session) => {
      if (!session.checkInAt || !session.checkOutAt) {
        return total;
      }

      return (
        total +
        (new Date(session.checkOutAt) -
          new Date(session.checkInAt))
      );
    }, 0);

    return totalMilliseconds > 0
      ? (totalMilliseconds / 3600000).toFixed(1)
      : "0.0";
  };

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      setError("");

      const fromDate = `${selectedMonth}-01`;

      const lastDay = new Date(
        year,
        monthIndex + 1,
        0
      ).getDate();

      const toDate = `${selectedMonth}-${String(
        lastDay
      ).padStart(2, "0")}`;

      const response = await getOrganizationAttendanceHistory({
        employeeId,
        fromDate,
        toDate,
        page: 1,
        limit: 100,
      });

      const records = response?.records || [];

      setAttendance(records);

      // Employee details come from populated attendance records.
      const employeeRecord = records.find(
        (record) => record.employee
      );

      if (employeeRecord) {
        setEmployee(employeeRecord.employee);
      }

      setSelectedDay(null);
    } catch (err) {
      console.error("Employee attendance error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load employee attendance."
      );

      setAttendance([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, [employeeId, selectedMonth]);

  const attendanceByDate = useMemo(() => {
    const map = {};

    attendance.forEach((record) => {
      const dateKey = String(record.date).slice(0, 10);
      map[dateKey] = record;
    });

    return map;
  }, [attendance]);

  const summary = useMemo(() => {
    const present = attendance.filter(
      (item) => item.status === "present"
    ).length;

    const onLunch = attendance.filter(
      (item) => item.status === "on_lunch"
    ).length;

    const checkedOut = attendance.filter(
      (item) => item.status === "checked_out"
    ).length;

    const totalHours = attendance.reduce(
      (total, item) =>
        total +
        Number(getWorkingHours(item.sessions || [])),
      0
    );

    return {
      present,
      onLunch,
      checkedOut,
      totalHours,
    };
  }, [attendance]);

  const filteredAttendance =
    selectedStatus === "All"
      ? attendance
      : attendance.filter(
          (item) => item.status === selectedStatus
        );

  const firstDay = new Date(
    year,
    monthIndex,
    1
  ).getDay();

  const daysInMonth = new Date(
    year,
    monthIndex + 1,
    0
  ).getDate();

  const monthLabel = new Date(
    year,
    monthIndex
  ).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const changeMonth = (direction) => {
    const date = new Date(
      year,
      monthIndex + direction,
      1
    );

    setSelectedMonth(
      `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`
    );
  };

  const getStatus = (status) => {
    return (
      statusConfig[status] || {
        label: status || "No Record",
        color: "bg-slate-100 text-slate-600",
        dot: "bg-slate-400",
      }
    );
  };

  return (
    <AdminPageShell
      title="Employee Attendance"
      description="Monthly attendance overview and daily activity."
    >
      <button
        onClick={() => navigate(-1)}
        className="mb-5 flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600"
      >
        <ArrowLeft size={18} />
        Back to Attendance
      </button>

      {/* EMPLOYEE PROFILE */}

      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5">
        {employee ? (
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                <UserRound size={28} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  {employee.name}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {employee.employeeCode || "—"} ·{" "}
                  {employee.designation || "—"}
                </p>

                <p className="text-sm text-slate-500">
                  {employee.email || "—"}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 px-4 py-3 text-sm">
              <p className="text-slate-500">Department</p>
              <p className="mt-1 font-semibold text-slate-800">
                {typeof employee.department === "object"
                  ? employee.department?.name || "—"
                  : employee.department || "—"}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            {loading
              ? "Loading employee details..."
              : "Employee details unavailable."}
          </p>
        )}
      </div>

      {/* MONTH FILTER */}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4">
        <div>
          <h3 className="font-bold text-slate-800">
            Attendance Overview
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Select month to view attendance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => changeMonth(-1)}
            className="rounded-xl border border-slate-200 p-2.5 hover:bg-slate-50"
          >
            <ChevronLeft size={18} />
          </button>

          <input
            type="month"
            value={selectedMonth}
            onChange={(event) => {
              setSelectedMonth(event.target.value);
            }}
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold"
          />

          <button
            onClick={() => changeMonth(1)}
            className="rounded-xl border border-slate-200 p-2.5 hover:bg-slate-50"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* SUMMARY */}

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Present Days"
          value={summary.present}
          icon={<CheckCircle2 />}
          color="text-emerald-600"
          bg="bg-emerald-50"
        />

        <StatCard
          title="On Lunch"
          value={summary.onLunch}
          icon={<Coffee />}
          color="text-amber-600"
          bg="bg-amber-50"
        />

        <StatCard
          title="Checked Out"
          value={summary.checkedOut}
          icon={<XCircle />}
          color="text-blue-600"
          bg="bg-blue-50"
        />

        <StatCard
          title="Working Hours"
          value={`${summary.totalHours.toFixed(1)}h`}
          icon={<Clock3 />}
          color="text-blue-600"
          bg="bg-blue-50"
        />
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* CALENDAR */}

      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="mb-5">
          <h3 className="font-bold text-slate-800">
            Monthly Calendar
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            {monthLabel}
          </p>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
            (day) => (
              <div
                key={day}
                className="py-2 text-center text-xs font-semibold text-slate-400"
              >
                {day}
              </div>
            )
          )}

          {Array.from({ length: firstDay }).map((_, index) => (
            <div key={`empty-${index}`} />
          ))}

          {Array.from(
            { length: daysInMonth },
            (_, index) => {
              const day = index + 1;

              const dateKey = `${selectedMonth}-${String(
                day
              ).padStart(2, "0")}`;

              const item = attendanceByDate[dateKey];
              const config = item
                ? getStatus(item.status)
                : null;

              return (
                <button
                  key={day}
                  onClick={() => item && setSelectedDay(item)}
                  disabled={!item}
                  className={`min-h-16 rounded-xl border p-2 text-left transition sm:min-h-20 ${
                    item
                      ? "border-slate-200 hover:border-blue-400 hover:shadow-sm"
                      : "border-slate-100 bg-slate-50"
                  }`}
                >
                  <span className="text-sm font-semibold text-slate-700">
                    {day}
                  </span>

                  {item && (
                    <>
                      <span
                        className={`mt-2 block h-2 w-2 rounded-full ${config.dot}`}
                      />

                      <span className="mt-1 hidden text-[10px] text-slate-500 sm:block">
                        {config.label}
                      </span>
                    </>
                  )}
                </button>
              );
            }
          )}
        </div>
      </div>

      {/* DAILY RECORDS */}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-slate-800">
              Daily Attendance Records
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {monthLabel} · {filteredAttendance.length} records
            </p>
          </div>

          <select
            value={selectedStatus}
            onChange={(event) =>
              setSelectedStatus(event.target.value)
            }
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          >
            <option value="All">All Status</option>
            <option value="present">Present</option>
            <option value="on_lunch">On Lunch</option>
            <option value="checked_out">Checked Out</option>
          </select>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-slate-500">
            Loading attendance...
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead>
                <tr className="border-b text-xs uppercase text-slate-400">
                  <th className="px-3 py-3">Date</th>
                  <th className="px-3 py-3">Check In</th>
                  <th className="px-3 py-3">Check Out</th>
                  <th className="px-3 py-3">Working Hours</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Details</th>
                </tr>
              </thead>

              <tbody>
                {filteredAttendance.map((item) => {
                  const sessions = item.sessions || [];
                  const firstSession = sessions[0];
                  const lastSession = sessions[sessions.length - 1];
                  const config = getStatus(item.status);

                  return (
                    <tr
                      key={item._id}
                      className="border-b border-slate-50 hover:bg-slate-50"
                    >
                      <td className="px-3 py-4 font-medium text-slate-700">
                        {formatDate(item.date)}
                      </td>

                      <td className="px-3 py-4 text-slate-600">
                        {formatTime(firstSession?.checkInAt)}
                      </td>

                      <td className="px-3 py-4 text-slate-600">
                        {formatTime(lastSession?.checkOutAt)}
                      </td>

                      <td className="px-3 py-4 text-slate-600">
                        {getWorkingHours(sessions)} hrs
                      </td>

                      <td className="px-3 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${config.color}`}
                        >
                          {config.label}
                        </span>
                      </td>

                      <td className="px-3 py-4">
                        <button
                          onClick={() => setSelectedDay(item)}
                          className="font-semibold text-blue-600 hover:underline"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {!filteredAttendance.length && (
              <p className="py-10 text-center text-sm text-slate-500">
                No attendance records found.
              </p>
            )}
          </div>
        )}
      </div>

      {/* CENTER MODAL */}

      {selectedDay && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setSelectedDay(null)}
        >
          <div
            className="relative max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              onClick={() => setSelectedDay(null)}
              className="absolute right-5 top-5 rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <X size={20} />
            </button>

            <h3 className="pr-10 text-xl font-bold text-slate-800">
              Daily Activity Details
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {formatDate(selectedDay.date)}
            </p>

            <div className="mb-6 mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <DetailBox
                icon={<LogIn />}
                title="First Check In"
                value={formatTime(
                  selectedDay.sessions?.[0]?.checkInAt
                )}
              />

              <DetailBox
                icon={<LogOut />}
                title="Last Check Out"
                value={formatTime(
                  selectedDay.sessions?.[
                    (selectedDay.sessions || []).length - 1
                  ]?.checkOutAt
                )}
              />

              <DetailBox
                icon={<Timer />}
                title="Working Hours"
                value={`${getWorkingHours(
                  selectedDay.sessions || []
                )} hours`}
              />
            </div>

            <h4 className="mb-3 text-sm font-bold text-slate-700">
              Work Sessions
            </h4>

            {(selectedDay.sessions || []).map(
              (session, index) => (
                <div
                  key={session._id || index}
                  className="mb-3 rounded-xl border border-slate-100 bg-slate-50 p-4"
                >
                  <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <BriefcaseBusiness size={16} />
                    Session {index + 1}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <DetailBox
                      icon={<LogIn />}
                      title="Check In"
                      value={formatTime(session.checkInAt)}
                    />

                    <DetailBox
                      icon={<LogOut />}
                      title="Check Out"
                      value={formatTime(session.checkOutAt)}
                    />

                    <DetailBox
                      icon={<BriefcaseBusiness />}
                      title="Office"
                      value={session.office?.name || "—"}
                    />
                  </div>
                </div>
              )
            )}

            {!selectedDay.sessions?.length && (
              <p className="py-5 text-center text-sm text-slate-500">
                No session details available.
              </p>
            )}

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setSelectedDay(null)}
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminPageShell>
  );
}

function StatCard({ title, value, icon, color, bg }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div className={`rounded-xl p-2.5 ${bg} ${color}`}>
          {icon}
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold text-slate-800">
        {value}
      </p>
    </div>
  );
}

function DetailBox({ icon, title, value }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-3">
      <div className="mb-2 flex items-center gap-2 text-xs text-slate-400">
        {icon}
        {title}
      </div>

      <p className="text-sm font-bold text-slate-700">
        {value}
      </p>
    </div>
  );
}

export default EmployeeAttendanceDetails;