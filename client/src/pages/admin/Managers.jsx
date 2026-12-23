import { useEffect, useState } from "react";
import {
  Users,
  RefreshCw,
  Eye,
  Pencil,
  Trash2,
  Power,
  X,
  Save,
  Mail,
  Phone,
  BriefcaseBusiness,
  Building2,
  Hash,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { useAdmin } from "../../context/AdminContext";

import AdminPageShell, {
  DataTable,
  SearchInput,
  StatusBadge,
} from "../layout/AdminPageShell";

import {
  getManagerByIdService,
  updateManagerService,
  updateManagerStatusService,
  deleteManagerService,
} from "../../services/manager.service";

import ConfirmDialog from "../../components/common/ConfirmDialogue";

function Managers() {
  const {
    managers,
    managerLoading,
    managerError,
    managerPagination,
    fetchManagers,
  } = useAdmin();

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedManager, setSelectedManager] = useState(null);
  const [modalType, setModalType] = useState("");

  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");

  const [confirmConfig, setConfirmConfig] = useState({
    open: false,
    type: "",
    manager: null,
  });

  const [formData, setFormData] = useState({
    name: "",
    employeeCode: "",
    department: "",
    designation: "",
    phone: "",
  });

  const limit = 10;

  // FETCH MANAGERS
  const loadManagers = () => {
    return fetchManagers({
      page: currentPage,
      limit,
      search: search.trim(),
    });
  };

  useEffect(() => {
    loadManagers().catch(console.error);
  }, [currentPage, search]);

  // SEARCH
  const handleSearch = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  // REFRESH
  const handleRefresh = () => {
    loadManagers().catch(console.error);
  };

  // VIEW MANAGER
  const handleView = async (manager) => {
    setSelectedManager(null);
    setActionError("");
    setModalType("view");

    try {
      setActionLoading(true);

      const response = await getManagerByIdService(manager._id);

      const details =
        response?.data?.manager ||
        response?.data ||
        response?.manager ||
        response;

      setSelectedManager(details);
    } catch (error) {
      setActionError(
        error.response?.data?.message ||
          "Unable to fetch manager details."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // OPEN EDIT MODAL
  const handleEdit = (manager) => {
    setSelectedManager(manager);

    setFormData({
      name: manager.name || "",
      employeeCode: manager.employeeCode || "",
      department:
        typeof manager.department === "object"
          ? manager.department?._id || ""
          : manager.department || "",
      designation: manager.designation || "",
      phone: manager.phone || "",
    });

    setActionError("");
    setModalType("edit");
  };

  // UPDATE MANAGER
  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      setActionLoading(true);
      setActionError("");

      await updateManagerService(selectedManager._id, formData);

      await loadManagers();

      closeModal();
    } catch (error) {
      setActionError(
        error.response?.data?.message ||
          "Unable to update manager."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // OPEN STATUS CONFIRMATION
  const handleStatusChange = (manager) => {
    setConfirmConfig({
      open: true,
      type: "status",
      manager,
    });
  };

  // OPEN DELETE CONFIRMATION
  const handleDelete = (manager) => {
    setConfirmConfig({
      open: true,
      type: "delete",
      manager,
    });
  };

  // CLOSE CONFIRMATION
  const closeConfirmDialog = () => {
    if (actionLoading) return;

    setConfirmConfig({
      open: false,
      type: "",
      manager: null,
    });
  };

  // CONFIRM STATUS / DELETE ACTION
  const handleConfirmAction = async () => {
    const { type, manager } = confirmConfig;

    if (!manager) return;

    try {
      setActionLoading(true);
      setActionError("");

      if (type === "status") {
        await updateManagerStatusService(
          manager._id,
          !manager.isActive
        );
      }

      if (type === "delete") {
        await deleteManagerService(manager._id);
      }

      await loadManagers();

      setConfirmConfig({
        open: false,
        type: "",
        manager: null,
      });
    } catch (error) {
      setActionError(
        error.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // CLOSE VIEW / EDIT MODAL
  const closeModal = () => {
    if (actionLoading) return;

    setModalType("");
    setSelectedManager(null);
    setActionError("");
  };

  // INPUT CHANGE
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // STATISTICS
  const activeManagers = managers.filter(
    (manager) => manager.isActive
  ).length;

  const inactiveManagers = managers.filter(
    (manager) => !manager.isActive
  ).length;

  // TABLE DATA
  const rows = managers.map((manager) => ({
    ...manager,
    id: manager._id,
    status: manager.isActive ? "Active" : "Inactive",
  }));

  // TABLE COLUMNS
  const columns = [
    {
      key: "name",
      label: "Manager",
    },
    {
      key: "email",
      label: "Email",
    },
    {
      key: "department",
      label: "Department",
      render: (value) =>
        typeof value === "object"
          ? value?.name || "—"
          : value || "—",
    },
    {
      key: "employeeCode",
      label: "Employee Code",
      render: (value) => value || "—",
    },
    {
      key: "designation",
      label: "Designation",
      render: (value) => value || "—",
    },
    {
      key: "status",
      label: "Status",
      render: (value) => <StatusBadge status={value} />,
    },
    {
      key: "actions",
      label: "Actions",
      render: (_, manager) => (
        <div className="flex items-center gap-2 whitespace-nowrap">

          {/* VIEW */}
          <button
            type="button"
            title="View manager"
            onClick={() => handleView(manager)}
            className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
          >
            <Eye size={17} />
          </button>

          {/* EDIT */}
          <button
            type="button"
            title="Edit manager"
            onClick={() => handleEdit(manager)}
            className="rounded-lg p-2 text-amber-600 transition hover:bg-amber-50"
          >
            <Pencil size={17} />
          </button>

          {/* STATUS */}
          <button
            type="button"
            title={manager.isActive ? "Deactivate" : "Activate"}
            onClick={() => handleStatusChange(manager)}
            disabled={actionLoading}
            className="rounded-lg p-2 text-green-600 transition hover:bg-green-50 disabled:opacity-50"
          >
            <Power size={17} />
          </button>

          {/* DELETE */}
          <button
            type="button"
            title="Delete manager"
            onClick={() => handleDelete(manager)}
            disabled={actionLoading}
            className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
          >
            <Trash2 size={17} />
          </button>

        </div>
      ),
    },
  ];

  return (
    <AdminPageShell
      title="Managers"
      description="Manage organization managers and their teams."
      action={
        <button
          type="button"
          onClick={handleRefresh}
          disabled={managerLoading}
          className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={managerLoading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      }
    >

      {/* STAT CARDS */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">

        <Stat
          title="Total Managers"
          value={managerPagination.total}
          icon={<Users size={20} />}
        />

        <Stat
          title="Active Managers"
          value={activeManagers}
          icon={<UserRound size={20} />}
        />

        <Stat
          title="Inactive Managers"
          value={inactiveManagers}
          icon={<UserXIcon />}
        />

      </div>

      {/* SEARCH */}
      <div className="mb-5 w-full min-w-0">
        <SearchInput
          value={search}
          onChange={handleSearch}
          placeholder="Search managers..."
        />
      </div>

      {/* ERROR */}
      {managerError && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {managerError}
        </div>
      )}

      {actionError && !modalType && !confirmConfig.open && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {actionError}
        </div>
      )}

      {/* TABLE */}
      {managerLoading && managers.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">
          <RefreshCw
            size={25}
            className="mx-auto mb-3 animate-spin"
          />
          Loading managers...
        </div>
      ) : (
        <div className="w-full min-w-0 overflow-x-auto overscroll-x-contain">
          <DataTable columns={columns} rows={rows} />
        </div>
      )}

      {/* PAGINATION */}
      <div className="mt-5 flex flex-col items-center justify-between gap-3 sm:flex-row">

        <p className="text-xs sm:text-sm text-slate-500">
          Total managers: {managerPagination.total}
        </p>

        <div className="flex items-center gap-2 sm:gap-3">

          <button
            type="button"
            disabled={currentPage <= 1 || managerLoading}
            onClick={() =>
              setCurrentPage((prev) => prev - 1)
            }
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs sm:text-sm disabled:opacity-40"
          >
            Previous
          </button>

          <span className="whitespace-nowrap text-xs sm:text-sm text-slate-600">
            {managerPagination.page || currentPage} /{" "}
            {Math.max(1, managerPagination.totalPages || 1)}
          </span>

          <button
            type="button"
            disabled={
              currentPage >=
                (managerPagination.totalPages || 1) ||
              managerLoading
            }
            onClick={() =>
              setCurrentPage((prev) => prev + 1)
            }
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs sm:text-sm disabled:opacity-40"
          >
            Next
          </button>

        </div>
      </div>

      {/* VIEW / EDIT MODAL */}
      {modalType && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-3 sm:p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget &&
              !actionLoading
            ) {
              closeModal();
            }
          }}
        >

          <div className="my-auto max-h-[calc(100dvh-24px)] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

            {/* MODAL HEADER */}
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white p-4 sm:p-5">

              <div className="min-w-0">
                <h2 className="text-lg sm:text-xl font-bold text-slate-800">
                  {modalType === "view"
                    ? "Manager Details"
                    : "Edit Manager"}
                </h2>

                <p className="mt-1 text-xs sm:text-sm text-slate-500">
                  {modalType === "view"
                    ? "Complete manager profile information"
                    : "Update manager information"}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={actionLoading}
                className="shrink-0 rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 disabled:opacity-50"
              >
                <X size={20} />
              </button>

            </div>

            <div className="p-4 sm:p-5">

              {/* MODAL ERROR */}
              {actionError && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                  {actionError}
                </div>
              )}

              {/* VIEW MANAGER */}
              {modalType === "view" && (
                actionLoading && !selectedManager ? (

                  <div className="flex flex-col items-center justify-center py-16">
                    <RefreshCw
                      className="mb-3 animate-spin text-blue-600"
                      size={28}
                    />

                    <p className="text-sm text-slate-500">
                      Loading manager details...
                    </p>
                  </div>

                ) : selectedManager ? (

                  <div className="space-y-6">

                    {/* PROFILE HEADER */}
                    <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 sm:flex-row sm:items-center">

                      <div className="flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                        <UserRound size={30} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg sm:text-xl font-bold text-slate-800 break-words">
                          {selectedManager.name || "Manager"}
                        </h3>

                        <p className="mt-1 break-all text-xs sm:text-sm text-slate-500">
                          {selectedManager.email || "No email available"}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-2">

                          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                            {selectedManager.role || "Manager"}
                          </span>

                          <StatusBadge
                            status={
                              selectedManager.isActive
                                ? "Active"
                                : "Inactive"
                            }
                          />

                        </div>
                      </div>

                    </div>

                    {/* EMPLOYMENT INFORMATION */}
                    <div>

                      <div className="mb-4 flex items-center gap-2">
                        <BriefcaseBusiness
                          size={18}
                          className="text-blue-600"
                        />

                        <h3 className="font-bold text-slate-800">
                          Employment Information
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                        <Detail
                          label="Employee Code"
                          value={selectedManager.employeeCode}
                          icon={<Hash size={17} />}
                        />

                        <Detail
                          label="Department"
                          value={
                            typeof selectedManager.department === "object"
                              ? selectedManager.department?.name
                              : selectedManager.department
                          }
                          icon={<Building2 size={17} />}
                        />

                        <Detail
                          label="Designation"
                          value={selectedManager.designation}
                          icon={<BriefcaseBusiness size={17} />}
                        />

                        <Detail
                          label="System Role"
                          value={selectedManager.role}
                          icon={<ShieldCheck size={17} />}
                        />

                      </div>
                    </div>

                    {/* CONTACT INFORMATION */}
                    <div>

                      <div className="mb-4 flex items-center gap-2">
                        <Phone
                          size={18}
                          className="text-blue-600"
                        />

                        <h3 className="font-bold text-slate-800">
                          Contact Information
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                        <Detail
                          label="Email Address"
                          value={selectedManager.email}
                          icon={<Mail size={17} />}
                        />

                        <Detail
                          label="Phone Number"
                          value={selectedManager.phone}
                          icon={<Phone size={17} />}
                        />

                      </div>
                    </div>

                    {/* FOOTER */}
                    <div className="flex justify-end border-t border-slate-200 pt-4">

                      <button
                        type="button"
                        onClick={() => handleEdit(selectedManager)}
                        className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                      >
                        <Pencil size={16} />
                        Edit Manager
                      </button>

                    </div>

                  </div>

                ) : (

                  <p className="py-8 text-center text-slate-500">
                    Manager details not found.
                  </p>

                )
              )}

              {/* EDIT MANAGER */}
              {modalType === "edit" && (
                <form
                  onSubmit={handleUpdate}
                  className="space-y-4"
                >

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                    <FormField
                      label="Name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                    />

                    <FormField
                      label="Employee Code"
                      name="employeeCode"
                      value={formData.employeeCode}
                      onChange={handleInputChange}
                    />

                    <FormField
                      label="Department"
                      name="department"
                      value={formData.department}
                      onChange={handleInputChange}
                    />

                    <FormField
                      label="Designation"
                      name="designation"
                      value={formData.designation}
                      onChange={handleInputChange}
                    />

                    <FormField
                      label="Phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                    />

                  </div>

                  <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end">

                    <button
                      type="button"
                      onClick={closeModal}
                      disabled={actionLoading}
                      className="w-full sm:w-auto rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      <Save size={16} />

                      {actionLoading
                        ? "Saving..."
                        : "Save Changes"}
                    </button>

                  </div>

                </form>
              )}

            </div>
          </div>
        </div>
      )}

      {/* EXISTING CONFIRM DIALOG */}
      <ConfirmDialog
        open={confirmConfig.open}
        title={
          confirmConfig.type === "delete"
            ? "Delete Manager?"
            : confirmConfig.manager?.isActive
              ? "Deactivate Manager?"
              : "Activate Manager?"
        }
        message={
          confirmConfig.type === "delete" ? (
            <>
              Are you sure you want to delete{" "}
              <strong>{confirmConfig.manager?.name}</strong>?
              This action may affect their access to the system.
            </>
          ) : (
            <>
              Are you sure you want to{" "}
              <strong>
                {confirmConfig.manager?.isActive
                  ? "deactivate"
                  : "activate"}
              </strong>{" "}
              <strong>{confirmConfig.manager?.name}</strong>?
            </>
          )
        }
        confirmText={
          confirmConfig.type === "delete"
            ? "Delete Manager"
            : confirmConfig.manager?.isActive
              ? "Deactivate"
              : "Activate"
        }
        cancelText="Cancel"
        variant={
          confirmConfig.type === "delete" ||
          confirmConfig.manager?.isActive
            ? "danger"
            : "primary"
        }
        loading={actionLoading}
        onConfirm={handleConfirmAction}
        onCancel={closeConfirmDialog}
        icon={
          confirmConfig.type === "delete" ||
          confirmConfig.manager?.isActive
            ? Trash2
            : Power
        }
      />

    </AdminPageShell>
  );
}

// STAT CARD
function Stat({ title, value, icon }) {
  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 sm:p-5">

      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm text-slate-500">

        <span>{title}</span>

        {icon && (
          <span className="shrink-0 text-blue-600">
            {icon}
          </span>
        )}

      </div>

      <p className="mt-3 text-xl sm:text-2xl font-bold text-slate-800">
        {value}
      </p>

    </div>
  );
}

// DETAIL CARD
function Detail({ label, value, icon }) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:p-4 transition hover:border-blue-200 hover:bg-slate-50">

      <div className="shrink-0 rounded-lg bg-blue-50 p-2 text-blue-600">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-semibold text-slate-800">
          {value || "Not provided"}
        </p>
      </div>

    </div>
  );
}

// FORM FIELD
function FormField({
  label,
  name,
  value,
  onChange,
  required = false,
}) {
  return (
    <div className="min-w-0">
      <label className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <input
        type="text"
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </div>
  );
}

// INACTIVE MANAGER ICON
function UserXIcon() {
  return <Users size={20} className="opacity-50" />;
}

export default Managers;