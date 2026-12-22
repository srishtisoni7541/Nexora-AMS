
import { Routes, Route, Navigate } from "react-router-dom";

// Auth Pages
import Login from "../pages/auth/Login";
import RegisterOrganization from "../pages/auth/RegisterOrg";

// Protected Route
import ProtectedRoute from "./ProtectedRoutes";

// Layout
import AdminLayout from "../components/Layout/DashboardLayout";

// Admin Pages
import AdminDashboard from "../pages/admin/Dashboard";
import Employee from "../pages/admin/Employee";
import CompanyPolicy from "../pages/admin/CompanyPolicy";
import Managers from "../pages/admin/Managers";
import Reports from "../pages/admin/Reports";
import Offices from "../pages/admin/Offices";
import AttendanceHistory from "../pages/admin/AttendanceHistory";
import AttendanceException from "../pages/admin/AttendanceException";
import AdminAttendanceDashboard from "../pages/admin/AdminAttendanceDashboard";
import Departments from "../pages/admin/Departments";

// Manager Pages
import ManagerDashboard from "../pages/manager/Dashboard";

// Employee Pages
import EmployeeDashboard from "../pages/employee/Dashboard";
import MyAttendance from "../pages/employee/MyAttendance";

// Profile
import Profile from "../pages/profile/Profile";

function AppRoutes() {
  return (
    <Routes>

      {/* Default Route */}
      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      {/* Authentication */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<RegisterOrganization />} />

      {/* ================= ADMIN ROUTES ================= */}

      <Route
        path="/admin"
        element={<AdminLayout />}
      >

        <Route
          path="dashboard"
          element={
            <ProtectedRoute allowedRole={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="employees"
          element={
            <ProtectedRoute allowedRole={["admin"]}>
              <Employee />
            </ProtectedRoute>
          }
        />

        <Route
          path="managers"
          element={
            <ProtectedRoute allowedRole={["admin"]}>
              <Managers />
            </ProtectedRoute>
          }
        />

        <Route
          path="departments"
          element={
            <ProtectedRoute allowedRole={["admin"]}>
              <Departments />
            </ProtectedRoute>
          }
        />

        <Route
          path="attendance"
          element={
            <ProtectedRoute allowedRole={["admin"]}>
              <AdminAttendanceDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="attendance/exceptions"
          element={
            <ProtectedRoute allowedRole={["admin"]}>
              <AttendanceException />
            </ProtectedRoute>
          }
        />

        <Route
          path="attendance/history"
          element={
            <ProtectedRoute allowedRole={["admin"]}>
              <AttendanceHistory />
            </ProtectedRoute>
          }
        />

        <Route
          path="offices"
          element={
            <ProtectedRoute allowedRole={["admin"]}>
              <Offices />
            </ProtectedRoute>
          }
        />

        <Route
          path="office-list"
          element={
            <ProtectedRoute allowedRole={["admin"]}>
              <Offices />
            </ProtectedRoute>
          }
        />

        <Route
          path="reports"
          element={
            <ProtectedRoute allowedRole={["admin"]}>
              <Reports />
            </ProtectedRoute>
          }
        />

        <Route
          path="company-policy"
          element={
            <ProtectedRoute allowedRole={["admin"]}>
              <CompanyPolicy />
            </ProtectedRoute>
          }
        />

        {/* Admin Profile */}
        <Route
          path="profile"
          element={
            <ProtectedRoute allowedRole={["admin"]}>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          index
          element={<Navigate to="dashboard" replace />}
        />

      </Route>

      {/* ================= MANAGER ROUTES ================= */}

      <Route
        path="/manager/dashboard"
        element={
          <ProtectedRoute allowedRole={["manager"]}>
            <ManagerDashboard />
          </ProtectedRoute>
        }
      />

      {/* Manager Profile */}
      <Route
        path="/manager/profile"
        element={
          <ProtectedRoute allowedRole={["manager"]}>
            <Profile />
          </ProtectedRoute>
        }
      />

      {/* ================= EMPLOYEE ROUTES ================= */}

      <Route
        path="/employee/dashboard"
        element={
          <ProtectedRoute allowedRole={["employee"]}>
            <EmployeeDashboard />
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

      {/* Employee Profile */}
      <Route
        path="/employee/profile"
        element={
          <ProtectedRoute allowedRole={["employee"]}>
            <Profile />
          </ProtectedRoute>
        }
      />

      {/* Not Found */}
      <Route
        path="*"
        element={<Navigate to="/login" replace />}
      />

    </Routes>
  );
}

export default AppRoutes;
