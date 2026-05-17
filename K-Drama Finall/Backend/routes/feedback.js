import express from "express"
import authMiddleware from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminOnly.js";
import User from "../models/User.js"
import Feedback from "../models/Feedback.js"

const router = express.Router()
const getUserId = (req) => req.user?.id;

/* =========================
   SUBMIT FEEDBACK 
   POST /api/feedback
========================= */
router.post('/feedback', authMiddleware, async (req, res) => {
    try {
        const userId = getUserId(req)
        const { subject, message } = req.body;

        if (!subject || !message) {
            return res.status(400).json({
                success: false,
                message: "Subjek dan Pesan wajib diisi."
            });
        }

        const currentUser = await User.findById(userId).select('name email');
        if (!currentUser) {
            return res.status(404).json({ success: false, message: "User tidak valid." });
        }

        const newFeedback = new Feedback({
            userId: currentUser._id,
            name: currentUser.name,
            email: currentUser.email,
            subject,
            message
        });

        await newFeedback.save();

        res.status(201).json({
            success: true,
            message: "Terima kasih! Feedback Anda berhasil dikirim."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Terjadi kesalahan pada server",
            error: error.message
        });
    }
});

/* =========================
   DELETE FEEDBACK 
   DELETE /api/admin/feedback/:id
========================= */
router.delete('/admin/feedback/:id', adminOnly, async (req, res) => {
    try {
        const feedbackId = req.params.id;

        const deleted = await Feedback.findByIdAndDelete(feedbackId);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Feedback tidak ditemukan"
            });
        }

        res.status(200).json({
            success: true,
            message: "Feedback berhasil dihapus"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Gagal menghapus feedback",
            error: error.message
        });
    }
});

export default router