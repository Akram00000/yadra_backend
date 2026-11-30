import { StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import "./index.css";
import { AuthProvider, useAuth } from "./auth";
import Layout from "./Layout";
import { PageLoader, ToastProvider } from "./ui";
import Home from "./pages/Home";
import Companies from "./pages/Companies";
import CompanyPage from "./pages/CompanyPage";
import { Login, Register } from "./pages/Auth";
import Account from "./pages/Account";
import Dashboard from "./pages/Dashboard";
import RegisterCompany from "./pages/RegisterCompany";

function Guard({ roles, children }: { roles?: number[]; children: ReactNode }) {
  const { user, ready } = useAuth();
  if (!ready) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <>{children}</>;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="companies" element={<Companies />} />
              <Route path="companies/:id" element={<CompanyPage />} />
              <Route path="login" element={<Login />} />
              <Route path="register" element={<Register />} />
              <Route path="register-company" element={<RegisterCompany />} />
              <Route path="account" element={<Guard><Account /></Guard>} />
              <Route path="business" element={<Guard roles={[3, 4]}><Dashboard /></Guard>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </StrictMode>,
);
