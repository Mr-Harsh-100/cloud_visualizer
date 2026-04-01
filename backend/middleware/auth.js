import { sessionManager } from "../config/session.js";

export const requireAuth = (req, res, next) => {
  if (!sessionManager.isValid()) {
    return res.status(401).json({ error: "MFA_REQUIRED" });
  }
  next();
};