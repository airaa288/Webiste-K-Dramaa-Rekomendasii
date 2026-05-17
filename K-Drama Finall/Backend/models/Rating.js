import mongoose from "mongoose";

const ratingSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    ref: 'User'
  },
  dramaId: {
    type: Number,
    required: true
  },
  rating: {
    type: Number,
    min: 1,
    max: 10,
    required: true
  },
  review: {
    type: String,
    default: ""
  },
  genreIds: {
    type: [{ type: Number }]
  },
  isEdited: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// biar 1 user cuma bisa rating 1 kali per drama
ratingSchema.index({ userId: 1, dramaId: 1 }, { unique: true });

export default mongoose.model("Rating", ratingSchema);