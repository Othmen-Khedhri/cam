const mongoose = require('mongoose');

const cameraSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String, required: true },
  ipAddress: { type: String, required: true },
  port: { type: Number, default: 554 },
  status: { type: String, enum: ['online', 'offline', 'maintenance'], default: 'online' },
  type: { type: String, enum: ['indoor', 'outdoor', 'ptz', 'dome', 'bullet'], default: 'dome' },
  resolution: { type: String, default: '1080p' },
  recording: { type: Boolean, default: true },
  streamUrl: { type: String, default: '' },
  thumbnail: { type: String, default: '' },
  zone: { type: String, default: 'Zone A' },
  brand: { type: String, default: '' },
  model: { type: String, default: '' },
  macAddress: { type: String, default: '' },
  firmware: { type: String, default: '' },
  codec: { type: String, default: 'H.264' },
  fps: { type: Number, default: 30 },
  nightVision: { type: Boolean, default: false },
  motionDetection: { type: Boolean, default: true },
  audioEnabled: { type: Boolean, default: false },
  ptzSupport: { type: Boolean, default: false },
  storageType: { type: String, enum: ['nvr', 'sd_card', 'cloud', 'none'], default: 'nvr' },
  installDate: { type: Date },
  lastMaintenance: { type: Date },
  notes: { type: String, default: '' },
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Camera', cameraSchema);
