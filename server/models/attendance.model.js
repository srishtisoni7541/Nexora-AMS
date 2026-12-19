import mongoose from "mongoose";


const locationSchema = new mongoose.Schema(
  {
    latitude: {
      type: Number,
      required: true,
      min: -90,
      max: 90,
    },
    longitude: {
      type: Number,
      required: true,
      min: -180,
      max: 180,
    },
    accuracy: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false },
);

const breakSchema = new mongoose.Schema({
  startedAt: {
    type: Date,
    required: true,
  },
  endedAt: {
    type: Date,
    default: null,
  },
  startLocation: {
    type: locationSchema,
    default: null,
  },
  endLocation: {
    type: locationSchema,
    default: null,
  },
  durationSeconds: {
    type: Number,
    default: 0,
    min: 0,
  },
});

const sessionSchema = new mongoose.Schema({
  workMode: {
    type: String,
    enum: ["office", "wfh"],
    required: true,
    default: "office",
  },

  office: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Office",
    required: function () {
      return this.workMode === "office";
    },
    default: null,
  },

  checkInAt: {
    type: Date,
    required: true,
  },

  checkOutAt: {
    type: Date,
    default: null,
  },

  checkInLocation: {
    type: locationSchema,
    default: null,
  },

  checkOutLocation: {
    type: locationSchema,
    default: null,
  },

  checkoutSource: {
    type: String,
    enum: ["manual", "geofence", "auto", "admin"],
    default: null,
  },

  autoCheckoutReview: {
    status: {
      type: String,
      enum: ["not_required", "pending", "approved", "rejected"],
      default: "not_required",
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },

  breaks: {
    type: [breakSchema],
    default: [],
  },
});

const attendanceSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organisation",
      required: true,
    },

    date: {
      type: String,
      required: true,
    },

    sessions: {
      type: [sessionSchema],
      default: [],
    },

    status: {
      type: String,
      enum: ["present", "on_lunch", "checked_out"],
      default: "checked_out",
    },

    outsideReadings: {
      type: Number,
      default: 0,
      min: 0,
    },

    outsideSince: {
      type: Date,
      default: null,
    },

    lastLocation: {
      type: locationSchema,
      default: null,
    },

    lastLocationAt: {
      type: Date,
      default: null,
    },

    totalWorkingSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalBreakSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },

    policySnapshot: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    exceptions: {
      type: [
        {
          type: {
            type: String,
            enum: [
              "lunch_overdue",
              "missed_checkout",
              "location_unavailable",
              "policy_violation",
            ],
          },

          message: String,

          createdAt: {
            type: Date,
            default: Date.now,
          },

          resolved: {
            type: Boolean,
            default: false,
          },
        },
      ],
      default: [],
    },

    correctionHistory: {
      type: [
        {
          sessionId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
          },

          previousCheckInAt: Date,
          updatedCheckInAt: Date,

          previousCheckOutAt: Date,
          updatedCheckOutAt: Date,

          reason: {
            type: String,
            required: true,
          },

          correctedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
          },

          correctedAt: {
            type: Date,
            default: Date.now,
          },
        },
      ],
      default: [],
    },
  },
  { timestamps: true },
);

attendanceSchema.index(
  {
    organization: 1,
    employee: 1,
    date: 1,
  },
  { unique: true },
);

attendanceSchema.index({
  organization: 1,
  date: 1,
});

const Attendance = mongoose.model("Attendance", attendanceSchema);

export default Attendance;
