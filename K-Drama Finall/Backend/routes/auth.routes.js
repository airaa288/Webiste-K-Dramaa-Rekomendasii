import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

const COOKIE_NAME = "token";

const signToken = (user) => {
  return jwt.sign(
    { id: user._id.toString(), name: user.name, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "90d" }
  );
};

const setAuthCookie = (res, token) => {
  const isProd = process.env.NODE_ENV === "production";
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    maxAge: 90 * 24 * 60 * 60 * 1000, // 90 hari
    path: "/",
  });
};

const clearAuthCookie = (res) => {
  const isProd = process.env.NODE_ENV === "production";
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/",
  });
};

const formatUser = (user) => ({
  user: {
    id: user._id,
    name: user.name,
    email: user.email,
    bio: user.bio || "",
    role: user.role,
    joinAt: user.joinAt || user.createdAt
  }
});

/* =========================
   REGISTER USER
   POST /api/auth/register
========================= */
router.post("/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: "Data tidak lengkap" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password minimal 6 karakter" });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: "Email sudah terdaftar" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      bio: "",
      role: "user",
      joinAt: new Date()
    });

    const token = signToken(user);
    setAuthCookie(res, token);

    const { user: userData } = formatUser(user);
    res.status(201).json({ message: "Register berhasil", token, user: userData });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* =========================
   REGISTER ADMIN — DIHAPUS
   Pembuatan admin dilakukan via script seed-admin.js
   Tidak boleh ada endpoint publik untuk buat akun admin
========================= */

/* =========================
   LOGIN USER
   POST /api/auth/login
========================= */
router.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({ message: "Data tidak lengkap" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ message: "Email atau password salah" });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: "Email atau password salah" });
    }

    const token = signToken(user);
    setAuthCookie(res, token);

    const { user: userData } = formatUser(user);
    res.status(200).json({ message: "Login berhasil", token, user: userData });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* =========================
   LOGIN ADMIN
   POST /api/admin/auth/login
========================= */
router.post("/admin/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({ message: "Data tidak lengkap" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ message: "Email atau password salah" });
    }

    if (user.role !== 'admin') {
      return res.status(403).json({ message: "Akses ditolak. Bukan akun admin." });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: "Email atau password salah" });
    }

    const token = signToken(user);
    setAuthCookie(res, token);

    const { user: userData } = formatUser(user);
    res.status(200).json({ message: "Login berhasil", token, user: userData });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* =========================
   ME (cek user yang sedang login)
   GET /api/auth/me
========================= */
router.get("/auth/me", authMiddleware, async (req, res) => {
  try {
    const userId = req.user?.id;
    const user = await User.findById(userId).lean();
    if (!user) return res.status(404).json({ message: "User tidak ditemukan" });

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        bio: user.bio || "",
        role: user.role,
        joinAt: user.joinAt || user.createdAt
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* =========================
   LOGOUT
   POST /api/auth/logout
========================= */
router.post("/auth/logout", (req, res) => {
  clearAuthCookie(res);
  res.json({ message: "Logout berhasil" });
});

export default router;
