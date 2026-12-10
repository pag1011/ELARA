import { Router } from 'express';
import Booking from '../models/Booking.js';
import { getSettings } from '../models/Settings.js';
import { generateSlots, toMin } from '../utils/slots.js';
import { nowIST, isValidDate } from '../utils/dates.js';
import DateOverride from '../models/DateOverride.js';
import { dayStatus } from '../utils/calendar.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const { date } = req.query;

    // Validate the requested date before checking availability.
    if (!isValidDate(date)) {
      return res.status(400).json({
        message: 'Valid date (YYYY-MM-DD) required',
      });
    }

    const settings = await getSettings();
    const now = nowIST();
    const weekday = new Date(date + 'T00:00:00Z').getUTCDay();

    // Check past dates and calendar date overrides.
    if (date < now.date) {
      return res.json({ closed: true, slots: [] });
    }

    const override = await DateOverride.findOne({ date });
    const status = dayStatus(date, settings, override);

    if (status.closed) {
      return res.json({
        closed: true,
        reason: status.reason || '',
        slots: [],
      });
    }

    // Collect already booked times for the selected date.
    const booked = await Booking.find({
      date,
      isActive: true,
    }).select('startTime');

    const taken = new Set(booked.map((booking) => booking.startTime));

    const slots = generateSlots(
      settings.openTime,
      settings.closeTime,
      settings.slotLengthMins
    ).map((time) => ({
      time,
      available:
        !taken.has(time) &&
        !(date === now.date && toMin(time) <= now.minutes),
    }));

    res.json({ closed: false, slots });
  } catch (e) {
    next(e);
  }
});

export default router;
