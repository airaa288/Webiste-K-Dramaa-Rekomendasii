// routes/rating.routes.js
import express from "express";
import Rating from "../models/Rating.js";
import authMiddleware from "../middleware/authMiddleware.js";

// dynamic import tidak efisien di hot path — import di atas
import User from "../models/User.js";

const router = express.Router();

// ambil userId dari token (JWT)
const getUserId = (req) => req.user?.id;

/* =========================
   HELPER: hitung ulang rating drama dari koleksi Rating
========================= */
async function recalcDramaRating(dramaId) {
  const allRatings = await Rating.find({ dramaId }).lean();

  const ratingCount = allRatings.length;

  let ratingAvg = 0;
  if (ratingCount > 0) {
    ratingAvg =
      allRatings.reduce((sum, r) => sum + Number(r.rating || 0), 0) / ratingCount;
    ratingAvg = Number(ratingAvg.toFixed(1));
  }

  // ✅ MainDrama tidak digunakan di project ini — skip update
  return { ratingAvg, ratingCount };
}

/* =========================
   GET USER RATING (login) (DEPRECATED)
   GET /api/rating?dramaId=xxx
========================= */
router.get("/rating/:dramaId", authMiddleware, async (req, res) => {
  try {
    const userId = getUserId(req);
    const { dramaId } = req.params;

    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    if (!dramaId) return res.status(400).json({ message: "dramaId wajib diisi" });

    const existingRating = await Rating.findOne({ userId, dramaId }).lean();
    return res.status(200).json({
      data: existingRating ?? null
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

/* =========================
   GET ALL RATING & REVIEW DRAMA 
   GET /api/details/:dramaId/:tmdbRating
========================= */
router.get('/details/:dramaId/:tmdbRating', async (req, res) => {
  try {
    const { dramaId, tmdbRating } = req.params;

    // populate tidak bekerja karena userId bertipe String, ambil manual
    const allUserRatings = await Rating.find({ dramaId }).lean();

    // ambil nama user untuk setiap rating
    const ratingsWithUser = await Promise.all(
      allUserRatings.map(async (r) => {
        try {
          const user = await User.findById(r.userId).select('name').lean();
          return { ...r, userId: { _id: r.userId, name: user?.name || 'Anonymous' } };
        } catch {
          return { ...r, userId: { _id: r.userId, name: 'Anonymous' } };
        }
      })
    );

    const tmdbRatingNum = Number(tmdbRating);
    let finalScore = tmdbRatingNum;

    if (allUserRatings.length > 0) {
      const sumUserRatings = allUserRatings.reduce((acc, curr) => acc + curr.rating, 0);
      const avgUserRating = sumUserRatings / allUserRatings.length;
      finalScore = ((tmdbRatingNum + avgUserRating) / 2).toFixed(1);
    }

    res.status(200).json({
      success: true,
      data: {
        combinedScore: parseFloat(finalScore),
        totalReviews: allUserRatings.length,
        userReviews: ratingsWithUser
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/* =========================
   GET ALL RATING & REVIEW USER PROFILE (login)
   GET /api/me/ratings
========================= */
router.get("/me/ratings", authMiddleware, async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const ratings = await Rating.find({ userId }).sort({ createdAt: -1 })
    const dramaData = ratings.map(rating => ({
      dramaId: rating.dramaId,
      rating: rating.rating,
      review: rating.review,
      createdAt: rating.createdAt,
      isEdited: rating.isEdited
    }))

    res.status(200).json({ success: true, data: dramaData });

  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

/* =========================
   BERI RATING & REVIEW (login)
   POST /api/rating
   body: { dramaId, rating, review, genreIds }
========================= */
router.post("/rating", authMiddleware, async (req, res) => {
  try {
    const userId = getUserId(req);
    const { dramaId, rating, review, genreIds } = req.body;

    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    if (!dramaId) return res.status(400).json({ message: "dramaId wajib diisi" });
    // Bug 26: validasi rating di backend, return 400 bukan 500
    if (!rating || rating < 1 || rating > 10) {
      return res.status(400).json({ message: "Rating harus antara 1 dan 10" });
    }

    // update jika sudah ada, buat baru jika belum ada
    const existingRating = await Rating.findOne({ userId, dramaId });
    let savedRating;

    if (existingRating) {
      existingRating.rating = rating;
      existingRating.review = review;
      if (genreIds) existingRating.genreIds = genreIds;
      existingRating.isEdited = true;
      // tidak menimpa createdAt
      savedRating = await existingRating.save();
    } else {
      savedRating = await Rating.create({
        userId,
        dramaId,
        rating,
        review,
        genreIds,
        createdAt: new Date()
      });
    }

    return res.status(200).json({
      success: true,
      message: "Rating berhasil ditambahkan",
      data: savedRating
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

/* =========================
   DELETE RATING (login)
   DELETE /api/rating
   body: { dramaId }
========================= */
router.delete("/rating", authMiddleware, async (req, res) => {
  try {
    const userId = getUserId(req);
    const { dramaId } = req.body;

    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    if (!dramaId) return res.status(400).json({ message: "dramaId wajib diisi" });

    const deleted = await Rating.findOneAndDelete({ userId, dramaId });
    if (!deleted) return res.status(404).json({ message: "Rating tidak ditemukan" });

    const { ratingAvg, ratingCount } = await recalcDramaRating(dramaId);

    return res.json({
      message: "Rating berhasil dihapus",
      ratingAvg,
      ratingCount,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

export default router;