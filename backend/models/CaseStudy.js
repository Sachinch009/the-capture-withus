import mongoose from "mongoose";

const caseStudySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    client: {
      type: String,
      default: "",
      trim: true,
    },
    timeline: {
      type: String,
      default: "",
      trim: true,
    },
    metrics: {
      type: [String],
      default: [],
    },
    brief: {
      type: String,
      required: [true, "Brief is required"],
      trim: true,
    },
    execution: {
      type: String,
      required: [true, "Execution summary is required"],
      trim: true,
    },
    image: {
      type: String,
      required: [true, "Image URL or path is required"],
    },
    tags: {
      type: [String],
      default: [],
    },
    scopeLabel: {
      type: String,
      default: "The Work",
    },
    contributionLabel: {
      type: String,
      default: "Our Contribution",
    },
    highlightLabel: {
      type: String,
      default: "Key Highlight",
    },
    buttonText: {
      type: String,
      default: "Discuss a Similar Project",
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

const CaseStudy = mongoose.model("CaseStudy", caseStudySchema);

export default CaseStudy;
