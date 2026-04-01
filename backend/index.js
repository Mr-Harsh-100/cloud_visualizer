import cors from 'cors';
import express from 'express';
import authRoutes from './routes/auth.js';
import cloudformationRoutes from './routes/cloudformation.js';
const app = express();

// Middleware
app.use(express.json());
app.use(
  cors({
    origin: 'http://localhost:5173',
    credentials: true,
  }),
);

// fs.readdirSync("./routes")
//   .forEach(async function (file) {
//     console.log(file)
//     let files = await import("./routes/" + file);
//     console.log('files :>> ', files.default);
//     app.use(files.default);
//   });

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/cloudformation', cloudformationRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
const PORT = process.env.PORT;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`AWS Region: ${process.env.REGION}`);
  console.log(`Session duration: ${process.env.SESSION_DURATION} seconds`);
});
