import { Toaster } from "sonner";
import AppRoutes from "./routes/AppRoutes";
import { AuthProvider } from "./context/AuthContext";
import { AdminProvider } from "./context/AdminContext";
import { AttendanceProvider } from "./context/AttendanceContext";
import InstallApp from "./components/InstallApp";

function App() {
  return (
    <>
      <Toaster position="top-right" richColors closeButton duration={4000} />
      <AuthProvider>
        <AdminProvider>
          {" "}
         <AttendanceProvider>
           <AppRoutes />
           <InstallApp/>
         </AttendanceProvider>
        </AdminProvider>
      </AuthProvider>
    </>
  );
}

export default App;
