const express = require('express');
const Camera = require('../models/Camera');
const Alert = require('../models/Alert');
const NVR = require('../models/NVR');
const History = require('../models/History');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/stats', protect, async (req, res) => {
  try {
    const [cameras, alerts, nvrs, users] = await Promise.all([
      Camera.find().lean(),
      Alert.find().lean(),
      NVR.find().lean(),
      User.countDocuments(),
    ]);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const onlineCameras = cameras.filter(c => c.status === 'online').length;
    const offlineCameras = cameras.filter(c => c.status === 'offline').length;
    const maintenanceCameras = cameras.filter(c => c.status === 'maintenance').length;
    const recordingCameras = cameras.filter(c => c.recording).length;

    const unresolvedAlerts = alerts.filter(a => !a.isResolved).length;
    const criticalAlerts = alerts.filter(a => a.severity === 'critical' && !a.isResolved).length;
    const todayAlerts = alerts.filter(a => new Date(a.createdAt) >= today).length;

    const totalStorage = nvrs.reduce((sum, n) => sum + n.storageTotal, 0);
    const usedStorage = nvrs.reduce((sum, n) => sum + n.storageUsed, 0);
    const onlineNvrs = nvrs.filter(n => n.status === 'online').length;
    const avgCpu = nvrs.length ? Math.round(nvrs.reduce((s, n) => s + n.cpuUsage, 0) / nvrs.length) : 0;
    const avgRam = nvrs.length ? Math.round(nvrs.reduce((s, n) => s + n.ramUsage, 0) / nvrs.length) : 0;

    const recentAlerts = await Alert.find({ isResolved: false })
      .populate('camera', 'name location')
      .sort('-createdAt')
      .limit(5)
      .lean();

    res.json({
      cameras: { total: cameras.length, online: onlineCameras, offline: offlineCameras, maintenance: maintenanceCameras, recording: recordingCameras },
      alerts: { total: alerts.length, unresolved: unresolvedAlerts, critical: criticalAlerts, today: todayAlerts },
      nvr: { total: nvrs.length, online: onlineNvrs, totalStorage, usedStorage, avgCpu, avgRam },
      users,
      recentAlerts,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
