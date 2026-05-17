import express from "express"
import authMiddleware from "../middleware/authMiddleware.js";
import UserActivity from "../models/UserActivity.js";

const router = express.Router()
const getUserId = (req) => req.user?.id;

/* =========================
   POST FILTER OR SEARCH ACTIVITY 
   POST /api/activity
========================= */
router.post('/activity', authMiddleware, async (req, res) => {
    try {
        const userId = getUserId(req)
        const { actionType, selectedGenres, selectedRating, searchQuery, isEmptyResult } = req.body;

        await UserActivity.create({
            userId,
            actionType: actionType,
            selectedGenres: selectedGenres || [],
            selectedRating: selectedRating || null,
            searchQuery: searchQuery || null,
            isEmptyResult
        });

        res.status(200).json({ success: true, message: "Activity added." });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* =========================
   GET RECENT SEARCHES 
   GET /api/recent-searches
========================= */
router.get('/recent-searches', authMiddleware, async (req, res) => {
    try {
        const userId = getUserId(req)

        // Bug 15: deduplikasi berdasarkan searchQuery, ambil yang terbaru
        const activitySearchData = await UserActivity.aggregate([
            { $match: { userId, actionType: 'search' } },
            { $sort: { createdAt: -1 } },
            { $group: { _id: '$searchQuery', createdAt: { $first: '$createdAt' }, searchQuery: { $first: '$searchQuery' } } },
            { $sort: { createdAt: -1 } },
            { $limit: 20 },
            { $project: { _id: 0, searchQuery: 1, createdAt: 1 } }
        ])

        res.status(200).json({ success: true, data: activitySearchData });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router