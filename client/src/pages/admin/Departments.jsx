
import { useState } from "react";
import { Plus, Building2 } from "lucide-react";
import AdminPageShell, { DataTable, SearchInput, StatusBadge } from "../layout/AdminPageShell";


const initialDepartments = [
  { id: 1, name: "Development", code: "DEV", head: "Rahul Sharma", employees: 25, status: "Active" },
  { id: 2, name: "Human Resources", code: "HR", head: "Amit Verma", employees: 8, status: "Active" },
  { id: 3, name: "Finance", code: "FIN", head: "Priya Singh", employees: 10, status: "Active" },
  { id: 4, name: "Marketing", code: "MKT", head: "Neha Jain", employees: 12, status: "Inactive" },
];

function Departments() {
  const [departments] = useState(initialDepartments);
  const [search, setSearch] = useState("");

  const filtered = departments.filter((department) =>
    `${department.name} ${department.code} ${department.head}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const columns = [
    { key: "name", label: "Department" },
    { key: "code", label: "Code" },
    { key: "head", label: "Department Head" },
    { key: "employees", label: "Employees" },
    { key: "status", label: "Status", render: (value) => <StatusBadge status={value} /> },
  ];

  return (
    <AdminPageShell
      title="Departments"
      description="Create and manage organization departments."
      action={
        <button className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
          <Plus size={18} /> Add Department
        </button>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="rounded-2xl border bg-white p-5">
          <p className="text-sm text-slate-500">Total Departments</p>
          <h3 className="text-2xl font-bold mt-2">{departments.length}</h3>
        </div>

        <div className="rounded-2xl border bg-white p-5">
          <p className="text-sm text-slate-500">Active Departments</p>
          <h3 className="text-2xl font-bold mt-2">
            {departments.filter(d => d.status === "Active").length}
          </h3>
        </div>

        <div className="rounded-2xl border bg-white p-5">
          <p className="text-sm text-slate-500">Total Employees</p>
          <h3 className="text-2xl font-bold mt-2">
            {departments.reduce((sum, d) => sum + d.employees, 0)}
          </h3>
        </div>
      </div>

      <div className="mb-5">
        <SearchInput value={search} onChange={setSearch} placeholder="Search departments..." />
      </div>

      <DataTable columns={columns} rows={filtered} />
    </AdminPageShell>
  );
}

export default Departments;
