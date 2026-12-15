
import mongoose from "mongoose";

const locationSchema = new mongoose.Schema(
  {
    latitude: {
      type: Number,
      required: true,
    },

    longitude: {
      type: Number,
      required: true,
    },

    accuracy: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);

const breakSchema = new mongoose.Schema(
  {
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
      required: true,
    },

    endLocation: {
      type: locationSchema,
      default: null,
    },

    durationSeconds: {
      type: Number,
      default: 0,
    },
  }
);

const sessionSchema = new mongoose.Schema(
  {
    office: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Office",
      required: true,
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
      required: true,
    },

    checkOutLocation: {
      type: locationSchema,
      default: null,
    },

    breaks: {
      type: [breakSchema],
      default: [],
    },
  }
);

const attendanceSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organisation",
      required: true,
      index: true,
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
    },

    outsideSince: {
      type: Date,
      default: null,
    },

    lastLocationAt: {
      type: Date,
      default: null,
    },

    totalWorkingSeconds: {
      type: Number,
      default: 0,
    },

    totalBreakSeconds: {
      type: Number,
      default: 0,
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
  },
  { timestamps: true }
);

attendanceSchema.index(
  { employee: 1, date: 1 },
  { unique: true }
);

attendanceSchema.index({ organization: 1, date: 1 });

const Attendance = mongoose.model("Attendance", attendanceSchema);

export default Attendance;
