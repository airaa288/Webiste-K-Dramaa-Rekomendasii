// server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import { connectDB } from "./db.js";

import ratingRoutes from "./routes/rating.routes.js";
import favoriteRoutes from "./routes/favorite.routes.js";
import authRoutes from "./routes/auth.routes.js";
import meRoutes from "./routes/me.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import recommendationsRoutes from "./routes/recommendation.js";
import activityRoutes from "./routes/activity.js"
import feedbackRoutes from "./routes/feedback.js"

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 4000;

/* ========================
   CORS CONFIG (FIXED)
======================== */

// frontend utama (user)
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:5173";

// semua origin yang diizinkan
const ALLOWED_ORIGINS = [
  FRONTEND_ORIGIN,

  // user app
  "http://localhost:5173",
  "http://127.0.0.1:5173",

  // admin panel
  "http://localhost:5174",
  "http://127.0.0.1:5174",

  // frontend
  "http://localhost:3000",
  "http://127.0.0.1:3000",
];

const corsOptions = {
  origin(origin, callback) {
    // origin bisa undefined (Postman / server-to-server)
    if (!origin) return callback(null, true);

    if (ALLOWED_ORIGINS.includes(origin)) {
      return callback(null, true);
    }

    // kalau tidak diizinkan → BLOCK
    return callback(new Error(`CORS blocked: ${origin}`));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "Accept"],
};

// WAJIB
app.use(cors(corsOptions));
app.options("*", cors(corsOptions));

/* ========================
   MIDDLEWARE
======================== */
app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());
app.use("/uploads", express.static("public/uploads"));

/* ========================
   ROUTES
======================== */
app.get("/", (req, res) => {
  res.send("🎬 K-Drama API is running...");
});

// public
app.use("/api", ratingRoutes);

// auth + me
app.use("/api", authRoutes);
app.use("/api", meRoutes);

// features
app.use("/api", favoriteRoutes);

// admin
app.use("/api", adminRoutes);

//recommendations
app.use("/api", recommendationsRoutes)

//filter
app.use("/api", activityRoutes)

//feedback
app.use("/api", feedbackRoutes)

/* ========================
   ERROR HANDLER
======================== */
app.use((err, req, res, next) => {
  console.error("❌ ERROR:", err?.message || err);

  // khusus error CORS
  if (String(err?.message || "").startsWith("CORS blocked:")) {
    return res.status(403).json({ message: err.message });
  }

  return res.status(500).json({
    message: err?.message || "Internal Server Error",
  });
});

/* ========================
   START SERVER
======================== */
async function start() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log("✅ CORS allowed origins:");
      ALLOWED_ORIGINS.forEach((o) => console.log("   -", o));
    });
  } catch (err) {
    console.error("❌ Gagal start server:", err);
    process.exit(1);
  }
}

start();