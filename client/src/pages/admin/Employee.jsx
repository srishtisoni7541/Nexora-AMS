import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Users,
  UserCheck,
  UserX,
  Building2,
  Eye,
  Pencil,
  Power,
  X,
  Mail,
  Phone,
  Briefcase,
  Hash,
  ChevronLeft,
  ChevronRight,
  Filter,
  Trash2,
  RefreshCw,
  LockKeyhole,
} from "lucide-react";

import { useAdmin } from "../../context/AdminContext";
import {
  showSuccess,
  showError,
  getFriendlyError,
} from "../../utils/toast";
import ConfirmDialog from "../../components/common/ConfirmDialogue";
import { getOffices } from "../../services/office.service";

const emptyForm = {
  name: "",
  email: "",
  password: "",
  employeeCode: "",
  department: "",
  designation: "",
  phone: "",
  assignedOffice: "",
  role: "employee",
};

const departments = [
  "Engineering",
  "Human Resources",
  "Finance",
  "Marketing",
  "Sales",
  "Operations",
];

function Employee() {
  const {
    employees = [],
    loading,
    error,
    fetchEmployees,
    createEmployee,
    updateEmployee,
    updateEmployeeStatus,
    deleteEmployee,
  } = useAdmin();

  // FILTER STATES
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // MODAL STATES
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [viewEmployee, setViewEmployee] = useState(null);

  // FORM STATES
  const [formData, setFormData] = useState(emptyForm);
  const [formLoading, setFormLoading] = useState(false);

  // OFFICE STATES
  const [offices, setOffices] = useState([]);
  const [officeLoading, setOfficeLoading] = useState(false);

  // PAGINATION
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  // DELETE STATES
  const [deleteEmployeeData, setDeleteEmployeeData] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // FETCH OFFICES
  const fetchOfficeList = async () => {
    try {
      setOfficeLoading(true);

      const result = await getOffices({});

      setOffices(
        (result?.offices || []).filter(
          (office) => office.isActive !== false
        )
      );
    } catch (err) {
      console.error("Office fetch error:", err);
      showError(getFriendlyError(err));
    } finally {
      setOfficeLoading(false);
    }
  };

  useEffect(() => {
    fetchOfficeList();
  }, []);

  // FETCH EMPLOYEES
  const fetchEmployeeList = async () => {
    const params = {
      page: 1,
      limit: 100,
      search: search.trim(),
      department: departmentFilter === "All" ? "" : departmentFilter,
    };

    if (statusFilter === "Active") {
      params.isActive = "true";
    } else if (statusFilter === "Inactive") {
      params.isActive = "false";
    }

    return fetchEmployees(params);
  };

  useEffect(() => {
    fetchEmployeeList().catch((err) => {
      console.error("Employee fetch error:", err);
    });
  }, [fetchEmployees, search, departmentFilter, statusFilter]);

  // LOCAL FILTERING
  const filteredEmployees = useMemo(() => {
    return employees.filter((employee) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        employee.name?.toLowerCase().includes(searchValue) ||
        employee.email?.toLowerCase().includes(searchValue) ||
        employee.employeeCode?.toLowerCase().includes(searchValue);

      const matchesDepartment =
        departmentFilter === "All" ||
        employee.department === departmentFilter;

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && employee.isActive) ||
        (statusFilter === "Inactive" && !employee.isActive);

      return matchesSearch && matchesDepartment && matchesStatus;
    });
  }, [employees, search, departmentFilter, statusFilter]);

  // PAGINATION
  const totalPages = Math.max(
    1,
    Math.ceil(filteredEmployees.length / pageSize)
  );

  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // STATISTICS
  const activeCount = employees.filter(
    (employee) => employee.isActive
  ).length;

  const inactiveCount = employees.filter(
    (employee) => !employee.isActive
  ).length;

  const departmentCount = new Set(
    employees.map((employee) => employee.department).filter(Boolean)
  ).size;

  // OPEN ADD MODAL
  const handleAdd = () => {
    setSelectedEmployee(null);
    setFormData({ ...emptyForm });
    setModalOpen(true);
  };

  // OPEN EDIT MODAL
  const handleEdit = (employee) => {
    setSelectedEmployee(employee);

    setFormData({
      name: employee.name || "",
      email: employee.email || "",
      password: "",
      employeeCode: employee.employeeCode || "",
      department: employee.department || "",
      designation: employee.designation || "",
      phone: employee.phone || "",
      assignedOffice:
        employee.assignedOffice?._id ||
        employee.assignedOffice ||
        "",
      role: employee.role || "employee",
    });

    setModalOpen(true);
  };

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // CREATE / UPDATE EMPLOYEE
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedEmployee && !formData.password.trim()) {
      showError("Employee password is required.");
      return;
    }

    if (!selectedEmployee && formData.password.length < 8) {
      showError("Password must contain at least 8 characters.");
      return;
    }

    if (!formData.assignedOffice) {
      showError("Please select an assigned office.");
      return;
    }

    try {
      setFormLoading(true);

      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        employeeCode: formData.employeeCode.trim(),
        department: formData.department,
        designation: formData.designation.trim(),
        phone: formData.phone.trim(),
        assignedOffice: formData.assignedOffice,
        role: formData.role,
      };

      if (selectedEmployee) {
        await updateEmployee(selectedEmployee._id, payload);

        showSuccess("Employee updated successfully!");
      } else {
        await createEmployee({
          ...payload,
          password: formData.password,
          role: formData.role,
        });

        showSuccess("Employee created successfully!");
      }

      setModalOpen(false);
      setSelectedEmployee(null);
      setFormData({ ...emptyForm });
      setCurrentPage(1);

      await fetchEmployeeList();
    } catch (err) {
      showError(getFriendlyError(err));
    } finally {
      setFormLoading(false);
    }
  };

  // ACTIVATE / DEACTIVATE EMPLOYEE
  const handleToggleStatus = async (employee) => {
    const nextStatus = !employee.isActive;

    try {
      await updateEmployeeStatus(employee._id, nextStatus);

      showSuccess(
        nextStatus
          ? "Employee activated successfully!"
          : "Employee deactivated successfully!"
      );

      await fetchEmployeeList();

      setCurrentPage(1);
    } catch (err) {
      showError(getFriendlyError(err));
    }
  };

  // OPEN DELETE DIALOG
  const handleDelete = (employee) => {
    setDeleteEmployeeData(employee);
  };

  // CONFIRM DELETE / ARCHIVE
  const handleConfirmDelete = async () => {
    if (!deleteEmployeeData) return;

    try {
      setDeleteLoading(true);

      await deleteEmployee(deleteEmployeeData._id);

      showSuccess("Employee archived successfully!");

      setDeleteEmployeeData(null);
      setCurrentPage(1);

      await fetchEmployeeList();
    } catch (err) {
      showError(getFriendlyError(err));
    } finally {
      setDeleteLoading(false);
    }
  };

  // EMPLOYEE INITIALS
  const getInitials = (name = "") =>
    name
      .split(" ")
      .filter(Boolean)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  const avatarColors = [
    "bg-blue-100 text-blue-700",
    "bg-purple-100 text-purple-700",
    "bg-orange-100 text-orange-700",
    "bg-pink-100 text-pink-700",
    "bg-emerald-100 text-emerald-700",
  ];

  return (
    <div className="min-h-screen min-w-0 bg-slate-50 p-4 sm:p-6 lg:p-8">

      {/* HEADER */}
      <div className="mb-6 sm:mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2 text-xs sm:text-sm text-slate-500">
            <Building2 size={16} />
            <span>Admin</span>
            <span>/</span>
            <span className="font-medium text-blue-600">
              Employees
            </span>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Employees
          </h1>

          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Manage your organization's employees and their information.
          </p>
        </div>

        <div className="flex w-full gap-3 sm:w-auto">

          <button
            onClick={() => {
              fetchEmployeeList().catch(console.error);
              fetchOfficeList();
            }}
            disabled={loading}
            title="Refresh employees"
            className="shrink-0 rounded-xl border border-slate-200 bg-white p-3 text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={19}
              className={loading ? "animate-spin" : ""}
            />
          </button>

          <button
            type="button"
            onClick={handleAdd}
            className="flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 sm:px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
          >
            <Plus size={19} />
            Add Employee
          </button>

        </div>
      </div>

      {/* STAT CARDS */}
      <div className="mb-6 sm:mb-7 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">

        <StatCard
          title="Total Employees"
          value={employees.length}
          icon={Users}
          iconClass="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Active Employees"
          value={activeCount}
          icon={UserCheck}
          iconClass="bg-emerald-50 text-emerald-600"
        />

        <StatCard
          title="Inactive Employees"
          value={inactiveCount}
          icon={UserX}
          iconClass="bg-orange-50 text-orange-600"
        />

        <StatCard
          title="Departments"
          value={departmentCount}
          icon={Building2}
          iconClass="bg-purple-50 text-purple-600"
        />

      </div>

      {/* EMPLOYEE TABLE */}
      <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* TABLE HEADER */}
        <div className="border-b border-slate-200 p-4 sm:p-5">

          <div className="mb-5">
            <h2 className="font-semibold text-slate-900">
              All Employees
            </h2>

            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              View and manage all employee records.
            </p>
          </div>

          {/* SEARCH AND FILTERS */}
          <div className="flex flex-col gap-3 lg:flex-row">

            <div className="relative flex-1 min-w-0">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search name, email or employee code..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3">

              <div className="relative min-w-0">
                <Filter
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <select
                  value={departmentFilter}
                  onChange={(e) => {
                    setDepartmentFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-8 text-sm text-slate-700 outline-none focus:border-blue-500"
                >
                  <option value="All">All Departments</option>

                  {departments.map((department) => (
                    <option key={department} value={department}>
                      {department}
                    </option>
                  ))}
                </select>
              </div>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

            </div>
          </div>
        </div>

        {/* ERROR STATE */}
        {error && (
          <div className="m-4 sm:m-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}

            <button
              onClick={() => fetchEmployeeList().catch(() => {})}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* TABLE */}
        <div className="overflow-x-auto overscroll-x-contain">
          <table className="w-full min-w-[850px] text-left">

            <thead className="bg-slate-50">
              <tr className="text-xs uppercase tracking-wider text-slate-500">

                <th className="px-6 py-4 font-semibold">
                  Employee
                </th>

                <th className="px-6 py-4 font-semibold">
                  Employee Code
                </th>

                <th className="px-6 py-4 font-semibold">
                  Department
                </th>

                <th className="px-6 py-4 font-semibold">
                  Designation
                </th>

                <th className="px-6 py-4 font-semibold">
                  Status
                </th>

                <th className="px-6 py-4 text-right font-semibold">
                  Actions
                </th>

              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {loading && employees.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center">

                    <RefreshCw
                      size={28}
                      className="mx-auto mb-3 animate-spin text-blue-600"
                    />

                    <p className="text-sm text-slate-500">
                      Loading employees...
                    </p>

                  </td>
                </tr>
              ) : paginatedEmployees.length > 0 ? (

                paginatedEmployees.map((employee, index) => (
                  <tr
                    key={employee._id}
                    className="transition hover:bg-slate-50/80"
                  >

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">

                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                            avatarColors[index % avatarColors.length]
                          }`}
                        >
                          {getInitials(employee.name)}
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {employee.name}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {employee.email}
                          </p>
                        </div>

                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-600">
                        {employee.employeeCode || "—"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-700">
                        {employee.department || "—"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-600">
                        {employee.designation || "—"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                          employee.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            employee.isActive
                              ? "bg-emerald-500"
                              : "bg-slate-400"
                          }`}
                        />

                        {employee.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">

                        <button
                          onClick={() => setViewEmployee(employee)}
                          title="View employee"
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          onClick={() => handleEdit(employee)}
                          title="Edit employee"
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleToggleStatus(employee)}
                          title={
                            employee.isActive
                              ? "Deactivate employee"
                              : "Activate employee"
                          }
                          className={`rounded-lg p-2 transition ${
                            employee.isActive
                              ? "text-orange-500 hover:bg-orange-50"
                              : "text-emerald-600 hover:bg-emerald-50"
                          }`}
                        >
                          <Power size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(employee)}
                          title="Archive employee"
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))

              ) : (

                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center">

                    <Users
                      size={35}
                      className="mx-auto mb-3 text-slate-300"
                    />

                    <p className="font-semibold text-slate-700">
                      No employees found
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Try changing your search or filters.
                    </p>

                  </td>
                </tr>

              )}

            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-4 sm:px-5 py-4 sm:flex-row">

          <p className="text-xs sm:text-sm text-slate-500 text-center sm:text-left">
            Showing{" "}
            <span className="font-semibold text-slate-800">
              {filteredEmployees.length === 0
                ? 0
                : (currentPage - 1) * pageSize + 1}
              {" - "}
              {Math.min(
                currentPage * pageSize,
                filteredEmployees.length
              )}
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
              onClick={() => setCurrentPage((prev) => prev - 1)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="px-2 sm:px-3 text-xs sm:text-sm font-medium text-slate-700">
              Page {currentPage} of {totalPages}
            </span>

            <button
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((prev) => prev + 1)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>

          </div>
        </div>

      </div>

      {/* ADD / EDIT EMPLOYEE MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-3 sm:p-4 backdrop-blur-sm">

          <div className="my-auto w-full max-w-xl max-h-[calc(100dvh-24px)] overflow-y-auto rounded-2xl bg-white shadow-2xl">

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-4 sm:px-6 py-4 sm:py-5">

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {selectedEmployee
                    ? "Edit Employee"
                    : "Add New Employee"}
                </h2>

                <p className="mt-1 text-xs sm:text-sm text-slate-500">
                  Enter employee details below.
                </p>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                disabled={formLoading}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>

            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5 p-4 sm:p-6"
            >

              <div className="grid gap-4 sm:gap-5 sm:grid-cols-2">

                <FormField
                  label="Full Name"
                  icon={Users}
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter full name"
                />

                <FormField
                  label="Email Address"
                  icon={Mail}
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="employee@company.com"
                />

                {!selectedEmployee && (
                  <FormField
                    label="Password"
                    icon={LockKeyhole}
                    name="password"
                    type="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create employee password"
                  />
                )}

                <FormField
                  label="Employee Code"
                  icon={Hash}
                  name="employeeCode"
                  value={formData.employeeCode}
                  onChange={handleChange}
                  placeholder="EMP006"
                />

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Department
                  </label>

                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="">Select department</option>

                    {departments.map((department) => (
                      <option key={department} value={department}>
                        {department}
                      </option>
                    ))}
                  </select>
                </div>

                {/* EMPLOYEE ROLE DROPDOWN */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Employee Role
                  </label>

                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="employee">Employee</option>
                    <option value="manager">Manager</option>
                  </select>
                </div>

                {/* ASSIGNED OFFICE DROPDOWN */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Assigned Office
                  </label>

                  <select
                    name="assignedOffice"
                    value={formData.assignedOffice}
                    onChange={handleChange}
                    required
                    disabled={officeLoading || offices.length === 0}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 disabled:opacity-60"
                  >
                    <option value="">
                      {officeLoading
                        ? "Loading offices..."
                        : "Select office"}
                    </option>

                    {offices.map((office) => (
                      <option key={office._id} value={office._id}>
                        {office.name}
                        {office.address ? ` - ${office.address}` : ""}
                      </option>
                    ))}
                  </select>

                  {!officeLoading && offices.length === 0 && (
                    <p className="mt-1 text-xs text-red-500">
                      No active offices found. Please create an office first.
                    </p>
                  )}
                </div>

                <FormField
                  label="Designation"
                  icon={Briefcase}
                  name="designation"
                  value={formData.designation}
                  onChange={handleChange}
                  placeholder="Enter designation"
                />

                <FormField
                  label="Phone Number"
                  icon={Phone}
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                />

              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 border-t border-slate-100 pt-5">

                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={formLoading}
                  className="w-full sm:w-auto rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    formLoading ||
                    officeLoading ||
                    offices.length === 0
                  }
                  className="w-full sm:w-auto rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {formLoading
                    ? "Saving..."
                    : selectedEmployee
                      ? "Save Changes"
                      : "Create Employee"}
                </button>

              </div>
            </form>

          </div>
        </div>
      )}

      {/* VIEW EMPLOYEE MODAL */}
      {viewEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-3 sm:p-4 backdrop-blur-sm">

          <div className="my-auto w-full max-w-md max-h-[calc(100dvh-24px)] overflow-y-auto rounded-2xl bg-white p-4 sm:p-6 shadow-2xl">

            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Employee Details
              </h2>

              <button
                onClick={() => setViewEmployee(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mb-6 flex items-center gap-4">

              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-lg font-bold text-blue-700">
                {getInitials(viewEmployee.name)}
              </div>

              <div className="min-w-0">
                <h3 className="font-bold text-slate-900 break-words">
                  {viewEmployee.name}
                </h3>

                <p className="text-sm text-slate-500">
                  {viewEmployee.designation || "No designation"}
                </p>
              </div>

            </div>

            <div className="space-y-4">

              {[
                ["Email", viewEmployee.email],
                ["Employee Code", viewEmployee.employeeCode],
                ["Department", viewEmployee.department],
                [
                  "Assigned Office",
                  viewEmployee.assignedOffice?.name || "Not assigned",
                ],
                ["Designation", viewEmployee.designation],
                ["Phone", viewEmployee.phone],
                [
                  "Role",
                  viewEmployee.role === "manager"
                    ? "Manager"
                    : "Employee",
                ],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 border-b border-slate-100 pb-3"
                >
                  <span className="text-xs sm:text-sm text-slate-500">
                    {label}
                  </span>

                  <span className="max-w-[65%] break-all text-right text-xs sm:text-sm font-medium text-slate-800">
                    {value || "Not available"}
                  </span>
                </div>
              ))}

              <div className="flex justify-between gap-4">
                <span className="text-sm text-slate-500">
                  Status
                </span>

                <span
                  className={`text-sm font-semibold ${
                    viewEmployee.isActive
                      ? "text-emerald-600"
                      : "text-slate-500"
                  }`}
                >
                  {viewEmployee.isActive ? "Active" : "Inactive"}
                </span>
              </div>

            </div>

            <button
              onClick={() => setViewEmployee(null)}
              className="mt-6 w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Close
            </button>

          </div>
        </div>
      )}

      {/* CONFIRM DELETE DIALOG */}
      <ConfirmDialog
        open={!!deleteEmployeeData}
        title="Archive Employee?"
        message={
          <>
            Are you sure you want to archive{" "}
            <span className="font-semibold text-slate-900">
              {deleteEmployeeData?.name}
            </span>
            ? This employee will be removed from the active employee list.
          </>
        }
        confirmText="Yes, Archive"
        cancelText="Cancel"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteEmployeeData(null)}
        loading={deleteLoading}
        variant="danger"
      />

    </div>
  );
}

// REUSABLE STAT CARD
function StatCard({ title, value, icon: Icon, iconClass }) {
  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 sm:p-5 shadow-sm">

      <div className="flex items-center justify-between gap-2">

        <div className="min-w-0">
          <p className="text-xs sm:text-sm text-slate-500">
            {title}
          </p>

          <h3 className="mt-2 text-xl sm:text-2xl font-bold text-slate-900">
            {value}
          </h3>
        </div>

        <div className={`shrink-0 rounded-xl p-2 sm:p-3 ${iconClass}`}>
          <Icon size={20} />
        </div>

      </div>
    </div>
  );
}

// REUSABLE FORM FIELD
function FormField({
  label,
  icon: Icon,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>

      <div className="relative">
        <Icon
          size={17}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required
          minLength={type === "password" ? 8 : undefined}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
        />
      </div>
    </div>
  );
}

export default Employee;