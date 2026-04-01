import express from "express";
import { assumeRole } from "../config/aws-client.js";
import { sessionManager } from "../config/session.js";

const router = express.Router();
const BASE_URL = ''
router.get( BASE_URL + "/mfa-code/:code", async (req, res) => {
  const code = req.params.code;

  if (!code) {
    return res.status(400).json({ error: "MFA code required" });
  }

  try {
    const response = await assumeRole(code);
    
    sessionManager.set({
      accessKeyId: response.Credentials.AccessKeyId,
      secretAccessKey: response.Credentials.SecretAccessKey,
      sessionToken: response.Credentials.SessionToken,
      expiration: response.Credentials.Expiration
    });

    res.json({ message: "MFA authenticated successfully" });
  } catch (err) {
    res.status(401).json({ 
      error: "Invalid MFA code", 
      details: err.message 
    });
  }
});

router.get(BASE_URL+ "/logout", (req, res) => {
  sessionManager.clear();
  res.json({ message: "Logged out successfully" });
});

export default router;