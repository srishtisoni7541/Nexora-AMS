
import { useState } from "react";
import {
  Eye,
  EyeOff,
  ShieldCheck,
  Clock3,
  MapPin,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import {
  getFriendlyError,
  showError,
  showSuccess,
} from "../../utils/toast";
import useAuth from "../../hooks/useAuth";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    organizationKey: "",
    email: "",
    password: "",
  });

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // HANDLE LOGIN
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const credentials = {
        organizationKey: formData.organizationKey.trim().toUpperCase(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      };

      // Login through AuthContext
      const result = await login(credentials);

      showSuccess(`Welcome back, ${result.user.name}!`);

      // Role-based redirect
      const roleRoutes = {
        admin: "/admin/dashboard",
        manager: "/manager/dashboard",
        employee: "/employee/dashboard",
      };

      navigate(roleRoutes[result.user.role] || "/login", {
        replace: true,
      });
    } catch (err) {
      if (err.message === "Access token not received from server") {
        showError("Login response was incomplete. Please try again.");
      } else if (
        err.message === "User details missing in login response"
      ) {
        showError("User details missing. Please try again.");
      } else if (!err.response) {
        showError(getFriendlyError(err));
      }

      // API errors are already handled by Axios interceptor.
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl overflow-hidden rounded-3xl bg-white shadow-xl lg:grid-cols-2">

        {/* Left Branding Section */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-slate-950 p-12 text-white lg:flex">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl" />
          <div className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />

          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600">
                <Clock3 size={23} />
              </div>

              <div>
                <h1 className="text-xl font-bold tracking-wide">
                  CWS-AMS
                </h1>
                <p className="text-xs text-slate-400">
                  Attendance Management System
                </p>
              </div>
            </div>
          </div>

          <div className="relative z-10 max-w-lg">
            <span className="rounded-full border border-blue-400/30 bg-blue-400/10 px-4 py-2 text-xs font-medium text-blue-300">
              SMART WORKFORCE MANAGEMENT
            </span>

            <h2 className="mt-8 text-5xl font-bold leading-tight">
              Manage your
              <span className="block text-blue-400">
                workforce smarter.
              </span>
            </h2>

            <p className="mt-6 max-w-md text-base leading-7 text-slate-400">
              Track attendance, manage office locations and simplify your
              team's daily operations from one centralized platform.
            </p>

            <div className="mt-10 space-y-5">
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-white/10 p-3">
                  <MapPin size={20} className="text-blue-400" />
                </div>

                <div>
                  <p className="font-medium">Smart geofencing</p>
                  <p className="text-sm text-slate-400">
                    Location-based attendance tracking
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-white/10 p-3">
                  <ShieldCheck size={20} className="text-blue-400" />
                </div>

                <div>
                  <p className="font-medium">Secure access</p>
                  <p className="text-sm text-slate-400">
                    Role-based workforce management
                  </p>
                </div>
              </div>
            </div>
          </div>

          <p className="relative z-10 text-xs text-slate-500">
            © 2026 CWS-AMS. All rights reserved.
          </p>
        </section>

        {/* Right Login Section */}
        <section className="flex items-center justify-center px-6 py-12 sm:px-12">
          <div className="w-full max-w-md">

            <div className="mb-10 lg:hidden">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-600 p-3 text-white">
                  <Clock3 size={22} />
                </div>

                <div>
                  <h1 className="text-xl font-bold text-slate-900">
                    CWS-AMS
                  </h1>
                  <p className="text-xs text-slate-500">
                    Attendance Management System
                  </p>
                </div>
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
                Welcome back
              </p>

              <h2 className="mt-3 text-3xl font-bold text-slate-900">
                Sign in to your account
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Enter your credentials to access your workspace.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">

              {/* Organization Key */}
              <div>
                <label
                  htmlFor="organizationKey"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Organization Key
                </label>

                <input
                  id="organizationKey"
                  name="organizationKey"
                  type="text"
                  value={formData.organizationKey}
                  onChange={handleChange}
                  placeholder="Enter organization key"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Email address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@company.com"
                  autoComplete="username"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              {/* Password */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Password
                  </label>
                </div>

                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 pr-12 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign in"}
              </button>
            </form>

            <p className="mt-8 text-center text-xs leading-5 text-slate-400">
              Secure access to your organization's attendance workspace.
            </p>

            <p className="mt-6 text-center text-sm text-slate-500">
              New to CWS-AMS?{" "}
              <Link
                to="/register"
                className="font-semibold text-blue-600 hover:text-blue-700"
              >
                Create your organization
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Login;
