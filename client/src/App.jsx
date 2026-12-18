import { Toaster } from "sonner";
import AppRoutes from "./routes/AppRoutes";
import { AuthProvider } from "./context/AuthContext";
import { AdminProvider } from "./context/AdminContext";
import { AttendanceProvider } from "./context/AttendanceContext";

function App() {
  return (
    <>
      <Toaster position="top-right" richColors closeButton duration={4000} />
      <AuthProvider>
        <AdminProvider>
          {" "}
         <AttendanceProvider>
           <AppRoutes />
         </AttendanceProvider>
        </AdminProvider>
      </AuthProvider>
    </>
  );
}

export default App;
