const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  camera: { type: mongoose.Schema.Types.ObjectId, ref: 'Camera', required: true },
  type: { type: String, enum: ['motion', 'intrusion', 'offline', 'tampering', 'fire', 'loitering'], required: true },
  severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  message: { type: String, required: true },
  isRead: { type: Boolean, default: false },
  isResolved: { type: Boolean, default: false },
  resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  resolvedAt: { type: Date },
  snapshot: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Alert', alertSchema);
