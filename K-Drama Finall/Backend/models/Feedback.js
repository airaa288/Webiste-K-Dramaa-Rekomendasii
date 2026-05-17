import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema({
    userId: {
        type: String,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },
    subject: {
        type: String,
        required: [true, 'Subjek wajib diisi'],
        trim: true
    },
    message: {
        type: String,
        required: [true, 'Pesan wajib diisi']
    },
    isRead: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.model("Feedback", feedbackSchema);