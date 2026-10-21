import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    subtitle: {
      type: String,
      default: "Event Photography & Reel Production",
      trim: true,
    },
    client: {
      type: String,
      default: "",
      trim: true,
    },
    category: {
      type: String,
      default: "Cultural Festival",
      trim: true,
    },
    location: {
      type: String,
      default: "Mathura, Uttar Pradesh",
      trim: true,
    },
    badge: {
      type: String,
      default: "Cultural Festival",
      trim: true,
    },
    year: {
      type: String,
      default: "2026",
      trim: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    summary: {
      type: String,
      required: [true, "Summary is required"],
      trim: true,
    },
    buttonText: {
      type: String,
      default: "Enquire About This Service",
      trim: true,
    },
    image: {
      type: String,
      required: [true, "Image URL or path is required"],
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Project = mongoose.model("Project", projectSchema);

export default Project;
