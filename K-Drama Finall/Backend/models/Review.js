import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      // ref: "User"  // nanti kalau model User sudah ada, boleh diaktifkan
    },
    dramaId: {
      type: String, // slug id drama, contoh: "my-demon"
      required: true,
    },
    comment: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

// 1 user hanya boleh 1 review per drama
reviewSchema.index({ userId: 1, dramaId: 1 }, { unique: true });

export default mongoose.model("Review", reviewSchema, "review_collection");
