import { useEffect, useState } from "react";
import {
  getCompanyPolicy,
  createCompanyPolicy,
  updateCompanyPolicy,
} from "../../services/companyPolicy.service";

const initialPolicy = {
  timezone: "Asia/Kolkata",

  officeTiming: {
    startTime: "09:00",
    endTime: "18:00",
    workingDays: [1, 2, 3, 4, 5, 6],
    requiredWorkingMinutes: 480,
  },

  latePolicy: {
    enabled: true,
    gracePeriodMinutes: 15,
  },

  lunchPolicy: {
    enabled: true,
    mode: "flexible",
    maxDurationMinutes: 60,
    allowMultipleBreaks: true,
    requireManualStart: true,
    requireManualEnd: true,
  },

  geofencePolicy: {
    enabled: true,
    defaultRadius: 100,
    maxGpsAccuracy: 50,
    exitConfirmationCount: 2,
    exitConfirmationSeconds: 30,
  },

  autoCheckout: {
    enabled: true,
    requireAdminReview: true,
  },

  overtimePolicy: {
    enabled: false,
    minimumOvertimeMinutes: 30,
  },

  halfDayPolicy: {
    enabled: true,
    minimumWorkingMinutes: 240,
  },
};

const weekdays = [
  { label: "Sunday", value: 0 },
  { label: "Monday", value: 1 },
  { label: "Tuesday", value: 2 },
  { label: "Wednesday", value: 3 },
  { label: "Thursday", value: 4 },
  { label: "Friday", value: 5 },
  { label: "Saturday", value: 6 },
];

const CompanyPolicy = () => {
  const [policy, setPolicy] = useState(initialPolicy);
  const [isConfigured, setIsConfigured] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadPolicy();
  }, []);

  const loadPolicy = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getCompanyPolicy();
      const savedPolicy = result?.policy ?? result;

      setPolicy((prev) => ({
        ...prev,
        ...savedPolicy,

        officeTiming: {
          ...prev.officeTiming,
          ...savedPolicy.officeTiming,
        },

        latePolicy: {
          ...prev.latePolicy,
          ...savedPolicy.latePolicy,
        },

        lunchPolicy: {
          ...prev.lunchPolicy,
          ...savedPolicy.lunchPolicy,
        },

        geofencePolicy: {
          ...prev.geofencePolicy,
          ...savedPolicy.geofencePolicy,
        },

        autoCheckout: {
          ...prev.autoCheckout,
          ...savedPolicy.autoCheckout,
        },

        overtimePolicy: {
          ...prev.overtimePolicy,
          ...savedPolicy.overtimePolicy,
        },

        halfDayPolicy: {
          ...prev.halfDayPolicy,
          ...savedPolicy.halfDayPolicy,
        },
      }));

      setIsConfigured(true);
    } catch (err) {
      if (err.response?.status === 404) {
        setIsConfigured(false);
        setPolicy(initialPolicy);
      } else {
        setError(
          err.response?.data?.message ||
            "Unable to load company policy."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const updateField = (section, field, value) => {
    setPolicy((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const updateRootField = (field, value) => {
    setPolicy((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const toggleWorkingDay = (day) => {
    setPolicy((prev) => {
      const currentDays = prev.officeTiming.workingDays;

      const updatedDays = currentDays.includes(day)
        ? currentDays.filter((item) => item !== day)
        : [...currentDays, day].sort();

      return {
        ...prev,
        officeTiming: {
          ...prev.officeTiming,
          workingDays: updatedDays,
        },
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (policy.officeTiming.workingDays.length === 0) {
      setError("Please select at least one working day.");
      return;
    }

    if (
      policy.officeTiming.startTime >=
      policy.officeTiming.endTime
    ) {
      setError("Office end time must be after start time.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      if (isConfigured) {
        await updateCompanyPolicy(policy);
      } else {
        await createCompanyPolicy(policy);
        setIsConfigured(true);
      }

      alert(
        isConfigured
          ? "Company policy updated successfully!"
          : "Company policy created successfully!"
      );

      await loadPolicy();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to save company policy."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mobile-page flex min-h-[60vh] items-center justify-center bg-gray-950 px-4 text-center text-white">
        Loading company policy...
      </div>
    );
  }

  const inputClass =
    "w-full min-w-0 rounded-lg border border-gray-700 bg-gray-900 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500";

  const sectionClass =
    "mobile-card space-y-5 rounded-xl border border-gray-800 bg-gray-900 p-5";

  const headingClass = "text-lg font-semibold text-white";

  const labelClass = "mb-2 block text-sm text-gray-400";

  const Toggle = ({ label, checked, onChange }) => (
    <label className="flex min-w-0 cursor-pointer items-center justify-between gap-4 rounded-lg py-1">
      <span className="min-w-0 break-words text-sm text-gray-300">
        {label}
      </span>

      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-5 w-5 shrink-0 accent-blue-500"
      />
    </label>
  );

  return (
    <div className="mobile-page min-w-0 bg-gray-950 text-white">
      <div className="mobile-container mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="mobile-flex">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold">
              Company Policy
            </h1>

            <p className="mt-1 text-sm text-gray-400">
              Configure your organization's attendance rules.
            </p>
          </div>

          <span
            className={`inline-flex w-fit shrink-0 rounded-full px-4 py-2 text-xs font-medium sm:text-sm ${
              isConfigured
                ? "bg-green-500/10 text-green-400"
                : "bg-yellow-500/10 text-yellow-400"
            }`}
          >
            {isConfigured
              ? "Policy Configured"
              : "Setup Required"}
          </span>
        </div>

        {/* Error */}
        {error && (
          <div className="break-words rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* General Settings */}
          <section className={sectionClass}>
            <h2 className={headingClass}>General Settings</h2>

            <div>
              <label className={labelClass}>
                Company Timezone
              </label>

              <select
                className={inputClass}
                value={policy.timezone}
                onChange={(e) =>
                  updateRootField("timezone", e.target.value)
                }
              >
                <option value="Asia/Kolkata">
                  India Standard Time (Asia/Kolkata)
                </option>
                <option value="Asia/Dubai">
                  Dubai (Asia/Dubai)
                </option>
                <option value="Asia/Singapore">
                  Singapore (Asia/Singapore)
                </option>
                <option value="Europe/London">
                  London (Europe/London)
                </option>
                <option value="America/New_York">
                  New York (America/New_York)
                </option>
              </select>
            </div>
          </section>

          {/* Office Timing */}
          <section className={sectionClass}>
            <h2 className={headingClass}>Office Timing</h2>

            <div className="mobile-form-grid">
              <div className="min-w-0">
                <label className={labelClass}>
                  Office Start Time
                </label>

                <input
                  type="time"
                  className={inputClass}
                  value={policy.officeTiming.startTime}
                  onChange={(e) =>
                    updateField(
                      "officeTiming",
                      "startTime",
                      e.target.value
                    )
                  }
                />
              </div>

              <div className="min-w-0">
                <label className={labelClass}>
                  Office End Time
                </label>

                <input
                  type="time"
                  className={inputClass}
                  value={policy.officeTiming.endTime}
                  onChange={(e) =>
                    updateField(
                      "officeTiming",
                      "endTime",
                      e.target.value
                    )
                  }
                />
              </div>

              <div className="min-w-0">
                <label className={labelClass}>
                  Required Working Hours (Minutes)
                </label>

                <input
                  type="number"
                  min="1"
                  max="1440"
                  className={inputClass}
                  value={policy.officeTiming.requiredWorkingMinutes}
                  onChange={(e) =>
                    updateField(
                      "officeTiming",
                      "requiredWorkingMinutes",
                      Number(e.target.value)
                    )
                  }
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>
                Working Days
              </label>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {weekdays.map((day) => (
                  <label
                    key={day.value}
                    className="flex min-w-0 items-center gap-2 rounded-lg bg-gray-800 p-3 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={policy.officeTiming.workingDays.includes(
                        day.value
                      )}
                      onChange={() => toggleWorkingDay(day.value)}
                      className="shrink-0 accent-blue-500"
                    />

                    <span>{day.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </section>

          {/* Late Policy */}
          <section className={sectionClass}>
            <h2 className={headingClass}>
              Late Arrival Policy
            </h2>

            <Toggle
              label="Enable Late Arrival Policy"
              checked={policy.latePolicy.enabled}
              onChange={(value) =>
                updateField("latePolicy", "enabled", value)
              }
            />

            {policy.latePolicy.enabled && (
              <div className="max-w-full sm:max-w-sm">
                <label className={labelClass}>
                  Grace Period (Minutes)
                </label>

                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  value={policy.latePolicy.gracePeriodMinutes}
                  onChange={(e) =>
                    updateField(
                      "latePolicy",
                      "gracePeriodMinutes",
                      Number(e.target.value)
                    )
                  }
                />
              </div>
            )}
          </section>

          {/* Lunch Policy */}
          <section className={sectionClass}>
            <h2 className={headingClass}>
              Lunch & Break Policy
            </h2>

            <Toggle
              label="Enable Lunch / Break"
              checked={policy.lunchPolicy.enabled}
              onChange={(value) =>
                updateField("lunchPolicy", "enabled", value)
              }
            />

            {policy.lunchPolicy.enabled && (
              <>
                <div className="mobile-form-grid">
                  <div className="min-w-0">
                    <label className={labelClass}>
                      Lunch Mode
                    </label>

                    <select
                      className={inputClass}
                      value={policy.lunchPolicy.mode}
                      onChange={(e) =>
                        updateField(
                          "lunchPolicy",
                          "mode",
                          e.target.value
                        )
                      }
                    >
                      <option value="flexible">Flexible</option>
                    </select>
                  </div>

                  <div className="min-w-0">
                    <label className={labelClass}>
                      Maximum Lunch Duration (Minutes)
                    </label>

                    <input
                      type="number"
                      min="1"
                      className={inputClass}
                      value={policy.lunchPolicy.maxDurationMinutes}
                      onChange={(e) =>
                        updateField(
                          "lunchPolicy",
                          "maxDurationMinutes",
                          Number(e.target.value)
                        )
                      }
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <Toggle
                    label="Allow Multiple Breaks"
                    checked={policy.lunchPolicy.allowMultipleBreaks}
                    onChange={(value) =>
                      updateField(
                        "lunchPolicy",
                        "allowMultipleBreaks",
                        value
                      )
                    }
                  />

                  <Toggle
                    label="Require Manual Lunch Start"
                    checked={policy.lunchPolicy.requireManualStart}
                    onChange={(value) =>
                      updateField(
                        "lunchPolicy",
                        "requireManualStart",
                        value
                      )
                    }
                  />

                  <Toggle
                    label="Require Manual Lunch End"
                    checked={policy.lunchPolicy.requireManualEnd}
                    onChange={(value) =>
                      updateField(
                        "lunchPolicy",
                        "requireManualEnd",
                        value
                      )
                    }
                  />
                </div>
              </>
            )}
          </section>

          {/* Geofence */}
          <section className={sectionClass}>
            <h2 className={headingClass}>Geofence Policy</h2>

            <Toggle
              label="Enable Office Geofencing"
              checked={policy.geofencePolicy.enabled}
              onChange={(value) =>
                updateField("geofencePolicy", "enabled", value)
              }
            />

            {policy.geofencePolicy.enabled && (
              <div className="mobile-form-grid">
                <div className="min-w-0">
                  <label className={labelClass}>
                    Office Radius (Meters)
                  </label>

                  <input
                    type="number"
                    min="10"
                    className={inputClass}
                    value={policy.geofencePolicy.defaultRadius}
                    onChange={(e) =>
                      updateField(
                        "geofencePolicy",
                        "defaultRadius",
                        Number(e.target.value)
                      )
                    }
                  />
                </div>

                <div className="min-w-0">
                  <label className={labelClass}>
                    Maximum GPS Accuracy (Meters)
                  </label>

                  <input
                    type="number"
                    min="1"
                    className={inputClass}
                    value={policy.geofencePolicy.maxGpsAccuracy}
                    onChange={(e) =>
                      updateField(
                        "geofencePolicy",
                        "maxGpsAccuracy",
                        Number(e.target.value)
                      )
                    }
                  />
                </div>

                <div className="min-w-0">
                  <label className={labelClass}>
                    Exit Confirmation Count
                  </label>

                  <input
                    type="number"
                    min="1"
                    className={inputClass}
                    value={policy.geofencePolicy.exitConfirmationCount}
                    onChange={(e) =>
                      updateField(
                        "geofencePolicy",
                        "exitConfirmationCount",
                        Number(e.target.value)
                      )
                    }
                  />
                </div>

                <div className="min-w-0">
                  <label className={labelClass}>
                    Exit Confirmation Interval (Seconds)
                  </label>

                  <input
                    type="number"
                    min="5"
                    className={inputClass}
                    value={policy.geofencePolicy.exitConfirmationSeconds}
                    onChange={(e) =>
                      updateField(
                        "geofencePolicy",
                        "exitConfirmationSeconds",
                        Number(e.target.value)
                      )
                    }
                  />
                </div>
              </div>
            )}
          </section>

          {/* Auto Checkout */}
          <section className={sectionClass}>
            <h2 className={headingClass}>
              Automatic Checkout
            </h2>

            <Toggle
              label="Enable Automatic Checkout"
              checked={policy.autoCheckout.enabled}
              onChange={(value) =>
                updateField("autoCheckout", "enabled", value)
              }
            />

            {policy.autoCheckout.enabled && (
              <Toggle
                label="Require Admin Review"
                checked={policy.autoCheckout.requireAdminReview}
                onChange={(value) =>
                  updateField(
                    "autoCheckout",
                    "requireAdminReview",
                    value
                  )
                }
              />
            )}
          </section>

          {/* Overtime */}
          <section className={sectionClass}>
            <h2 className={headingClass}>Overtime Policy</h2>

            <Toggle
              label="Enable Overtime"
              checked={policy.overtimePolicy.enabled}
              onChange={(value) =>
                updateField("overtimePolicy", "enabled", value)
              }
            />

            {policy.overtimePolicy.enabled && (
              <div className="max-w-full sm:max-w-sm">
                <label className={labelClass}>
                  Minimum Overtime (Minutes)
                </label>

                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  value={policy.overtimePolicy.minimumOvertimeMinutes}
                  onChange={(e) =>
                    updateField(
                      "overtimePolicy",
                      "minimumOvertimeMinutes",
                      Number(e.target.value)
                    )
                  }
                />
              </div>
            )}
          </section>

          {/* Half Day */}
          <section className={sectionClass}>
            <h2 className={headingClass}>Half Day Policy</h2>

            <Toggle
              label="Enable Half Day"
              checked={policy.halfDayPolicy.enabled}
              onChange={(value) =>
                updateField("halfDayPolicy", "enabled", value)
              }
            />

            {policy.halfDayPolicy.enabled && (
              <div className="max-w-full sm:max-w-sm">
                <label className={labelClass}>
                  Minimum Working Minutes
                </label>

                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  value={policy.halfDayPolicy.minimumWorkingMinutes}
                  onChange={(e) =>
                    updateField(
                      "halfDayPolicy",
                      "minimumWorkingMinutes",
                      Number(e.target.value)
                    )
                  }
                />
              </div>
            )}
          </section>

          {/* Save */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="mobile-full-width rounded-lg bg-blue-600 px-8 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : isConfigured
                  ? "Update Company Policy"
                  : "Save Company Policy"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CompanyPolicy;