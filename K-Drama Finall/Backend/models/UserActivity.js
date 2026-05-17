import mongoose from "mongoose";

const userActivitySchema = new mongoose.Schema({
    userId: { type: String, required: true },
    actionType: { type: String, enum: ['filter', 'search'], required: true },
    selectedGenres: [{ type: Number }],
    selectedRating: { type: Number },
    searchQuery: { type: String, default: null },
    isEmptyResult: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('UserActivity', userActivitySchema, "user_activity_collection");