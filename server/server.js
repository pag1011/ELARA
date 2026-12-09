import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import authRoutes from './routes/auth.js';
import serviceRoutes from './routes/services.js';
import slotRoutes from './routes/slots.js';
import bookingRoutes from './routes/bookings.js';
import adminRoutes from './routes/admin.js';
import paymentRoutes from './routes/payments.js';

import errorHandler from './middleware/error.js';

const app = express();

// Trust the hosting platform's proxy when deployed.
app.set('trust proxy', 1);

// Apply security and request-handling middleware.
app.use(helmet());
app.use(
  cors({
    origin: (process.env.CLIENT_URL || '').split(','),
  })
);
app.use(express.json());

// Health check endpoint for the ELARA API.
app.get('/', (req, res) => {
  res.send('ELARA API is running');
});

// Limit repeated login and registration requests.
app.use(
  '/api/auth',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
  }),
  authRoutes
);

// Connect all application routes.
app.use('/api/services', serviceRoutes);
app.use('/api/slots', slotRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);

// Handle errors after all routes.
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Start the API only after MongoDB connects successfully.
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`ELARA server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
