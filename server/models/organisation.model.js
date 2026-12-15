import mongoose from "mongoose";

const organisationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Organization name is required"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "Organization email is required"],
      lowercase: true,
      trim: true,
    },
    organizationKey: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
    },

    phone: {
      type: String,
      trim: true,
    },

    address: {
      type: String,
      trim: true,
    },

    timezone: {
      type: String,
      default: "Asia/Kolkata",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

organisationSchema.index({ email: 1 }, { unique: true });

const Organisation = mongoose.model("Organisation", organisationSchema);

export default Organisation;
