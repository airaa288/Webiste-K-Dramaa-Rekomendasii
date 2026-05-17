import jwt from "jsonwebtoken";

export default function authMiddleware(req, res, next) {
  try {
    // 1) Ambil token dari Authorization header (Bearer)
    const authHeader = req.headers.authorization || "";
    let token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : null;

    // 2) Kalau nggak ada, coba ambil dari cookie (butuh cookie-parser di server)
    //    Nama cookie bisa kamu sesuaikan; ini dibuat fleksibel.
    if (!token) {
      token =
        req.cookies?.token ||
        req.cookies?.jwt ||
        req.cookies?.auth_token ||
        req.cookies?.access_token ||
        null;
    }

    // 3) Opsional: fallback dari header lain
    if (!token) {
      token = (req.headers["x-access-token"] || "").toString().trim() || null;
    }

    if (!token) {
      return res.status(401).json({ message: "Anda harus login dulu" });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);

    // payload biasanya: { id, name, role, iat, exp }
    // tapi kalau kamu pakai struktur lain, ini tetap aman:
    req.user = payload;
    req.userId = payload?.id || payload?._id || null;

    return next();
  } catch (err) {
    return res.status(401).json({ message: "Token tidak valid / kadaluarsa" });
  }
}
