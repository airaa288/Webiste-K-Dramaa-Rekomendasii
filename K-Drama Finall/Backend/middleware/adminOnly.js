import authMiddleware from "./authMiddleware.js";

export default function adminOnly(req, res, next) {
  authMiddleware(req, res, () => {
    if (!req.user || req.user.role !== "admin") {
      return res.status(403).json({ message: "Akses admin saja" });
    }
    next();
  });
}
