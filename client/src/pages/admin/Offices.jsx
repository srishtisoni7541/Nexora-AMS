
import { useState } from "react";
import { MapPin, Plus } from "lucide-react";
import AdminPageShell, { DataTable, SearchInput, StatusBadge } from "../layout/AdminPageShell";

const initialOffices = [
  { id: 1, name: "Bhopal Office", address: "Indrapuri, Bhopal", radius: "100 meters", employees: 35, status: "Active" },
  { id: 2, name: "Indore Office", address: "Vijay Nagar, Indore", radius: "100 meters", employees: 25, status: "Active" },
];

function Offices() {
  const [offices] = useState(initialOffices);
  const [search, setSearch] = useState("");

  const filtered = offices.filter((office) =>
    `${office.name} ${office.address}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const columns = [
    { key: "name", label: "Office Name" },
    { key: "address", label: "Address" },
    { key: "radius", label: "Geofence Radius" },
    { key: "employees", label: "Assigned Employees" },
    { key: "status", label: "Status", render: (value) => <StatusBadge status={value} /> },
  ];

  return (
    <AdminPageShell
      title="Office Locations"
      description="View organization office locations and assigned employees."
      action={
        <button className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white">
          <Plus size={18} /> Add Office
        </button>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
        <div className="rounded-2xl border bg-white p-5">
          <MapPin className="text-blue-600 mb-3" />
          <p className="text-sm text-slate-500">Total Offices</p>
          <h3 className="text-2xl font-bold mt-2">{offices.length}</h3>
        </div>

        <div className="rounded-2xl border bg-white p-5">
          <MapPin className="text-green-600 mb-3" />
          <p className="text-sm text-slate-500">Active Offices</p>
          <h3 className="text-2xl font-bold mt-2">
            {offices.filter(o => o.status === "Active").length}
          </h3>
        </div>
      </div>

      <div className="mb-5">
        <SearchInput value={search} onChange={setSearch} placeholder="Search offices..." />
      </div>

      <DataTable columns={columns} rows={filtered} />
    </AdminPageShell>
  );
}

export default Offices;
