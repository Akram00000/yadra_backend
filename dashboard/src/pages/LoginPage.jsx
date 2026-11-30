import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { api, invalidate, tokenStore } from "../api";

const DEMO = { email: "admin@yadra.demo", password: "Demo1234" };

function LoginPage() {
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState(location.state?.error ?? "");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (credentials = { email, password }) => {
    setBusy(true);
    setErrorMessage("");
    try {
      const { token, user } = await api("/auth/login", { body: credentials });
      if (user.role !== 1) {
        setErrorMessage("This dashboard is for platform administrators. Company accounts use the dashboard on the public site.");
        return;
      }
      tokenStore.set(token);
      invalidate();
      navigate("/");
    } catch (e) {
      setErrorMessage(e.message);
    } finally {
      setBusy(false);
    }
  };

  // Animation variant for the image
  const imageVariants = {
    hidden: { scale: 0, opacity: 0 },
    visible: { scale: 1, opacity: 1, transition: { duration: 0.8 } },
  };

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Left Section */}
      <div className="hidden flex-1 bg-[#C1DCDC] md:flex items-center justify-center">
        <motion.img
          src={`${import.meta.env.BASE_URL}login.svg`}
          alt="Login Illustration"
          className="w-auto h-3/4 object-contain"
          initial="hidden"
          animate="visible"
          variants={imageVariants}
        />
      </div>

      {/* Right Section */}
      <div className="flex-1 flex items-center justify-center bg-white p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleLogin();
          }}
          className="bg-white p-8 rounded-lg shadow-md w-full max-w-md"
        >
          <div className="mb-6 flex items-center gap-3">
            <img src={`${import.meta.env.BASE_URL}yadra.svg`} alt="" className="h-10 w-10" />
            <div>
              <h2 className="text-2xl font-semibold text-[#333]">Yadra admin</h2>
              <p className="text-sm text-gray-500">Sign in with an administrator account</p>
            </div>
          </div>

          {/* Email Input */}
          <div className="mb-4">
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              type="email"
              id="email"
              autoComplete="username"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrorMessage("");
              }}
              className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm ${
                errorMessage ? "border-red-500" : "border-gray-300"
              } focus:ring-[#C1DCDC] focus:border-[#C1DCDC]`}
              required
            />
          </div>

          {/* Password Input */}
          <div className="mb-4">
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              type="password"
              id="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrorMessage("");
              }}
              className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm ${
                errorMessage ? "border-red-500" : "border-gray-300"
              } focus:ring-[#C1DCDC] focus:border-[#C1DCDC]`}
              required
            />
          </div>

          {/* Error Message */}
          {errorMessage && <p className="text-red-500 text-sm mb-4">{errorMessage}</p>}

          {/* Login Button */}
          <button
            type="submit"
            disabled={busy}
            className="w-full bg-gray-900 text-white py-2 px-4 rounded-md hover:bg-gray-700 transition disabled:opacity-60"
          >
            {busy ? "Signing in…" : "Login"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => handleLogin(DEMO)}
            className="mt-3 w-full bg-[#C1DCDC] text-gray-900 py-2 px-4 rounded-md hover:bg-[#A8C3C3] transition disabled:opacity-60"
          >
            Use the demo admin account
          </button>
          <p className="mt-4 text-center text-xs text-gray-500">
            Demo: {DEMO.email} / {DEMO.password} ·{" "}
            <a href="/" className="text-blue-600 hover:underline">
              Back to the public site
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;
