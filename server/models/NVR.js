const mongoose = require('mongoose');

const nvrSchema = new mongoose.Schema({
  name: { type: String, required: true },
  ipAddress: { type: String, required: true },
  status: { type: String, enum: ['online', 'offline', 'warning'], default: 'online' },
  totalChannels: { type: Number, default: 16 },
  activeChannels: { type: Number, default: 0 },
  storageTotal: { type: Number, default: 4000 },
  storageUsed: { type: Number, default: 0 },
  cpuUsage: { type: Number, default: 0 },
  ramUsage: { type: Number, default: 0 },
  temperature: { type: Number, default: 35 },
  uptime: { type: String, default: '0d 0h' },
  firmware: { type: String, default: 'v4.2.1' },
  lastChecked: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('NVR', nvrSchema);
