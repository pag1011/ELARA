import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

import User from './models/User.js';
import Service from './models/Service.js';
import Booking from './models/Booking.js';
import Settings from './models/Settings.js';
import DateOverride from './models/DateOverride.js';

import { nowIST, addDays } from './utils/dates.js';

// Connect to the configured ELARA database.
await mongoose.connect(process.env.MONGO_URI);

// Clear existing demo data before creating a fresh dataset.
await Promise.all([
  User.deleteMany(),
  Service.deleteMany(),
  Booking.deleteMany(),
  Settings.deleteMany(),
  DateOverride.deleteMany(),
]);

await Settings.create({});

// One sample holiday so the admin calendar looks alive in the demo.
await DateOverride.create({
  date: addDays(nowIST().date, 12),
  type: 'closed',
  reason: 'Maintenance day',
});

// Create demo admin and customer accounts with hashed passwords.
const [admin, customer] = await User.create([
  {
    name: 'Demo Admin',
    email: 'admin@elara.com',
    password: await bcrypt.hash('Admin@123', 10),
    role: 'admin',
    isDemo: true,
  },
  {
    name: 'Demo Customer',
    email: 'customer@elara.com',
    password: await bcrypt.hash('Demo@123', 10),
    isDemo: true,
  },
]);

// Add sample services to the ELARA database.
const services = await Service.create([
  {
    name: 'Haircut and Styling',
    description: 'Precision cut with a wash and blow-dry.',
    price: 499,
    durationMins: 45,
    icon: '✂️',
  },
  {
    name: 'Hair Spa',
    description: 'Deep conditioning treatment for smooth, shiny hair.',
    price: 999,
    durationMins: 60,
    icon: '💆',
  },
  {
    name: 'Classic Facial',
    description: 'Cleansing, exfoliation and a glow-boosting mask.',
    price: 1299,
    durationMins: 60,
    icon: '✨',
  },
  {
    name: 'Manicure',
    description: 'Nail shaping, cuticle care and polish.',
    price: 599,
    durationMins: 40,
    icon: '💅',
  },
  {
    name: 'Bridal Makeup',
    description: 'Full bridal look with a trial consultation.',
    price: 4999,
    durationMins: 120,
    icon: '👰',
  },
  {
    name: 'Beard Trim',
    description: 'Clean shaping and a hot towel finish.',
    price: 199,
    durationMins: 20,
    icon: '🧔',
  },
]);

const today = nowIST().date;
const times = ['10:00', '12:00', '15:00', '17:00'];
const bookings = [];

// Generate completed bookings for the previous ten days.
for (let d = 10; d >= 1; d--) {
  const count = 1 + (d % 4);

  for (let i = 0; i < count; i++) {
    const service = services[(d + i) % services.length];

    bookings.push({
      user: customer._id,
      service: service._id,
      date: addDays(today, -d),
      startTime: times[i],
      price: service.price,
      status: 'completed',
    });
  }
}

// Add three upcoming confirmed bookings for dashboard testing.
for (let d = 1; d <= 3; d++) {
  const service = services[d % services.length];

  bookings.push({
    user: customer._id,
    service: service._id,
    date: addDays(today, d),
    startTime: times[d % 4],
    price: service.price,
    status: 'confirmed',
  });
}

await Booking.create(bookings);

console.log('ELARA seed completed successfully.');
console.log('Admin: admin@elara.com / Admin@123');
console.log('Customer: customer@elara.com / Demo@123');

await mongoose.disconnect();
