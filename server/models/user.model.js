import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    passwordHash: {
      type: String,
      required: true,
      select: false,
    },

    employeeCode: {
      type: String,
      trim: true,
      set: (value) => {
        if (typeof value !== "string") return value;
        return value.trim() || undefined;
      },
    },

    role: {
      type: String,
      enum: ["admin", "manager", "employee"],
      default: "employee",
      required: true,
    },

    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organisation",
      required: true,
      index: true,
    },

    department: {
      type: String,
      trim: true,
    },
    assignedOffice: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Office",
      default: null,
    },

    designation: {
      type: String,
      trim: true,
    },

    phone: {
      type: String,
      trim: true,
    },

    profileImage: {
      data: {
        type: Buffer,
        default: null,
      },
      contentType: {
        type: String,
        default: null,
      },
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },

    tokenVersion: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

// Email unique within an organization
userSchema.index({ organization: 1, email: 1 }, { unique: true });

// Employee code unique within an organization
userSchema.index(
  { organization: 1, employeeCode: 1 },
  {
    unique: true,
    partialFilterExpression: {
      employeeCode: { $type: "string" },
    },
  },
);

const User = mongoose.model("User", userSchema);

export default User;
