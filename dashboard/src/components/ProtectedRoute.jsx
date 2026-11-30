import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { api, tokenStore } from "../api";

/** Only signed-in platform administrators (role 1) can use the dashboard. */
function ProtectedRoute({ children }) {
  const [status, setStatus] = useState(tokenStore.get() ? "checking" : "out");

  useEffect(() => {
    if (status !== "checking") return;
    api("/auth/me")
      .then(({ user }) => setStatus(user.role === 1 ? "in" : "forbidden"))
      .catch(() => setStatus("out"));
  }, [status]);

  if (status === "checking") {
    return (
      <div className="flex h-screen items-center justify-center bg-white">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#C1DCDC] border-t-gray-900" />
      </div>
    );
  }
  if (status === "forbidden") {
    tokenStore.set(null);
    return <Navigate to="/login" state={{ error: "This dashboard is for platform administrators." }} />;
  }
  return status === "in" ? children : <Navigate to="/login" />;
}

export default ProtectedRoute;
