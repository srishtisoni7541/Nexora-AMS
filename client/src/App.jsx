import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/auth/Login";
import RegisterOrganization from "./pages/auth/RegisterOrg";
import { Toaster } from "sonner";

function App() {
  return (
    <>
      <Toaster
        position="top-right"
        richColors
        closeButton
        duration={4000}
        expand={false}
        toastOptions={{
          style: {
            borderRadius: "12px",
            fontSize: "14px",
          },
        }}
      />
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<RegisterOrganization />} />
      </Routes>
    </>
  );
}

export default App;
