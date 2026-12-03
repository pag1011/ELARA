import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// Generate a JWT that remains valid for seven days.
const sign = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// Return safe user details without exposing the password.
const clean = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

// Register a new customer account.
router.post('/register', async (req, res, next) => {
  try {
    const data = z.object({
      name: z.string().min(2, 'Name is too short'),
      email: z.string().email('Enter a valid email'),
      password: z.string().min(6, 'Password must be at least 6 characters'),
    }).parse(req.body);

    if (await User.findOne({ email: data.email.toLowerCase() })) {
      return res.status(409).json({
        message: 'Email already registered',
      });
    }

    // Store only the hashed password, never the original password.
    const user = await User.create({
      ...data,
      password: await bcrypt.hash(data.password, 10),
    });

    res.status(201).json({
      token: sign(user._id),
      user: clean(user),
    });
  } catch (e) {
    next(e);
  }
});

// Authenticate an existing user.
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = z.object({
      email: z.string().email(),
      password: z.string().min(1),
    }).parse(req.body);

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        message: 'Wrong email or password',
      });
    }

    res.json({
      token: sign(user._id),
      user: clean(user),
    });
  } catch (e) {
    next(e);
  }
});

// Return the current user's details after token verification.
router.get('/me', protect, (req, res) => {
  res.json({ user: clean(req.user) });
});

export default router;
