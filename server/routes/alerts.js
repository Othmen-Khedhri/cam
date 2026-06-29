const express = require('express');
const Alert = require('../models/Alert');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const { severity, type, resolved } = req.query;
    const filter = {};
    if (severity) filter.severity = severity;
    if (type) filter.type = type;
    if (resolved !== undefined) filter.isResolved = resolved === 'true';
    const alerts = await Alert.find(filter).populate('camera', 'name location').sort('-createdAt');
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id/resolve', protect, adminOnly, async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(
      req.params.id,
      { isResolved: true, resolvedBy: req.user._id, resolvedAt: new Date() },
      { new: true }
    ).populate('camera', 'name location');
    if (!alert) return res.status(404).json({ message: 'Alert not found' });
    res.json(alert);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id/read', protect, async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(req.params.id, { isRead: true }, { new: true });
    if (!alert) return res.status(404).json({ message: 'Alert not found' });
    res.json(alert);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/stats', protect, async (req, res) => {
  try {
    const total = await Alert.countDocuments();
    const unresolved = await Alert.countDocuments({ isResolved: false });
    const critical = await Alert.countDocuments({ severity: 'critical', isResolved: false });
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayCount = await Alert.countDocuments({ createdAt: { $gte: today } });
    res.json({ total, unresolved, critical, todayCount });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
