import express from "express";
import Favorite from "../models/Favorite.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// ambil userId dari token (JWT) — pakai optional chaining agar tidak crash
const getUserId = (req) => req.user?.id;

/* =========================
   GET FAVORITES (ME)
   GET /api/me/favorites
========================= */
router.get("/me/favorites", authMiddleware, async (req, res) => {
  try {
    const userId = getUserId(req);

    const favs = await Favorite.find({ userId }).sort({ addedAt: -1 })

    const dramaIds = favs.map((f) => f.dramaId);

    res.status(200).json({ success: true, data: dramaIds });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* =========================
   GET FAVORITE DRAMA
   GET /api/favorite/:dramaId
========================= */
router.get("/favorite/:dramaId", authMiddleware, async (req, res) => {
  try {
    const userId = getUserId(req)
    const dramaId = req.params.dramaId

    const existingFavorite = await Favorite.findOne({ userId, dramaId })
    res.status(200).json({
      success: true,
      isFavorited: !!existingFavorite
    })
  }
  catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
})

/* =========================
   ADD FAVORITE
   POST /api/favorite
========================= */
router.post("/favorite", authMiddleware, async (req, res) => {
  try {
    const userId = getUserId(req);

    const { dramaId, genreIds } = req.body;
    if (!dramaId) {
      return res.status(400).json({ success: false, message: "dramaId wajib diisi" });
    }

    const existingFavorite = await Favorite.findOne({ userId, dramaId })

    if (existingFavorite) {
      await Favorite.deleteOne({ _id: existingFavorite._id })
      return res.status(200).json({
        success: true,
        action: "removed",
        message: "Drama dihapus dari favorite"
      })
    } else {
      const newFav = await Favorite.create({ userId, dramaId, genreIds: genreIds || [] })
      return res.status(201).json({
        success: true,
        action: "added",
        message: "Drama ditambahkan ke favorite",
        data: newFav
      })
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
