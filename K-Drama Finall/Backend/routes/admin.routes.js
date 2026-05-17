import express from "express";
import Rating from "../models/Rating.js";
import User from "../models/User.js";
import Favorite from "../models/Favorite.js";
import UserActivity from "../models/UserActivity.js";
import adminOnly from "../middleware/adminOnly.js";
import Feedback from "../models/Feedback.js";

const router = express.Router();

const calculateTrend = (today, yesterday) => {
  if (today === 0 && yesterday === 0) return 0;
  if (yesterday === 0 && today > 0) return 100;
  return parseFloat(((today - yesterday) / yesterday * 100).toFixed(1));
};

const calculateTop3Genres = (searches, favorites, ratings) => {
  const genreMap = {};
  searches.forEach(h => { if (h.selectedGenres) h.selectedGenres.forEach(id => { genreMap[id] = (genreMap[id] || 0) + 1; }); });
  ratings.forEach(r => { if (r.genreIds) r.genreIds.forEach(id => { genreMap[id] = (genreMap[id] || 0) + 2; }); });
  favorites.forEach(f => { if (f.genreIds) f.genreIds.forEach(id => { genreMap[id] = (genreMap[id] || 0) + 3; }); });

  const topGenres = Object.entries(genreMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(entry => Number(entry[0]));

  return topGenres
}

/* =========================
   ADMIN: GET USER INTERACTIONS (FAV, RATE, SEARCH) 
========================= */
router.get('/admin/metrics/interactions', adminOnly, async (req, res) => {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const yesterdayStart = new Date(todayStart);
    yesterdayStart.setDate(yesterdayStart.getDate() - 1);

    const yesterdayEnd = new Date(todayEnd);
    yesterdayEnd.setDate(yesterdayEnd.getDate() - 1);

    const [favToday, ratingToday, searchToday] = await Promise.all([
      Favorite.countDocuments({ addedAt: { $gte: todayStart, $lte: todayEnd } }),
      Rating.countDocuments({ createdAt: { $gte: todayStart, $lte: todayEnd } }),
      UserActivity.countDocuments({ actionType: 'search', createdAt: { $gte: todayStart, $lte: todayEnd } })
    ]);

    const [favYesterday, ratingYesterday, searchYesterday] = await Promise.all([
      Favorite.countDocuments({ addedAt: { $gte: yesterdayStart, $lte: yesterdayEnd } }),
      Rating.countDocuments({ createdAt: { $gte: yesterdayStart, $lte: yesterdayEnd } }),
      UserActivity.countDocuments({ actionType: 'search', createdAt: { $gte: yesterdayStart, $lte: yesterdayEnd } })
    ]);

    res.status(200).json({
      success: true,
      data: {
        favorites: { total: favToday, trend: calculateTrend(favToday, favYesterday) },
        ratings: { total: ratingToday, trend: calculateTrend(ratingToday, ratingYesterday) },
        searches: { total: searchToday, trend: calculateTrend(searchToday, searchYesterday) }
      }
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/* =========================
   ADMIN: GET TOP 5 GENRES 
========================= */
router.get('/admin/metrics/genres', adminOnly, async (req, res) => {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const yesterdayStart = new Date(todayStart);
    yesterdayStart.setDate(yesterdayStart.getDate() - 1);
    const yesterdayEnd = new Date(todayStart);
    yesterdayEnd.setMilliseconds(-1);

    const [favToday, rateToday, searchToday] = await Promise.all([
      Favorite.aggregate([
        { $match: { addedAt: { $gte: todayStart } } },
        { $unwind: "$genreIds" },
        { $group: { _id: "$genreIds", count: { $sum: 1 } } }
      ]),
      Rating.aggregate([
        { $match: { createdAt: { $gte: todayStart } } },
        { $unwind: "$genreIds" },
        { $group: { _id: "$genreIds", count: { $sum: 1 } } }
      ]),
      UserActivity.aggregate([
        { $match: { createdAt: { $gte: todayStart }, selectedGenres: { $exists: true, $not: { $size: 0 } } } },
        { $unwind: "$selectedGenres" },
        { $group: { _id: "$selectedGenres", count: { $sum: 1 } } }
      ])
    ]);

    const todayMap = {};
    [...favToday, ...rateToday, ...searchToday].forEach(item => {
      todayMap[item._id] = (todayMap[item._id] || 0) + item.count;
    });

    let todayGenresAgg = Object.entries(todayMap)
      .map(([id, count]) => ({ _id: Number(id), count }))
      .sort((a, b) => b.count - a.count);

    let totalGenreInteractionsToday = todayGenresAgg.reduce((acc, curr) => acc + curr.count, 0);
    let top5Today = todayGenresAgg.slice(0, 5);

    if (top5Today.length === 0) {
      const [favAll, rateAll, searchAll] = await Promise.all([
        Favorite.aggregate([{ $unwind: "$genreIds" }, { $group: { _id: "$genreIds", count: { $sum: 1 } } }]),
        Rating.aggregate([{ $unwind: "$genreIds" }, { $group: { _id: "$genreIds", count: { $sum: 1 } } }]),
        UserActivity.aggregate([
          { $match: { selectedGenres: { $exists: true, $not: { $size: 0 } } } },
          { $unwind: "$selectedGenres" },
          { $group: { _id: "$selectedGenres", count: { $sum: 1 } } }
        ])
      ]);

      const allTimeMap = {};
      [...favAll, ...rateAll, ...searchAll].forEach(item => {
        allTimeMap[item._id] = (allTimeMap[item._id] || 0) + item.count;
      });

      top5Today = Object.entries(allTimeMap)
        .map(([id, count]) => ({ _id: Number(id), count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5)
        .map(item => ({ _id: item._id, count: 0 }));
    }

    const top5GenreIds = top5Today.map(g => g._id);

    const [favYest, rateYest, searchYest] = await Promise.all([
      Favorite.aggregate([
        { $match: { addedAt: { $gte: yesterdayStart, $lte: yesterdayEnd }, genreIds: { $in: top5GenreIds } } },
        { $unwind: "$genreIds" },
        { $match: { genreIds: { $in: top5GenreIds } } },
        { $group: { _id: "$genreIds", count: { $sum: 1 } } }
      ]),
      Rating.aggregate([
        { $match: { createdAt: { $gte: yesterdayStart, $lte: yesterdayEnd }, genreIds: { $in: top5GenreIds } } },
        { $unwind: "$genreIds" },
        { $match: { genreIds: { $in: top5GenreIds } } },
        { $group: { _id: "$genreIds", count: { $sum: 1 } } }
      ]),
      UserActivity.aggregate([
        { $match: { createdAt: { $gte: yesterdayStart, $lte: yesterdayEnd }, selectedGenres: { $in: top5GenreIds } } },
        { $unwind: "$selectedGenres" },
        { $match: { selectedGenres: { $in: top5GenreIds } } },
        { $group: { _id: "$selectedGenres", count: { $sum: 1 } } }
      ])
    ]);

    const yesterdayMap = {};
    [...favYest, ...rateYest, ...searchYest].forEach(item => {
      yesterdayMap[item._id] = (yesterdayMap[item._id] || 0) + item.count;
    });

    const finalData = top5Today.map((genreItem, index) => {
      const countToday = genreItem.count;
      const countYesterday = yesterdayMap[genreItem._id] || 0;

      // Kalkulasi Trend Status
      let trendStatus = 'neutral';
      if (countToday > countYesterday) trendStatus = 'up';
      if (countToday < countYesterday) trendStatus = 'down';

      // Kalkulasi Preference %
      const preferencePercent = totalGenreInteractionsToday === 0
        ? 0
        : Math.round((countToday / totalGenreInteractionsToday) * 100);

      return {
        rank: index + 1,
        genreId: genreItem._id,
        preference: `${preferencePercent}%`,
        trend: trendStatus,
        _rawCount: countToday
      };
    });

    res.status(200).json({ success: true, data: finalData });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/* =========================
   ADMIN: GET ALL USER ACTIVITY 
========================= */
router.get("/admin/user/activities", adminOnly, async (req, res) => {
  try {
    const allUsers = await User.find({ role: { $ne: 'admin' } }, '_id name email').lean();
    const [allFavs, allRatings, allHistory] = await Promise.all([
      Favorite.find({}).lean(),
      Rating.find({}).lean(),
      UserActivity.find({}).lean()
    ])

    const userStats = {};
    allUsers.forEach(user => {
      userStats[user._id.toString()] = { favs: [], ratings: [], history: [] };
    });

    allFavs.forEach(f => { if (userStats[f.userId]) userStats[f.userId].favs.push(f); });
    allRatings.forEach(r => { if (userStats[r.userId]) userStats[r.userId].ratings.push(r); });
    allHistory.forEach(h => { if (userStats[h.userId]) userStats[h.userId].history.push(h); });

    const userActivities = allUsers.map(user => {
      const uId = user._id.toString();
      const data = userStats[uId];

      const favDramaIds = data.favs.map(f => f.dramaId);
      const ratingDramaIds = data.ratings.map(r => r.dramaId);
      const excludedDramasCount = new Set([...favDramaIds, ...ratingDramaIds]).size;

      const topGenres = calculateTop3Genres(data.history, data.ratings, data.favs)

      let status = "New User";
      let statusColor = "bg-gray-100 text-gray-600"; // Sesuai Tailwind UI

      if (excludedDramasCount >= 20) {
        status = "Heavy Curator";
        statusColor = "bg-secondary text-primary"; // Pink
      } else if (excludedDramasCount >= 10) {
        status = "High Engagement";
        statusColor = "bg-green-100 text-green-600"; // Hijau
      } else if (excludedDramasCount > 0) {
        status = "Occasional";
        statusColor = "bg-blue-100 text-blue-600"; // Kuning
      }

      return {
        id: uId,
        name: user.name,
        email: user.email,
        topGenreIds: topGenres,
        excluded: excludedDramasCount,
        status: status,
        statusColor: statusColor
      }
    })

    userActivities.sort((a, b) => b.excluded - a.excluded)

    res.status(200).json({
      success: true,
      data: userActivities,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
})

/* =========================
   ADMIN: GET USER DETAILS 
========================= */
router.get('/admin/user/:userId/details', adminOnly, async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId, 'name email createdAt').lean();
    if (!user) {
      return res.status(404).json({ success: false, message: "User tidak ditemukan" });
    }

    const [favs, ratings, searches] = await Promise.all([
      Favorite.find({ userId }).sort({ addedAt: -1 }).lean(),
      Rating.find({ userId }).sort({ createdAt: -1 }).lean(),
      UserActivity.find({ userId, actionType: 'search' }).sort({ createdAt: -1 }).lean()
    ]);

    const topGenres = calculateTop3Genres(searches, ratings, favs)

    res.status(200).json({
      success: true,
      data: {
        profile: user,
        stats: {
          totalFavorites: favs.length,
          totalRatings: ratings.length,
          totalSearches: searches.length
        },
        topGenreIds: topGenres,
        recentFavorites: favs.slice(0, 5),
        recentRatings: ratings.slice(0, 5),
        recentSearches: searches.slice(0, 5)
      }
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/* =========================
   ADMIN: GET EMPTY SEARCHES LOG 
========================= */
router.get('/admin/metrics/empty-searches', adminOnly, async (req, res) => {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const yesterdayStart = new Date(todayStart);
    yesterdayStart.setDate(yesterdayStart.getDate() - 1);
    const yesterdayEnd = new Date(todayStart);
    yesterdayEnd.setMilliseconds(-1);

    const topEmptySearches = await UserActivity.aggregate([
      {
        $match: {
          actionType: 'search',
          isEmptyResult: true,
          searchQuery: { $ne: null, $ne: "" }
        }
      },
      { $group: { _id: { $toLower: "$searchQuery" }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    const searchTrends = await Promise.all(topEmptySearches.map(async (search) => {
      const keyword = search._id;
      // Escape karakter regex dari input user untuk mencegah ReDoS
      const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const keywordRegex = new RegExp(`^${escapedKeyword}$`, 'i');

      const countYesterday = await UserActivity.countDocuments({
        actionType: 'search',
        isEmptyResult: true,
        searchQuery: keywordRegex,
        createdAt: { $gte: yesterdayStart, $lte: yesterdayEnd }
      });

      const countToday = await UserActivity.countDocuments({
        actionType: 'search',
        isEmptyResult: true,
        searchQuery: keywordRegex,
        createdAt: { $gte: todayStart }
      });

      let trend = 'neutral';
      if (countToday > countYesterday) trend = 'up';
      if (countToday < countYesterday) trend = 'down';

      const formattedTitle = keyword.replace(/\b\w/g, char => char.toUpperCase());

      return {
        title: formattedTitle,
        requested: search.count,
        trend: trend
      };
    }));

    res.status(200).json({ success: true, data: searchTrends });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/* =========================
   ADMIN: GET FEEDBACK 
========================= */
router.get('/admin/feedback', adminOnly, async (req, res) => {
  try {
    const feedbacks = await Feedback.find()
      .sort({ createdAt: -1 })
      .lean();

    const unreadCount = feedbacks.filter(fb => fb.isRead === false).length;

    res.status(200).json({
      success: true,
      data: feedbacks,
      meta: {
        total: feedbacks.length,
        unread: unreadCount
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Gagal mengambil data feedback",
      error: error.message
    });
  }
});

/* =========================
   ADMIN: MARK FEEDBACK AS READ 
========================= */
router.put('/admin/feedback/:id/read', adminOnly, async (req, res) => {
  try {
    const feedbackId = req.params.id;

    const updatedFeedback = await Feedback.findByIdAndUpdate(
      feedbackId,
      { isRead: true },
      { new: true }
    );

    if (!updatedFeedback) {
      return res.status(404).json({
        success: false,
        message: "Feedback tidak ditemukan"
      });
    }

    res.status(200).json({
      success: true,
      message: "Feedback berhasil ditandai sudah dibaca",
      data: updatedFeedback
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Gagal memperbarui status feedback",
      error: error.message
    });
  }
});

export default router;
