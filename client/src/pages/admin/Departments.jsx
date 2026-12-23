import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Power,
  Building2,
  Users,
  X,
  Loader2,
} from "lucide-react";

import AdminPageShell, {
  DataTable,
  StatusBadge,
} from "../layout/AdminPageShell";
import { createDepartmentService, deleteDepartmentService, getDepartmentsService, updateDepartmentService } from "../../services/department.service";


function Departments() {
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 100,
    totalPages: 1,
  });

  // FETCH DEPARTMENTS
  const fetchDepartments = useCallback(async () => {
    try {
      setLoading(true);

      const response = await getDepartmentsService({
        page: 1,
        limit: 100,
        search,
      });

      const result = response.data;

      setDepartments(result?.departments || []);
      setPagination(
        result?.pagination || {
          total: 0,
          page: 1,
          limit: 100,
          totalPages: 1,
        }
      );
    } catch (error) {
      console.error("Fetch departments error:", error);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  // OPEN ADD MODAL
  const handleAdd = () => {
    setEditingDepartment(null);

    setFormData({
      name: "",
      description: "",
    });

    setModalOpen(true);
  };

  // OPEN EDIT MODAL
  const handleEdit = (department) => {
    setEditingDepartment(department);

    setFormData({
      name: department.name || "",
      description: department.description || "",
    });

    setModalOpen(true);
  };

  // HANDLE INPUT
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // CREATE / UPDATE DEPARTMENT
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      return;
    }

    try {
      setSaving(true);

      if (editingDepartment) {
        await updateDepartmentService(
          editingDepartment._id,
          formData
        );
      } else {
        await createDepartmentService(formData);
      }

      setModalOpen(false);

      setFormData({
        name: "",
        description: "",
      });

      setEditingDepartment(null);

      await fetchDepartments();
    } catch (error) {
      console.error("Save department error:", error);
    } finally {
      setSaving(false);
    }
  };

  // ACTIVATE / DEACTIVATE
  const handleStatusChange = async (department) => {
    const newStatus = !department.isActive;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        newStatus ? "activate" : "deactivate"
      } ${department.name}?`
    );

    if (!confirmed) return;

    try {
      await updateDepartmentStatusService(department._id, {
        isActive: newStatus,
      });

      await fetchDepartments();
    } catch (error) {
      console.error("Department status error:", error);
    }
  };

  // DELETE DEPARTMENT
  const handleDelete = async (department) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${department.name}?`
    );

    if (!confirmed) return;

    try {
      await deleteDepartmentService(department._id);

      await fetchDepartments();
    } catch (error) {
      console.error("Delete department error:", error);
    }
  };

  const activeDepartments = departments.filter(
    (department) => department.isActive
  ).length;

  const inactiveDepartments = departments.filter(
    (department) => !department.isActive
  ).length;

  const columns = [
    {
      key: "name",
      label: "Department",
      render: (value) => (
        <div className="font-semibold text-slate-800">
          {value}
        </div>
      ),
    },
    {
      key: "description",
      label: "Description",
      render: (value) => (
        <span className="text-sm text-slate-600">
          {value || "No description"}
        </span>
      ),
    },
    {
      key: "isActive",
      label: "Status",
      render: (value) => (
        <StatusBadge status={value ? "Active" : "Inactive"} />
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (_, department) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleEdit(department)}
            title="Edit department"
            className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
          >
            <Pencil size={16} />
          </button>

          <button
            onClick={() => handleStatusChange(department)}
            title={department.isActive ? "Deactivate" : "Activate"}
            className={`rounded-lg p-2 ${
              department.isActive
                ? "text-amber-600 hover:bg-amber-50"
                : "text-green-600 hover:bg-green-50"
            }`}
          >
            <Power size={16} />
          </button>

          <button
            onClick={() => handleDelete(department)}
            title="Delete department"
            className="rounded-lg p-2 text-red-600 hover:bg-red-50"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminPageShell
      title="Departments"
      description="Create and manage organization departments."
      action={
        <button
          onClick={handleAdd}
          className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Add Department
        </button>
      }
    >
      {/* STATISTICS */}
      <div className="mb-5 grid grid-cols-1 min-[420px]:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs sm:text-sm text-slate-500">
              Total Departments
            </p>
            <Building2 size={19} className="text-blue-600" />
          </div>

          <h3 className="mt-2 text-2xl font-bold text-slate-900">
            {pagination.total}
          </h3>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <p className="text-xs sm:text-sm text-slate-500">
            Active Departments
          </p>

          <h3 className="mt-2 text-2xl font-bold text-green-600">
            {activeDepartments}
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Among fetched departments
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 min-[420px]:col-span-2 xl:col-span-1">
          <p className="text-xs sm:text-sm text-slate-500">
            Inactive Departments
          </p>

          <h3 className="mt-2 text-2xl font-bold text-red-500">
            {inactiveDepartments}
          </h3>
        </div>
      </div>

      {/* SEARCH */}
      <div className="mb-5">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search departments..."
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {/* TABLE */}
      <div className="w-full overflow-x-auto rounded-xl">
        {loading ? (
          <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 size={20} className="animate-spin" />
            Loading departments...
          </div>
        ) : departments.length === 0 ? (
          <div className="flex min-h-48 flex-col items-center justify-center gap-2 text-center">
            <Building2 size={35} className="text-slate-300" />

            <p className="font-semibold text-slate-700">
              No departments found
            </p>

            <p className="text-sm text-slate-500">
              Add a department or try another search.
            </p>
          </div>
        ) : (
          <DataTable columns={columns} rows={departments} />
        )}
      </div>

      {/* ADD / EDIT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingDepartment
                    ? "Edit Department"
                    : "Add Department"}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Enter department information below.
                </p>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5 sm:p-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Department Name *
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Development"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Description
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter department description..."
                  rows={4}
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || !formData.name.trim()}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && (
                    <Loader2 size={16} className="animate-spin" />
                  )}

                  {editingDepartment
                    ? "Update Department"
                    : "Create Department"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminPageShell>
  );
}

export default Departments;