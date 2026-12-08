import { Router } from 'express';
import { z } from 'zod';
import Service from '../models/Service.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

const schema = z.object({
  name: z.string().min(2),
  description: z.string().default(''),
  price: z.coerce.number().min(0),
  durationMins: z.coerce.number().int().min(5).default(30),
  icon: z.string().default('✨'),
  isActive: z.boolean().optional(),
});

// Return all active services for customers.
router.get('/', async (req, res, next) => {
  try {
    res.json(await Service.find({ isActive: true }).sort({ createdAt: 1 }));
  } catch (e) {
    next(e);
  }
});

// Admin only: all services, including hidden ones (must stay above '/:id').
router.get('/all', protect, adminOnly, async (req, res, next) => {
  try {
    res.json(await Service.find().sort({ createdAt: 1 }));
  } catch (e) {
    next(e);
  }
});

// Return details of a specific active service.
router.get('/:id', async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service || !service.isActive) {
      return res.status(404).json({ message: 'Service not found' });
    }

    res.json(service);
  } catch (e) {
    next(e);
  }
});

// Only admins can create services.
router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    res.status(201).json(await Service.create(schema.parse(req.body)));
  } catch (e) {
    next(e);
  }
});

// Update an existing service (also used to hide or show it).
router.put('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const service = await Service.findByIdAndUpdate(
      req.params.id,
      schema.partial().parse(req.body),
      { new: true }
    );

    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    res.json(service);
  } catch (e) {
    next(e);
  }
});

// Hide a service without breaking its existing bookings.
router.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    await Service.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

export default router;