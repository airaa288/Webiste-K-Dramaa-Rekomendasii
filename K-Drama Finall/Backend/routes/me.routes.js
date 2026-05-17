import express from "express";
import User from "../models/User.js";
import authMiddleware from "../middleware/authMiddleware.js";
import multer from "multer";
import path from "path";

const router = express.Router();
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

/* =========================
   GET PROFILE USER (ME)
   GET /api/me
========================= */
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await User.findById(userId)
      .select("-passwordHash -__v")
      .lean();

    if (!user) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    return res.json(user);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

/* =========================
   EDIT PROFILE (USERNAME, BIO)
   PUT /api/me/edit
========================= */
router.put("/me/edit", authMiddleware, async (req, res) => {
  try {
    const userId = req.user?.id;
    const { name, bio } = req.body;

    if (!name || name.trim() === "") {
      return res.status(400).json({ success: false, message: "Nama tidak boleh kosong" });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        name: name.trim(),
        bio: bio ? bio.trim() : ""
      },
      { new: true, runValidators: true }
    ).select('-passwordHash');

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "User tidak ditemukan" });
    }

    res.status(200).json({
      success: true,
      message: "Profil berhasil diperbarui",
      data: updatedUser
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

/* =========================
   UPLOAD AVATAR
   POST /api/me/avatar
========================= */
router.post("/me/avatar", authMiddleware, upload.single("avatar"), async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!req.file) {
      return res.status(400).json({ message: "File tidak ditemukan" });
    }

    const imageUrl = `/uploads/${req.file.filename}`;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { avatar: imageUrl },
      { new: true }
    ).select("-passwordHash");

    res.status(200).json({
      success: true,
      message: "Avatar berhasil diupload",
      avatarUrl: imageUrl,
      data: updatedUser
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
