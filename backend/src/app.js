import express from 'express';
import cors from 'cors';
import { errorMiddleware } from './middleware/errorMiddleware.js';
import { authRouter } from './routes/authRoutes.js';
import { apiRouter } from './routes/apiRoutes.js';
import { userRouter } from './routes/userRoutes.js';
import { connectDB } from './config/db.js';
import uploadRoutes from './routes/uploadRoutes.js';

const app = express();

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/', (req, res) => {
  res.status(200).send('OK');
});

// Ensure MongoDB connection is established before handling API routes
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

app.use('/api/auth', authRouter);
app.use('/api/users', userRouter);

// New unified API Router for the MongoDB Migration
app.use('/api/v2', apiRouter);
app.use('/api/v2', uploadRoutes);

// Global Error Handler
app.use(errorMiddleware);

export default app;
