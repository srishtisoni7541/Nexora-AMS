
import { useState } from "react";
import { Plus, Users } from "lucide-react";
import AdminPageShell, { DataTable, SearchInput, StatusBadge } from "../layout/AdminPageShell";

const initialManagers = [
  { id: 1, name: "Rahul Sharma", email: "rahul@example.com", department: "Development", employees: 12, status: "Active" },
  { id: 2, name: "Amit Verma", email: "amit@example.com", department: "HR", employees: 8, status: "Active" },
  { id: 3, name: "Priya Singh", email: "priya@example.com", department: "Finance", employees: 6, status: "Inactive" },
];

function Managers() {
  const [managers] = useState(initialManagers);
  const [search, setSearch] = useState("");

  const filtered = managers.filter((manager) =>
    `${manager.name} ${manager.email} ${manager.department}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const columns = [
    { key: "name", label: "Manager" },
    { key: "email", label: "Email" },
    { key: "department", label: "Department" },
    { key: "employees", label: "Team Size" },
    { key: "status", label: "Status", render: (value) => <StatusBadge status={value} /> },
  ];

  return (
    <AdminPageShell
      title="Managers"
      description="Manage organization managers and their teams."
      action={
        <button className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
          <Plus size={18} /> Add Manager
        </button>
      }
    >
      <div className="mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Stat title="Total Managers" value={managers.length} icon={<Users />} />
        <Stat title="Active Managers" value={managers.filter(m => m.status === "Active").length} />
        <Stat title="Inactive Managers" value={managers.filter(m => m.status === "Inactive").length} />
      </div>

      <div className="mb-5">
        <SearchInput value={search} onChange={setSearch} placeholder="Search managers..." />
      </div>

      <DataTable columns={columns} rows={filtered} />
    </AdminPageShell>
  );
}

function Stat({ title, value, icon }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex justify-between text-slate-500 text-sm">
        {title}
        {icon && <span className="text-blue-600">{icon}</span>}
      </div>
      <p className="mt-3 text-2xl font-bold text-slate-800">{value}</p>
    </div>
  );
}

export default Managers;
