import authMiddleware from "../middleware/authMiddleware.js";
import express from "express";
import UserActivity from "../models/UserActivity.js";
import Favorite from "../models/Favorite.js";
import Rating from "../models/Rating.js";

const router = express.Router();

const getUserId = (req) => req.user?.id;

// Bug 22: shared helper untuk menghindari duplikasi logika agregasi genre
async function getTopGenres(userId) {
    const [activityGenres, ratedGenres, favoriteGenres] = await Promise.all([
        UserActivity.aggregate([
            { $match: { userId, selectedGenres: { $exists: true, $ne: [] } } },
            { $unwind: "$selectedGenres" },
            { $group: { _id: "$selectedGenres", count: { $sum: 1 } } }
        ]),
        Rating.aggregate([
            { $match: { userId, rating: { $gte: 3 }, genreIds: { $exists: true, $ne: [] } } },
            { $unwind: "$genreIds" },
            { $group: { _id: "$genreIds", count: { $sum: 2 } } }
        ]),
        Favorite.aggregate([
            { $match: { userId, genreIds: { $exists: true, $ne: [] } } },
            { $unwind: "$genreIds" },
            { $group: { _id: "$genreIds", count: { $sum: 3 } } }
        ])
    ]);

    const genreMap = {};
    [...activityGenres, ...favoriteGenres, ...ratedGenres].forEach(item => {
        genreMap[item._id] = (genreMap[item._id] || 0) + item.count;
    });

    return Object.entries(genreMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(entry => Number(entry[0]));
}

/* =========================
   GET ALL RECOMMENDATIONS ON MYPIKNS 
   GET /api/recommendations
========================= */
router.get("/recommendations", authMiddleware, async (req, res) => {
    try {
        const userId = getUserId(req);

        if (!userId) {
            return res.status(400).json({ message: "userId diperlukan" });
        }

        const [favoritedIds, ratedIds] = await Promise.all([
            Favorite.find({ userId }).distinct("dramaId"),
            Rating.find({ userId }).distinct("dramaId")
        ]);

        const excludedIds = [...new Set([...favoritedIds, ...ratedIds])];

        const [activityGenres, ratedGenres, favoriteGenres] = await Promise.all([
            UserActivity.aggregate([
                { $match: { userId: userId, selectedGenres: { $exists: true, $not: { $size: 0 } } } },
                { $unwind: "$selectedGenres" },
                { $group: { _id: "$selectedGenres", count: { $sum: 1 } } }
            ]),
            Rating.aggregate([
                { $match: { userId: userId, rating: { $gte: 3 }, genreIds: { $exists: true, $not: { $size: 0 } } } },
                { $unwind: "$genreIds" },
                { $group: { _id: "$genreIds", count: { $sum: 2 } } }
            ]),
            Favorite.aggregate([
                { $match: { userId: userId, genreIds: { $exists: true, $not: { $size: 0 } } } },
                { $unwind: "$genreIds" },
                { $group: { _id: "$genreIds", count: { $sum: 3 } } }
            ])
        ]);

        const genreMap = {};
        [...activityGenres, ...favoriteGenres, ...ratedGenres].forEach(item => {
            genreMap[item._id] = (genreMap[item._id] || 0) + item.count;
        });

        const topGenres = Object.entries(genreMap)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(entry => Number(entry[0]));

        res.status(200).json({
            success: true,
            profile: {
                topGenres,
                excludedIds
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

/* =========================
   GET 3 TOP GENRES USER 
   GET /api/me/topgenres
========================= */
router.get("/me/topgenres", authMiddleware, async (req, res) => {
    try {
        const userId = getUserId(req);

        if (!userId) {
            return res.status(400).json({ message: "userId diperlukan" });
        }

        const [activityGenres, ratedGenres, favoriteGenres] = await Promise.all([
            UserActivity.aggregate([
                { $match: { userId: userId, selectedGenres: { $exists: true, $not: { $size: 0 } } } },
                { $unwind: "$selectedGenres" },
                { $group: { _id: "$selectedGenres", count: { $sum: 1 } } }
            ]),
            Rating.aggregate([
                { $match: { userId: userId, rating: { $gte: 3 }, genreIds: { $exists: true, $not: { $size: 0 } } } },
                { $unwind: "$genreIds" },
                { $group: { _id: "$genreIds", count: { $sum: 2 } } }
            ]),
            Favorite.aggregate([
                { $match: { userId: userId, genreIds: { $exists: true, $not: { $size: 0 } } } },
                { $unwind: "$genreIds" },
                { $group: { _id: "$genreIds", count: { $sum: 3 } } }
            ])
        ]);

        const genreMap = {};
        [...activityGenres, ...favoriteGenres, ...ratedGenres].forEach(item => {
            genreMap[item._id] = (genreMap[item._id] || 0) + item.count;
        });

        const topGenres = Object.entries(genreMap)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(entry => Number(entry[0]));

        res.status(200).json({
            success: true,
            data: topGenres
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

export default router;
