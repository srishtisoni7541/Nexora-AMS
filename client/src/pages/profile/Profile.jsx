
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getMyProfileService,
  updateMyProfileService,
} from "../../services/auth.service";

const getProfileImageSrc = (profileImage) => {
  if (!profileImage) return "";

  if (typeof profileImage === "string") {
    return profileImage;
  }

  const rawData = profileImage.data;

  const bytes = Array.isArray(rawData)
    ? rawData
    : Array.isArray(rawData?.data)
      ? rawData.data
      : null;

  if (bytes?.length) {
    const uint8Array = new Uint8Array(bytes);
    let binary = "";
    const chunkSize = 8192;

    for (let i = 0; i < uint8Array.length; i += chunkSize) {
      binary += String.fromCharCode(
        ...uint8Array.subarray(i, i + chunkSize)
      );
    }

    return `data:${profileImage.contentType || "image/webp"};base64,${btoa(binary)}`;
  }

  if (typeof rawData === "string" && rawData.length) {
    return `data:${profileImage.contentType || "image/webp"};base64,${rawData}`;
  }

  return "";
};

const Profile = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [profile, setProfile] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    designation: "",
  });

  const [selectedImage, setSelectedImage] = useState(null);
  const [previewImage, setPreviewImage] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);

        const user = await getMyProfileService();

        setProfile(user);

        setFormData({
          name: user.name || "",
          phone: user.phone || "",
          designation: user.designation || "",
        });

        const imageSrc = getProfileImageSrc(user.profileImage);

        setPreviewImage(imageSrc);

        // Synchronize localStorage
        const storedUser = JSON.parse(
          localStorage.getItem("user") || "{}"
        );

        localStorage.setItem(
          "user",
          JSON.stringify({
            ...storedUser,
            ...user,
            profileImage: imageSrc || null,
          })
        );

        window.dispatchEvent(new Event("user-profile-updated"));
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load profile"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Clean up temporary image preview
  useEffect(() => {
    return () => {
      if (previewImage?.startsWith("blob:")) {
        URL.revokeObjectURL(previewImage);
      }
    };
  }, [previewImage]);

  // Input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Select profile image
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed");
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Image size should be less than 2MB");
      e.target.value = "";
      return;
    }

    setError("");
    setSuccess("");

    setSelectedImage(file);
    setPreviewImage(URL.createObjectURL(file));
  };

  // Cancel selected image
  const handleRemoveImage = () => {
    setSelectedImage(null);
    setPreviewImage(getProfileImageSrc(profile?.profileImage));

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Update profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.name.trim()) {
      setError("Name is required");
      return;
    }

    try {
      setSaving(true);

      const data = new FormData();

      data.append("name", formData.name.trim());
      data.append("phone", formData.phone.trim());
      data.append("designation", formData.designation.trim());

      if (selectedImage) {
        data.append("profileImage", selectedImage);
      }

      const updatedProfile = await updateMyProfileService(data);

      console.log("Updated Profile:", updatedProfile);

      const imageSrc = getProfileImageSrc(
        updatedProfile.profileImage
      );

      console.log("Final Profile Image:", imageSrc);

      const updatedUser = {
        ...profile,
        ...updatedProfile,
        profileImage: imageSrc || null,
      };

      setProfile(updatedUser);

      setFormData({
        name: updatedUser.name || "",
        phone: updatedUser.phone || "",
        designation: updatedUser.designation || "",
      });

      setPreviewImage(imageSrc);
      setSelectedImage(null);

      // Update localStorage
      const storedUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...storedUser,
          ...updatedUser,
        })
      );

      // Notify Sidebar
      window.dispatchEvent(
        new Event("user-profile-updated")
      );

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setSuccess("Profile updated successfully!");
    } catch (err) {
      console.error("Profile Update Error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Profile update failed"
      );
    } finally {
      setSaving(false);
    }
  };

  // Loading
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-3 text-slate-600 font-medium">
            Loading profile...
          </p>
        </div>
      </div>
    );
  }

  if (!profile && error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 p-5">
        <div className="bg-white p-8 rounded-2xl shadow-sm text-center max-w-md w-full">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-5 py-2 bg-blue-600 text-white rounded-lg"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const role = profile?.role || "employee";

  const dashboardPath =
    role === "admin"
      ? "/admin/dashboard"
      : role === "manager"
        ? "/manager/dashboard"
        : "/employee/dashboard";

  return (
    <div className="min-h-full bg-slate-100 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
              My Profile
            </h1>
            <p className="text-slate-500 mt-1">
              Manage your personal information
            </p>
          </div>

          <button
            onClick={() => navigate(dashboardPath)}
            className="px-5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 transition"
          >
            ← Back to Dashboard
          </button>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 p-4 rounded-xl bg-green-50 border border-green-200 text-green-700">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Profile Image Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-800 mb-6">
                Profile Picture
              </h2>

              <div className="flex flex-col items-center">
                <div className="w-32 h-32 rounded-full overflow-hidden bg-slate-100 border-4 border-slate-200 flex items-center justify-center">
                  {previewImage ? (
                    <img
                      src={previewImage}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-4xl font-bold text-slate-400">
                      {formData.name?.charAt(0)?.toUpperCase() || "U"}
                    </span>
                  )}
                </div>

                <h3 className="mt-4 text-lg font-bold text-slate-800">
                  {profile?.name}
                </h3>

                <p className="text-sm text-slate-500 capitalize">
                  {profile?.role}
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-6 w-full py-2.5 rounded-xl bg-blue-50 text-blue-700 font-semibold hover:bg-blue-100 transition"
                >
                  Change Photo
                </button>

                {selectedImage && (
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="mt-3 text-sm text-red-600 hover:text-red-700 font-medium"
                  >
                    Cancel Selected Photo
                  </button>
                )}

                <p className="text-xs text-slate-400 mt-4 text-center">
                  JPG, PNG or WEBP. Maximum 2MB.
                  <br />
                  Image will be compressed before database storage.
                </p>
              </div>
            </div>

            {/* Profile Details */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-800 mb-6">
                Personal Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                {/* Name */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={profile?.email || ""}
                    disabled
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Designation */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Designation
                  </label>
                  <input
                    type="text"
                    name="designation"
                    value={formData.designation}
                    onChange={handleChange}
                    placeholder="Enter designation"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Employee Code */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Employee Code
                  </label>
                  <input
                    type="text"
                    value={profile?.employeeCode || "N/A"}
                    disabled
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed"
                  />
                </div>

                {/* Department */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Department
                  </label>
                  <input
                    type="text"
                    value={
                      typeof profile?.department === "object"
                        ? profile.department?.name || "N/A"
                        : profile?.department || "N/A"
                    }
                    disabled
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed"
                  />
                </div>

                {/* Organization */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Organization
                  </label>
                  <input
                    type="text"
                    value={
                      profile?.organization?.name ||
                      profile?.organization ||
                      "N/A"
                    }
                    disabled
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Save Button */}
              <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-8 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
