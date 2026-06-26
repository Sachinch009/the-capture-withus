import mongoose from "mongoose";

const reelSchema = new mongoose.Schema(
  {
    thumbnail: {
      type: String,
      required: [true, "Thumbnail is required"],
    },
    reelUrl: {
      type: String,
      required: [true, "Instagram Reel URL is required"],
      trim: true,
      validate: {
        validator: function (v) {
          // Regular expression to match Instagram Reel URLs
          const regex = /^(https?:\/\/)?(www\.)?instagram\.com\/reel\/[A-Za-z0-9_-]+\/?(\?.*)?$/;
          return regex.test(v);
        },
        message: props => `${props.value} is not a valid Instagram Reel URL! It must follow the format: https://www.instagram.com/reel/xxxxxx/`,
      },
    },
    order: {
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

const Reel = mongoose.model("Reel", reelSchema);

export default Reel;
