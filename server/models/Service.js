import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    durationMins: {
      type: Number,
      default: 30,
    },
    icon: {
      type: String,
      default: '✨',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Keep inactive services in the database so existing bookings remain intact.
export default mongoose.model('Service', serviceSchema);
