import { Router } from 'express';
import { z } from 'zod';
import Booking from '../models/Booking.js';
import User from '../models/User.js';
import Settings, { getSettings } from '../models/Settings.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { nowIST, addDays, isValidDate } from '../utils/dates.js';
import DateOverride from '../models/DateOverride.js';
import { buildMonth, dayStatus, isValidMonth, weekdayOf } from '../utils/calendar.js';

const router = Router();

// Only authenticated administrators can access these routes.
router.use(protect, adminOnly);

// Get bookings with optional status and date filters.
router.get('/bookings', async (req, res, next) => {
  try {
    const query = {};

    if (req.query.status) query.status = req.query.status;
    if (req.query.date) query.date = req.query.date;

    res.json(
      await Booking.find(query)
        .populate('user', 'name email')
        .populate('service', 'name')
        .sort({ date: -1, startTime: -1 })
        .limit(200)
    );
  } catch (e) {
    next(e);
  }
});

// Update a booking's status.
router.patch('/bookings/:id/status', async (req, res, next) => {
  try {
    const { status } = z.object({
      status: z.enum(['confirmed', 'completed', 'cancelled']),
    }).parse(req.body);

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    booking.status = status;
    booking.isActive = status !== 'cancelled';

    try {
      await booking.save();
    } catch (err) {
      // Prevent reactivating a slot that another booking already occupies.
      if (err.code === 11000) {
        return res.status(409).json({ message: 'Another booking already uses this slot' });
      }

      throw err;
    }

    res.json(booking);
  } catch (e) {
    next(e);
  }
});

// Return dashboard totals, booking trends, and popular services.
router.get('/stats', async (req, res, next) => {
  try {
    const today = nowIST().date;
    const from = addDays(today, -13);
    const active = { status: { $ne: 'cancelled' } };

    const [totals] = await Booking.aggregate([
      { $match: active },
      { $group: { _id: null, bookings: { $sum: 1 }, revenue: { $sum: '$price' } } },
    ]);

    const upcoming = await Booking.countDocuments({
      status: 'confirmed',
      date: { $gte: today },
    });

    const customers = await User.countDocuments({ role: 'customer' });

    // Build daily booking and revenue data for the last 14 days.
    const perDay = await Booking.aggregate([
      { $match: { ...active, date: { $gte: from } } },
      { $group: { _id: '$date', bookings: { $sum: 1 }, revenue: { $sum: '$price' } } },
    ]);

    const map = new Map(perDay.map((day) => [day._id, day]));

    const series = Array.from({ length: 14 }, (_, i) => {
      const date = addDays(from, i);
      const day = map.get(date);

      return {
        date: date.slice(5),
        bookings: day?.bookings || 0,
        revenue: day?.revenue || 0,
      };
    });

    // Find the five most frequently booked services.
    const popular = await Booking.aggregate([
      { $match: active },
      { $group: { _id: '$service', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'services', localField: '_id', foreignField: '_id', as: 's' } },
      { $unwind: '$s' },
      { $project: { _id: 0, name: '$s.name', count: 1 } },
    ]);

    res.json({
      totalBookings: totals?.bookings || 0,
      revenue: totals?.revenue || 0,
      upcoming,
      customers,
      series,
      popular,
    });
  } catch (e) {
    next(e);
  }
});

// Calendar for one month: status of every day, booking counts, summary and upcoming closures.
router.get('/calendar', async (req, res, next) => {
  try {
    const { month } = req.query;

    if (!isValidMonth(month)) {
      return res.status(400).json({ message: 'Valid month (YYYY-MM) required' });
    }

    const [year, monthNumber] = month.split('-').map(Number);
    const lastDay = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();

    const from = `${month}-01`;
    const to = `${month}-${String(lastDay).padStart(2, '0')}`;

    const [settings, overrides, counts, upcoming] = await Promise.all([
      getSettings(),
      DateOverride.find({ date: { $gte: from, $lte: to } }),
      Booking.aggregate([
        { $match: { date: { $gte: from, $lte: to }, status: { $ne: 'cancelled' } } },
        { $group: { _id: '$date', count: { $sum: 1 } } },
      ]),
      DateOverride.find({ type: 'closed', date: { $gte: nowIST().date } })
        .sort({ date: 1 })
        .limit(5),
    ]);

    const countMap = new Map(counts.map((c) => [c._id, c.count]));
    const { days, summary } = buildMonth(month, settings.closedDays, overrides, countMap);

    res.json({
      month,
      days,
      summary,
      upcoming: upcoming.map((u) => ({ date: u.date, reason: u.reason })),
    });
  } catch (e) {
    next(e);
  }
});

// Open or close one date. Opening a normal day or closing a weekly off day removes the override.
router.put('/calendar/day', async (req, res, next) => {
  try {
    const { date, open, reason } = z.object({
      date: z.string().refine(isValidDate, 'Invalid date'),
      open: z.boolean(),
      reason: z.string().trim().max(80).default(''),
    }).parse(req.body);

    const settings = await getSettings();
    const normallyOpen = !settings.closedDays.includes(weekdayOf(date));

    if (open === normallyOpen) {
      await DateOverride.deleteOne({ date });
    } else {
      await DateOverride.updateOne(
        { date },
        { type: open ? 'open' : 'closed', reason },
        { upsert: true }
      );
    }

    const override = await DateOverride.findOne({ date });
    const status = dayStatus(date, settings.closedDays, override);
    const bookings = await Booking.countDocuments({ date, status: { $ne: 'cancelled' } });

    res.json({ date, ...status, bookings });
  } catch (e) {
    next(e);
  }
});

// Get the current business settings.
router.get('/settings', async (req, res, next) => {
  try {
    res.json(await getSettings());
  } catch (e) {
    next(e);
  }
});

// Update opening hours, slot duration, and weekly closing days.
router.put('/settings', async (req, res, next) => {
  try {
    const data = z.object({
      openTime: z.string(),
      closeTime: z.string(),
      slotLengthMins: z.coerce.number().int().min(15),
      closedDays: z.array(z.number().int().min(0).max(6)),
    }).parse(req.body);

    const settings = await getSettings();

    res.json(await Settings.findByIdAndUpdate(settings._id, data, { new: true }));
  } catch (e) {
    next(e);
  }
});

export default router;