import mongoose from "mongoose";

const CATEGORIES = [
  "Wedding",
  "Pre Wedding",
  "Birthday",
  "Celebrity",
  "Festival",
  "Digital Marketing",
];

const gallerySchema = new mongoose.Schema(
  {
    image: {
      type: String,
      required: [true, "Image is required"],
    },
    alt: {
      type: String,
      trim: true,
      default: "",
    },
    caption: {
      type: String,
      trim: true,
      default: "",
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: {
        values: CATEGORIES,
        message: "Invalid category. Must be one of: " + CATEGORIES.join(", "),
      },
    },
    order: {
      type: Number,
      default: 0,
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Export categories for validation in routes
gallerySchema.statics.CATEGORIES = CATEGORIES;

const Gallery = mongoose.model("Gallery", gallerySchema);

export default Gallery;
