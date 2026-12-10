import mongoose from 'mongoose';

// A special date set by the admin that overrides the normal weekly schedule.
// type 'closed' = closed even if it is normally a working day.
// type 'open' = open even if it is normally a weekly off day.
const dateOverrideSchema = new mongoose.Schema(
  {
    date: { type: String, required: true, unique: true },
    type: { type: String, enum: ['closed', 'open'], required: true },
    reason: { type: String, default: '', maxlength: 80 },
  },
  { timestamps: true }
);

export default mongoose.model('DateOverride', dateOverrideSchema);