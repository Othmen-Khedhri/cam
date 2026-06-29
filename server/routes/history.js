const express = require('express');
const History = require('../models/History');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const { camera, event, startDate, endDate, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (camera) filter.camera = camera;
    if (event) filter.event = event;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }
    const total = await History.countDocuments(filter);
    const history = await History.find(filter)
      .populate('camera', 'name location')
      .populate('user', 'name')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    res.json({ history, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/activity/hourly', protect, async (req, res) => {
  try {
    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const pipeline = [
      { $match: { createdAt: { $gte: twentyFourHoursAgo } } },
      {
        $group: {
          _id: { hour: { $hour: '$createdAt' } },
          alerts: { $sum: { $cond: [{ $eq: ['$event', 'alert'] }, 1, 0] } },
          motion: { $sum: { $cond: [{ $eq: ['$event', 'motion'] }, 1, 0] } },
          recordings: { $sum: { $cond: [{ $eq: ['$event', 'recording'] }, 1, 0] } },
          total: { $sum: 1 },
        },
      },
      { $sort: { '_id.hour': 1 } },
    ];

    const result = await History.aggregate(pipeline);

    const hourlyData = Array.from({ length: 24 }, (_, i) => {
      const found = result.find((r) => r._id.hour === i);
      return {
        hour: `${i}:00`,
        alerts: found?.alerts || 0,
        motion: found?.motion || 0,
        recordings: found?.recordings || 0,
        total: found?.total || 0,
      };
    });

    res.json(hourlyData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
