const express = require('express');
const NVR = require('../models/NVR');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/stats/overview', protect, async (req, res) => {
  try {
    const nvrs = await NVR.find();
    const totalStorage = nvrs.reduce((sum, n) => sum + n.storageTotal, 0);
    const usedStorage = nvrs.reduce((sum, n) => sum + n.storageUsed, 0);
    const online = nvrs.filter(n => n.status === 'online').length;
    const avgCpu = nvrs.length ? nvrs.reduce((sum, n) => sum + n.cpuUsage, 0) / nvrs.length : 0;
    const avgRam = nvrs.length ? nvrs.reduce((sum, n) => sum + n.ramUsage, 0) / nvrs.length : 0;
    res.json({ total: nvrs.length, online, totalStorage, usedStorage, avgCpu: Math.round(avgCpu), avgRam: Math.round(avgRam) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/', protect, async (req, res) => {
  try {
    const nvrs = await NVR.find().sort('-createdAt');
    res.json(nvrs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const nvr = await NVR.findById(req.params.id);
    if (!nvr) return res.status(404).json({ message: 'NVR not found' });
    res.json(nvr);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const nvr = await NVR.create(req.body);
    res.status(201).json(nvr);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const nvr = await NVR.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!nvr) return res.status(404).json({ message: 'NVR not found' });
    res.json(nvr);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const nvr = await NVR.findByIdAndDelete(req.params.id);
    if (!nvr) return res.status(404).json({ message: 'NVR not found' });
    res.json({ message: 'NVR deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
