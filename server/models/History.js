const mongoose = require('mongoose');

const historySchema = new mongoose.Schema({
  camera: { type: mongoose.Schema.Types.ObjectId, ref: 'Camera', required: true },
  event: { type: String, enum: ['motion', 'recording', 'alert', 'snapshot', 'connection', 'maintenance'], required: true },
  description: { type: String, required: true },
  duration: { type: Number, default: 0 },
  thumbnail: { type: String, default: '' },
  videoUrl: { type: String, default: '' },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('History', historySchema);
