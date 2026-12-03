import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema({
  openTime: { type: String, default: '10:00' },
  closeTime: { type: String, default: '19:00' },
  slotLengthMins: { type: Number, default: 60 },
  closedDays: { type: [Number], default: [0] }, // 0 = Sunday
});

const Settings = mongoose.model('Settings', settingsSchema);

// Return existing business settings or create default settings on first use.
export async function getSettings() {
  return (await Settings.findOne()) || (await Settings.create({}));
}

export default Settings;
