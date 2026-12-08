import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Demo accounts (portfolio ke liye). Ye emails seed.js ke emails se match hone chahiye.
export const demoAdminEmail = () => (process.env.DEMO_ADMIN_EMAIL || 'admin@elara.com').toLowerCase();
export const demoCustomerEmail = () => (process.env.DEMO_CUSTOMER_EMAIL || 'customer@elara.com').toLowerCase();

export async function protect(req, res, next) {
  const header = req.headers.authorization;

  // Allow access only when a Bearer token is provided.
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Please login first' });
  }

  try {
    const { id } = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);

    // Exclude the password before attaching user details to the request.
    const user = await User.findById(id).select('-password');

    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: 'Session expired. Please login again' });
  }
}

export function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access only' });
  }

  // Portfolio demo: demo admin sirf dekh sakta hai (DEMO_READONLY=true hone par).
  if (
    process.env.DEMO_READONLY === 'true' &&
    req.user.email === demoAdminEmail() &&
    req.method !== 'GET'
  ) {
    return res.status(403).json({ message: 'Demo admin is read-only' });
  }

  next();
}