import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function protect(req, res, next) {
  const header = req.headers.authorization;

  // Allow access only when a Bearer token is provided.
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Please login first' });
  }

  try {
    const { id } = jwt.verify(
      header.split(' ')[1],
      process.env.JWT_SECRET
    );

    // Exclude the password before attaching user details to the request.
    const user = await User.findById(id).select('-password');

    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({
      message: 'Session expired. Please login again',
    });
  }
}

export function adminOnly(req, res, next) {
  // Only authenticated users with the admin role can continue.
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access only' });
  }

  next();
}

export function demoReadOnly(req, res, next) {
  const isDemoReadOnly = process.env.DEMO_READONLY === 'true';

  if (
    isDemoReadOnly &&
    req.user?.email === 'admin@elara.com' &&
    req.method !== 'GET'
  ) {
    return res.status(403).json({ message: 'Demo admin is read-only' });
  }

  next();
}