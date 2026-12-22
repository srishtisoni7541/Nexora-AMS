
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

function AdminLayout() {
  return (
    <div className="h-dvh w-full overflow-hidden bg-slate-100">
      <Sidebar role="admin" />

      {/* Right side content */}
      <main className="h-dvh min-w-0 overflow-y-auto md:ml-64">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
