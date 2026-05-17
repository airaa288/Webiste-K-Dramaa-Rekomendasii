import mongoose from "mongoose";

const favoriteSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      ref: "User",
    },
    dramaId: {
      type: Number, // slug id drama, contoh: "my-demon"
      required: true,
    },
    genreIds: {
      type: [{ type: Number }]
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

// 1 user hanya boleh favorite 1 drama sekali
favoriteSchema.index({ userId: 1, dramaId: 1 }, { unique: true });

export default mongoose.model("Favorite", favoriteSchema, "favorite_collection");
