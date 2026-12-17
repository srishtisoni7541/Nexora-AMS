import { Toaster } from "sonner";
import AppRoutes from "./routes/AppRoutes";
import { AuthProvider } from "./context/AuthContext";
import { AdminProvider } from "./context/AdminContext";

function App() {
  return (
    <>
      <Toaster position="top-right" richColors closeButton duration={4000} />
      <AuthProvider>
        <AdminProvider>
          {" "}
          <AppRoutes />
        </AdminProvider>
      </AuthProvider>
    </>
  );
}

export default App;
