
import mongoose from "mongoose";

const holidaySchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organisation",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    date: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      enum: ["public", "company", "optional"],
      default: "company",
    },

    description: {
      type: String,
      trim: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

holidaySchema.index(
  { organization: 1, date: 1 },
  { unique: true }
);

const Holiday = mongoose.model("Holiday", holidaySchema);

export default Holiday;
