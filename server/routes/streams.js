const express = require('express');
const Camera = require('../models/Camera');
const streamManager = require('../services/StreamManager');
const { protect } = require('../middleware/auth');

const router = express.Router();

const BASE_PORT = 9000;

function getPort(index) {
  return BASE_PORT + index;
}

router.post('/:cameraId/start', protect, async (req, res) => {
  try {
    const camera = await Camera.findById(req.params.cameraId);
    if (!camera) return res.status(404).json({ message: 'Camera not found' });

    if (streamManager.isStreaming(camera._id.toString())) {
      const existing = streamManager.streams.get(camera._id.toString());
      return res.json({
        message: 'Stream already running',
        streamUrl: `http://localhost:${existing.httpPort}/stream`,
      });
    }

    const inputUrl = camera.streamUrl || `rtsp://${camera.ipAddress}:${camera.port}/stream`;
    const activeStreams = streamManager.getActiveStreams();
    const httpPort = getPort(activeStreams.length);

    try {
      streamManager.startStream(camera._id.toString(), inputUrl, httpPort);
    } catch (err) {
      return res.status(500).json({ message: err.message });
    }

    camera.status = 'online';
    await camera.save();

    res.json({
      message: 'Stream started',
      streamUrl: `http://localhost:${httpPort}/stream`,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/test/:cameraId', protect, async (req, res) => {
  try {
    const camera = await Camera.findById(req.params.cameraId);
    if (!camera) return res.status(404).json({ message: 'Camera not found' });

    if (streamManager.isStreaming(camera._id.toString())) {
      streamManager.stopStream(camera._id.toString());
    }

    const activeStreams = streamManager.getActiveStreams();
    const httpPort = getPort(activeStreams.length);

    try {
      streamManager.startTestStream(camera._id.toString(), httpPort);
    } catch (err) {
      return res.status(500).json({ message: err.message });
    }

    res.json({
      message: 'Test stream started',
      streamUrl: `http://localhost:${httpPort}/stream`,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/:cameraId/stop', protect, async (req, res) => {
  try {
    streamManager.stopStream(req.params.cameraId);
    res.json({ message: 'Stream stopped' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/active', protect, (req, res) => {
  const streams = streamManager.getActiveStreams().map((s) => ({
    cameraId: s.cameraId,
    streamUrl: `http://localhost:${s.httpPort}/stream`,
  }));
  res.json(streams);
});

module.exports = router;
