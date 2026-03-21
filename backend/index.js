import express from "express";
import { config } from "./config/config.js";
import authRoutes from "./routes/auth.js";
import cloudformationRoutes from "./routes/cloudformation.js";

import fs from "fs"
import path from "path"
// const normalizedPath = path.join(__dirname, "/routes");
const app = express();

// Middleware
app.use(express.json());

// fs.readdirSync("./routes")
//   .forEach(async function (file) {
//     console.log(file)
//     let files = await import("./routes/" + file);
//     console.log('files :>> ', files.default);
//     app.use(files.default);
//   });


// Routes
app.use("/api/auth", authRoutes);
app.use("/api/cloudformation", cloudformationRoutes);

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

// Start server
app.listen(config.port, () => {
  console.log(`Server running on port ${config.port}`);
  console.log(`AWS Region: ${config.region}`);
  console.log(`Session duration: ${config.sessionDuration} seconds`);
});