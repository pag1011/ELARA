import { Router } from 'express';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { z } from 'zod';
import Booking from '../models/Booking.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

// Create a Razorpay order for one of the logged-in customer's bookings.
router.post('/order', async (req, res, next) => {
  try {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return res.status(503).json({ message: 'Payments are not set up yet' });
    }

    const { bookingId } = z.object({ bookingId: z.string() }).parse(req.body);
    const booking = await Booking.findById(bookingId);

    if (!booking || String(booking.user) !== String(req.user._id)) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.status !== 'confirmed' || booking.paymentStatus === 'paid') {
      return res.status(400).json({ message: 'Nothing to pay for this booking' });
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    // The amount always comes from the database price, never from the frontend.
    const order = await razorpay.orders.create({
      amount: Math.round(booking.price * 100),
      currency: 'INR',
      receipt: String(booking._id),
    });

    booking.razorpayOrderId = order.id;
    await booking.save();

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (e) {
    next(e);
  }
});

// Verify the payment signature and mark the booking as paid.
router.post('/verify', async (req, res, next) => {
  try {
    const {
      bookingId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = z
      .object({
        bookingId: z.string(),
        razorpay_order_id: z.string(),
        razorpay_payment_id: z.string(),
        razorpay_signature: z.string(),
      })
      .parse(req.body);

    const booking = await Booking.findById(bookingId);

    if (
      !booking ||
      String(booking.user) !== String(req.user._id) ||
      booking.razorpayOrderId !== razorpay_order_id
    ) {
      return res.status(400).json({ message: 'Invalid payment details' });
    }

    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expected !== razorpay_signature) {
      return res.status(400).json({ message: 'Payment verification failed' });
    }

    booking.paymentStatus = 'paid';
    booking.razorpayPaymentId = razorpay_payment_id;
    await booking.save();

    res.json(booking);
  } catch (e) {
    next(e);
  }
});

export default router;