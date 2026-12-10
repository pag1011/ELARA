import { Router } from 'express';
import { z } from 'zod';
import Booking from '../models/Booking.js';
import Service from '../models/Service.js';
import { getSettings } from '../models/Settings.js';
import { protect, demoCustomerEmail } from '../middleware/auth.js';
import { generateSlots, toMin } from '../utils/slots.js';
import { nowIST, isValidDate } from '../utils/dates.js';
import { sendBookingEmail } from '../utils/sendEmail.js';
import DateOverride from '../models/DateOverride.js';
import { dayStatus } from '../utils/calendar.js';

const router = Router();

// Require authentication for every booking endpoint.
router.use(protect);

// Create a new booking after validating the requested slot.
router.post('/', async (req, res, next) => {
  try {
    const { serviceId, date, startTime } = z.object({
      serviceId: z.string(),
      date: z.string().refine(isValidDate, 'Invalid date'),
      startTime: z.string(),
    }).parse(req.body);

    const service = await Service.findById(serviceId);

    if (!service || !service.isActive) {
      return res.status(404).json({ message: 'Service not found' });
    }

    const settings = await getSettings();
    const now = nowIST();

    const override = await DateOverride.findOne({ date });
    const dateStatus = dayStatus(date, settings, override);

    const validSlot = generateSlots(
      settings.openTime,
      settings.closeTime,
      settings.slotLengthMins
    ).includes(startTime);

    const inPast =
      date < now.date ||
      (date === now.date && toMin(startTime) <= now.minutes);

    // Reject slots that are invalid, in the past, or on a closed day.
    if (!validSlot || inPast || !dateStatus.open) {
      return res.status(400).json({
        message: dateStatus.reason ? `This date is closed (${dateStatus.reason})`: 'This slot is not available',});
    }

    // Demo customer can hold only a few upcoming bookings, so the demo cannot be filled up.
    if (req.user.email === demoCustomerEmail()) {
      const open = await Booking.countDocuments({
        user: req.user._id,
        isActive: true,
        status: 'confirmed',
        date: { $gte: now.date },
      });

      if (open >= 5) {
        return res.status(403).json({
          message: 'Demo account can hold up to 5 upcoming bookings. Cancel one to book again.',
        });
      }
    }

    let booking;

    try {
      booking = await Booking.create({
        user: req.user._id,
        service: service._id,
        date,
        startTime,
        price: service.price,
      });
    } catch (err) {
      // Handle a slot that another customer booked at the same time.
      if (err.code === 11000) {
        return res.status(409).json({
          message: 'This slot was just booked. Please choose another.',
        });
      }

      throw err;
    }

    // Send confirmation email without delaying the booking response.
    sendBookingEmail(req.user, service, booking);

    res.status(201).json(booking);
  } catch (e) {
    next(e);
  }
});

// Return the logged-in customer's booking history.
router.get('/mine', async (req, res, next) => {
  try {
    res.json(
      await Booking.find({ user: req.user._id })
        .populate('service', 'name icon')
        .sort({ date: -1, startTime: -1 })
    );
  } catch (e) {
    next(e);
  }
});

// Cancel a booking owned by the logged-in customer.
router.patch('/:id/cancel', async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking || String(booking.user) !== String(req.user._id)) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.status !== 'confirmed') {
      return res.status(400).json({ message: 'Only confirmed bookings can be cancelled' });
    }

    // A paid booking needs a refund, which the business handles manually.
    if (booking.paymentStatus === 'paid') {
      return res.status(400).json({
        message: 'Paid bookings cannot be cancelled online. Please contact the business for a refund.',
      });
    }

    booking.status = 'cancelled';
    booking.isActive = false;

    await booking.save();

    res.json(booking);
  } catch (e) {
    next(e);
  }
});

export default router;