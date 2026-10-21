import mongoose from "mongoose";

const callbackSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    eventType: {
      type: String,
      required: [true, "Event type/service is required"],
      trim: true,
    },
    eventStartDate: {
      type: Date,
      required: [true, "Event start date is required"],
    },
    eventEndDate: {
      type: Date,
      required: [true, "Event end date is required"],
    },
    location: {
      type: String,
      required: [true, "Location/venue is required"],
      trim: true,
    },
    message: {
      type: String,
      trim: true,
    },
    preferredTime: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: ["New", "Contacted", "In Discussion", "Proposal Sent", "Confirmed", "Completed", "Cancelled"],
      default: "New",
    },
    notes: {
      type: String,
      default: "",
      trim: true,
    },
    quotedAmount: {
      type: String,
      default: "",
      trim: true,
    },
    archived: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const Callback = mongoose.model("Callback", callbackSchema);

export default Callback;
