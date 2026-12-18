
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Search,
  UserX,
  RefreshCw,
  Power,
  Users,
  Mail,
  Building2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";



import {
  showSuccess,
  showError,
  getFriendlyError,
} from "../../utils/toast";
import { getEmployeesService } from "../../services/employee.service";

function InactiveEmployees({ onBack }) {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [activatingId, setActivatingId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = 8;

  // FETCH ONLY INACTIVE EMPLOYEES FROM BACKEND
  const fetchInactiveEmployees = useCallback(async () => {
    try {
      setLoading(true);

      const result = await getEmployeesService({
        page: 1,
        limit: 100,
        isActive: false,
      });

      const inactiveList = result?.data?.employees ?? [];

      // Extra safety: display only inactive records.
      setEmployees(
        inactiveList.filter((employee) => employee.isActive === false)
      );
    } catch (error) {
      showError(getFriendlyError(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInactiveEmployees();
  }, [fetchInactiveEmployees]);

  // SEARCH
  const filteredEmployees = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return employees;

    return employees.filter((employee) =>
      [
        employee.name,
        employee.email,
        employee.employeeCode,
        employee.department,
        employee.designation,
      ].some((field) => field?.toLowerCase().includes(value))
    );
  }, [employees, search]);

  // PAGINATION
  const totalPages = Math.max(
    1,
    Math.ceil(filteredEmployees.length / pageSize)
  );

  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // ACTIVATE EMPLOYEE
  const handleActivate = async (employee) => {
    try {
      setActivatingId(employee._id);

      await updateEmployeeStatusService(employee._id, true);

      // Remove activated employee immediately from inactive list.
      setEmployees((previous) =>
        previous.filter((item) => item._id !== employee._id)
      );

      showSuccess(`${employee.name} activated successfully!`);
    } catch (error) {
      showError(getFriendlyError(error));
    } finally {
      setActivatingId(null);
    }
  };

  const getInitials = (name = "") =>
    name
      .split(" ")
      .filter(Boolean)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">

      {/* HEADER */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-3 flex items-center gap-2 text-sm text-slate-500">
            <span>Admin</span>
            <span>/</span>
            <button
              onClick={onBack}
              className="hover:text-blue-600"
            >
              Employees
            </button>
            <span>/</span>
            <span className="font-medium text-orange-600">
              Inactive Employees
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-orange-100 p-3 text-orange-600">
              <UserX size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Inactive Employees
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Manage and reactivate inactive employee accounts.
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={fetchInactiveEmployees}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={onBack}
            className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <ArrowLeft size={17} />
            Back
          </button>
        </div>
      </div>

      {/* SUMMARY */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">
                Total Inactive Employees
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {employees.length}
              </h2>
            </div>

            <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
              <Users size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">
                Matching Results
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {filteredEmployees.length}
              </h2>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Search size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* SEARCH */}
        <div className="border-b border-slate-200 p-5">
          <div className="relative max-w-lg">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search name, email, employee code..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none focus:border-blue-500 focus:bg-white"
            />
          </div>
        </div>

        {/* TABLE CONTENT */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left">
            <thead className="bg-slate-50">
              <tr className="text-xs uppercase tracking-wider text-slate-500">
                <th className="px-6 py-4">Employee</th>
                <th className="px-6 py-4">Employee Code</th>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Designation</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center">
                    <RefreshCw
                      size={28}
                      className="mx-auto mb-3 animate-spin text-blue-600"
                    />
                    <p className="text-sm text-slate-500">
                      Fetching inactive employees...
                    </p>
                  </td>
                </tr>
              ) : paginatedEmployees.length > 0 ? (
                paginatedEmployees.map((employee, index) => (
                  <tr
                    key={employee._id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-orange-700">
                          {getInitials(employee.name)}
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {employee.name}
                          </p>

                          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                            <Mail size={12} />
                            {employee.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {employee.employeeCode || "—"}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      <span className="flex items-center gap-2">
                        <Building2 size={15} />
                        {employee.department || "—"}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {employee.designation || "—"}
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700">
                        Inactive
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleActivate(employee)}
                        disabled={activatingId === employee._id}
                        className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
                      >
                        {activatingId === employee._id ? (
                          <RefreshCw
                            size={15}
                            className="animate-spin"
                          />
                        ) : (
                          <Power size={15} />
                        )}

                        {activatingId === employee._id
                          ? "Activating..."
                          : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center">
                    <UserX
                      size={38}
                      className="mx-auto mb-3 text-slate-300"
                    />

                    <p className="font-semibold text-slate-700">
                      {search
                        ? "No matching employees found"
                        : "No inactive employees"}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      {search
                        ? "Try another search keyword."
                        : "All employee accounts are currently active."}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        {!loading && filteredEmployees.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-200 px-5 py-4 sm:flex-row">
            <p className="text-sm text-slate-500">
              Showing{" "}
              <span className="font-semibold text-slate-800">
                {(currentPage - 1) * pageSize + 1} -{" "}
                {Math.min(currentPage * pageSize, filteredEmployees.length)}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-slate-800">
                {filteredEmployees.length}
              </span>{" "}
              employees
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => page - 1)}
                className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"
              >
                <ChevronLeft size={18} />
              </button>

              <span className="px-3 text-sm text-slate-700">
                Page {currentPage} of {totalPages}
              </span>

              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((page) => page + 1)}
                className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default InactiveEmployees;
