import { Routes, Route, Navigate } from "react-router-dom";

import Login from "../pages/auth/Login";
import RegisterOrganization from "../pages/auth/RegisterOrg";
import AdminDashboard from "../pages/admin/Dashboard";
import ProtectedRoute from "./ProtectedRoutes";
import ManagerDashboard from "../pages/manager/Dashboard";
import EmployeeDashboard from "../pages/employee/Dashboard";
import OfficeManagement from "../pages/admin/OfficeManagement";
import Employee from "../pages/admin/Employee";
import MyAttendance from "../pages/employee/MyAttendance";
import CompanyPolicy from "../pages/admin/CompanyPolicy";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<RegisterOrganization />} />

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRole={["admin"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/manager/dashboard"
        element={
          <ProtectedRoute allowedRole={["manager"]}>
            <ManagerDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/employee/dashboard"
        element={
          <ProtectedRoute allowedRole={["employee"]}>
            <EmployeeDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/offices"
        element={
          <ProtectedRoute allowedRole={["admin"]}>
            <OfficeManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/employees"
        element={
          <ProtectedRoute allowedRole={["admin"]}>
            <Employee />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employee/attendance"
        element={
          <ProtectedRoute allowedRole={["employee"]}>
            <MyAttendance />
          </ProtectedRoute>
        }
      />

      <Route
  path="/admin/company-policy"
  element={
    <ProtectedRoute allowedRole={["admin"]}>
      <CompanyPolicy />
    </ProtectedRoute>
  }
/>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default AppRoutes;
