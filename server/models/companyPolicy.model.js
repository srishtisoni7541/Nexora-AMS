import mongoose from "mongoose";

const companyPolicySchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organisation",
      required: true,
      unique: true,
    },

    timezone: {
      type: String,
      default: "Asia/Kolkata",
    },

    officeTiming: {
      startTime: {
        type: String,
        default: "09:00",
        match: [/^([01]\d|2[0-3]):[0-5]\d$/, "Invalid start time"],
      },

      endTime: {
        type: String,
        default: "18:00",
        match: [/^([01]\d|2[0-3]):[0-5]\d$/, "Invalid start time"],
      },

      workingDays: {
        type: [Number],
        default: [1, 2, 3, 4, 5, 6],
        validate: {
          validator: (days) =>
            Array.isArray(days) &&
            days.every(
              (day) => Number.isInteger(day) && day >= 0 && day <= 6,
            ) &&
            new Set(days).size === days.length,
          message: "Working days must be unique values between 0 and 6",
        },
      },

      requiredWorkingMinutes: {
        type: Number,
        default: 480,
        min: 1,
        max: 1440,
      },
    },

    latePolicy: {
      enabled: {
        type: Boolean,
        default: true,
      },

      gracePeriodMinutes: {
        type: Number,
        default: 15,
        min: 0,
      },
    },

    lunchPolicy: {
      enabled: {
        type: Boolean,
        default: true,
      },

      mode: {
        type: String,
        enum: ["flexible"],
        default: "flexible",
      },

      maxDurationMinutes: {
        type: Number,
        default: 60,
        min: 1,
      },

      allowMultipleBreaks: {
        type: Boolean,
        default: true,
      },

      requireManualStart: {
        type: Boolean,
        default: true,
      },

      requireManualEnd: {
        type: Boolean,
        default: true,
      },
    },

    geofencePolicy: {
      enabled: {
        type: Boolean,
        default: true,
      },

      defaultRadius: {
        type: Number,
        default: 100,
        min: 10,
      },

      maxGpsAccuracy: {
        type: Number,
        default: 150,
        min: 1,
      },

      exitConfirmationCount: {
        type: Number,
        default: 2,
        min: 1,
      },

      exitConfirmationSeconds: {
        type: Number,
        default: 30,
        min: 5,
      },
    },

    autoCheckout: {
      enabled: {
        type: Boolean,
        default: true,
      },

      requireAdminReview: {
        type: Boolean,
        default: true,
      },
    },

    overtimePolicy: {
      enabled: {
        type: Boolean,
        default: false,
      },

      minimumOvertimeMinutes: {
        type: Number,
        default: 30,
      },
    },

    halfDayPolicy: {
      enabled: {
        type: Boolean,
        default: true,
      },

      minimumWorkingMinutes: {
        type: Number,
        default: 240,
      },
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true },
);

const CompanyPolicy = mongoose.model("CompanyPolicy", companyPolicySchema);

export default CompanyPolicy;
