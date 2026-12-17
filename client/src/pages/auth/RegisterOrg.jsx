
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  Clock3,
  ShieldCheck,
} from "lucide-react";

import useAuth from "../../hooks/useAuth";
import {
  getFriendlyError,
  showError,
  showSuccess,
} from "../../utils/toast";

function RegisterOrganization() {
  const { register } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [organizationKey, setOrganizationKey] = useState("");
  const [copied, setCopied] = useState(false);

  const [formData, setFormData] = useState({
    organizationName: "",
    organizationEmail: "",
    adminName: "",
    adminEmail: "",
    password: "",
    confirmPassword: "",
  });

  // COPY ORGANIZATION KEY
  const handleCopyKey = async () => {
    try {
      await navigator.clipboard.writeText(organizationKey);

      setCopied(true);
      showSuccess("Organization key copied successfully!");

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      showError("Unable to copy. Please copy the key manually.");
    }
  };

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // REGISTER ORGANIZATION
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setOrganizationKey("");

    if (formData.password !== formData.confirmPassword) {
      showError("Your passwords do not match. Please check again.");
      return;
    }

    if (formData.password.length < 8) {
      showError("Password must contain at least 8 characters.");
      return;
    }

    const payload = {
      organizationName: formData.organizationName.trim(),
      organizationEmail: formData.organizationEmail.trim(),
      adminName: formData.adminName.trim(),
      adminEmail: formData.adminEmail.trim(),
      adminPassword: formData.password,
    };

    try {
      setLoading(true);

      // Registration through AuthContext
      const result = await register(payload);

      const data = result?.data?.data ?? result?.data ?? result;

      const generatedKey = data?.organization?.organizationKey;

      if (!generatedKey) {
        throw new Error("Organization key was not returned.");
      }

      setOrganizationKey(generatedKey);

      showSuccess("Your organization has been created successfully!");
    } catch (err) {
      const message = getFriendlyError(err);

      setError(message);

      // Axios interceptor already displays API errors.
      if (!err.response) {
        showError(message);
      } else if (err.message === "Organization key was not returned.") {
        showError(
          "Registration response was incomplete. Please contact support."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10";

  const labelClass = "mb-2 block text-sm font-medium text-slate-700";

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-2">
      {/* Left Section */}
      <div className="relative hidden overflow-hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="rounded-xl bg-blue-600 p-3">
            <Building2 size={26} />
          </div>

          <div>
            <h1 className="text-xl font-bold">CWS-AMS</h1>
            <p className="text-xs text-slate-400">
              Workforce Management
            </p>
          </div>
        </div>

        <div className="relative z-10 max-w-lg">
          <span className="rounded-full border border-blue-400/30 bg-blue-500/10 px-4 py-2 text-xs font-medium text-blue-300">
            GET STARTED WITH CWS-AMS
          </span>

          <h2 className="mt-7 text-4xl font-bold leading-tight">
            Manage your workforce.
            <span className="block text-blue-400">
              Simplify attendance.
            </span>
          </h2>

          <p className="mt-5 leading-7 text-slate-400">
            Create your organization account and bring your entire workforce
            onto one smart attendance management platform.
          </p>

          <div className="mt-10 space-y-5">
            {[
              "Real-time location-based attendance",
              "Smart employee and team management",
              "Detailed reports and attendance analytics",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <CheckCircle2 className="text-blue-400" size={20} />
                <span className="text-sm text-slate-300">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-500">
          © 2026 CWS Technologies. All rights reserved.
        </p>
      </div>

      {/* Right Section */}
      <div className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-xl">
          <div className="mb-8 lg:hidden">
            <h1 className="text-2xl font-bold text-slate-900">
              CWS-AMS
            </h1>
            <p className="text-sm text-slate-500">
              Workforce Management
            </p>
          </div>

          <div className="mb-8">
            <p className="mb-2 text-sm font-semibold text-blue-600">
              CREATE YOUR ACCOUNT
            </p>

            <h2 className="text-3xl font-bold text-slate-900">
              Register your organization
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Get started by providing your organization and admin details.
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Success Message */}
          {organizationKey && (
            <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-5">
              <h3 className="font-semibold text-green-800">
                Organization Created Successfully!
              </h3>

              <p className="mt-2 text-sm text-green-700">
                Your Organization Key:
              </p>

              <div className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-white p-3">
                <strong className="break-all text-slate-800">
                  {organizationKey}
                </strong>

                <button
                  type="button"
                  onClick={handleCopyKey}
                  className={`flex shrink-0 items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                    copied
                      ? "bg-green-50 text-green-700"
                      : "bg-blue-50 text-blue-600 hover:bg-blue-100"
                  }`}
                >
                  {copied ? (
                    <>
                      <CheckCircle2 size={16} />
                      Copied
                    </>
                  ) : (
                    "Copy"
                  )}
                </button>
              </div>

              <Link
                to="/login"
                className="mt-4 inline-block text-sm font-semibold text-blue-600"
              >
                Continue to Login →
              </Link>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-7">
            {/* Organization Details */}
            <section>
              <div className="mb-5 flex items-center gap-2 border-b border-slate-200 pb-3">
                <Building2 size={19} className="text-blue-600" />

                <h3 className="font-semibold text-slate-800">
                  Organization Details
                </h3>
              </div>

              <div className="space-y-4">
                <div>
                  <label className={labelClass}>
                    Organization Name
                  </label>

                  <input
                    type="text"
                    name="organizationName"
                    value={formData.organizationName}
                    onChange={handleChange}
                    placeholder="Enter organization name"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Organization Email
                  </label>

                  <div className="relative">
                    <Mail
                      className="absolute left-4 top-3.5 text-slate-400"
                      size={18}
                    />

                    <input
                      type="email"
                      name="organizationEmail"
                      value={formData.organizationEmail}
                      onChange={handleChange}
                      placeholder="contact@company.com"
                      className={`${inputClass} pl-11`}
                      required
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Admin Details */}
            <section>
              <div className="mb-5 flex items-center gap-2 border-b border-slate-200 pb-3">
                <UserRound size={19} className="text-blue-600" />

                <h3 className="font-semibold text-slate-800">
                  Administrator Details
                </h3>
              </div>

              <div className="space-y-4">
                <div>
                  <label className={labelClass}>
                    Admin Full Name
                  </label>

                  <input
                    type="text"
                    name="adminName"
                    value={formData.adminName}
                    onChange={handleChange}
                    placeholder="Enter admin name"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Admin Email Address
                  </label>

                  <div className="relative">
                    <Mail
                      className="absolute left-4 top-3.5 text-slate-400"
                      size={18}
                    />

                    <input
                      type="email"
                      name="adminEmail"
                      value={formData.adminEmail}
                      onChange={handleChange}
                      placeholder="admin@company.com"
                      className={`${inputClass} pl-11`}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Password</label>

                  <div className="relative">
                    <LockKeyhole
                      className="absolute left-4 top-3.5 text-slate-400"
                      size={18}
                    />

                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Create password"
                      className={`${inputClass} pl-11 pr-11`}
                      minLength={8}
                      required
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-4 top-3.5 text-slate-400"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>
                    Confirm Password
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      className="absolute left-4 top-3.5 text-slate-400"
                      size={18}
                    />

                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirm password"
                      className={`${inputClass} pl-11 pr-11`}
                      minLength={8}
                      required
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword((prev) => !prev)
                      }
                      className="absolute right-4 top-3.5 text-slate-400"
                      aria-label="Toggle confirm password visibility"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </section>

            <button
              type="submit"
              disabled={loading || Boolean(organizationKey)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating Organization..." : "Create Organization"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-blue-600 hover:text-blue-700"
            >
              Sign in
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-5 text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <ShieldCheck size={15} />
              Secure Registration
            </span>

            <span className="flex items-center gap-1">
              <Clock3 size={15} />
              Quick Setup
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterOrganization;
