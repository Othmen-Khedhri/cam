const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Camera = require('./models/Camera');
const Alert = require('./models/Alert');
const Notification = require('./models/Notification');
const NVR = require('./models/NVR');
const History = require('./models/History');

dotenv.config();

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    await Promise.all([
      User.deleteMany(),
      Camera.deleteMany(),
      Alert.deleteMany(),
      Notification.deleteMany(),
      NVR.deleteMany(),
      History.deleteMany(),
    ]);

    const admin = await User.create({
      name: 'Admin Principal',
      email: 'admin@camera.com',
      password: 'admin123',
      role: 'admin',
    });

    const user1 = await User.create({
      name: 'Mohamed Khedir',
      email: 'user@camera.com',
      password: 'user123',
      role: 'user',
    });

    const user2 = await User.create({
      name: 'Sara Benali',
      email: 'sara@camera.com',
      password: 'user123',
      role: 'user',
    });

    const cameras = await Camera.insertMany([
      { name: 'CAM-001 Entrance', location: 'Main Entrance', ipAddress: '192.168.1.101', status: 'online', type: 'dome', resolution: '4K', recording: true, zone: 'Zone A', brand: 'Hikvision', model: 'DS-2CD2185FWD-I', macAddress: 'AA:BB:CC:11:22:01', firmware: 'v5.7.1', codec: 'H.265', fps: 30, nightVision: true, motionDetection: true, audioEnabled: true, ptzSupport: false, storageType: 'nvr', installDate: new Date('2024-03-15'), lastMaintenance: new Date('2026-05-10'), notes: 'Primary entrance camera, covers main door and visitor area', addedBy: admin._id },
      { name: 'CAM-002 Parking', location: 'Parking Lot A', ipAddress: '192.168.1.102', status: 'online', type: 'bullet', resolution: '1080p', recording: true, zone: 'Zone B', brand: 'Dahua', model: 'IPC-HFW2831T-ZAS', macAddress: 'AA:BB:CC:11:22:02', firmware: 'v2.820.0', codec: 'H.264', fps: 25, nightVision: true, motionDetection: true, audioEnabled: false, ptzSupport: false, storageType: 'nvr', installDate: new Date('2024-06-20'), lastMaintenance: new Date('2026-04-22'), notes: 'Weatherproof IP67, covers 50 parking spots', addedBy: admin._id },
      { name: 'CAM-003 Lobby', location: 'Main Lobby', ipAddress: '192.168.1.103', status: 'online', type: 'ptz', resolution: '4K', recording: true, zone: 'Zone A', brand: 'Hikvision', model: 'DS-2DE4A425IW-DE', macAddress: 'AA:BB:CC:11:22:03', firmware: 'v5.7.3', codec: 'H.265', fps: 30, nightVision: true, motionDetection: true, audioEnabled: true, ptzSupport: true, storageType: 'nvr', installDate: new Date('2024-03-15'), lastMaintenance: new Date('2026-06-01'), notes: '25x optical zoom, 360° pan, auto-tracking enabled', addedBy: admin._id },
      { name: 'CAM-004 Server Room', location: 'Server Room B2', ipAddress: '192.168.1.104', status: 'online', type: 'indoor', resolution: '1080p', recording: true, zone: 'Zone C', brand: 'Reolink', model: 'RLC-510A', macAddress: 'AA:BB:CC:11:22:04', firmware: 'v3.0.0.183', codec: 'H.264', fps: 30, nightVision: true, motionDetection: true, audioEnabled: true, ptzSupport: false, storageType: 'nvr', installDate: new Date('2025-01-10'), lastMaintenance: new Date('2026-06-15'), notes: 'Temperature monitoring zone, alerts on person detection', addedBy: admin._id },
      { name: 'CAM-005 Back Exit', location: 'Emergency Exit', ipAddress: '192.168.1.105', status: 'offline', type: 'bullet', resolution: '720p', recording: false, zone: 'Zone D', brand: 'Dahua', model: 'IPC-HFW1230S', macAddress: 'AA:BB:CC:11:22:05', firmware: 'v2.680.0', codec: 'H.264', fps: 20, nightVision: true, motionDetection: true, audioEnabled: false, ptzSupport: false, storageType: 'sd_card', installDate: new Date('2023-11-05'), lastMaintenance: new Date('2025-12-18'), notes: 'Needs replacement - frequent disconnections, aging hardware', addedBy: admin._id },
      { name: 'CAM-006 Warehouse', location: 'Warehouse East', ipAddress: '192.168.1.106', status: 'online', type: 'outdoor', resolution: '1080p', recording: true, zone: 'Zone E', brand: 'Hikvision', model: 'DS-2CD2T47G2-L', macAddress: 'AA:BB:CC:11:22:06', firmware: 'v5.7.2', codec: 'H.265', fps: 25, nightVision: true, motionDetection: true, audioEnabled: false, ptzSupport: false, storageType: 'nvr', installDate: new Date('2024-09-01'), lastMaintenance: new Date('2026-03-30'), notes: 'ColorVu model - full color night vision, covers loading dock', addedBy: admin._id },
      { name: 'CAM-007 Rooftop', location: 'Rooftop Access', ipAddress: '192.168.1.107', status: 'maintenance', type: 'ptz', resolution: '4K', recording: false, zone: 'Zone F', brand: 'Axis', model: 'P5676-LE', macAddress: 'AA:BB:CC:11:22:07', firmware: 'v11.8.64', codec: 'H.265', fps: 30, nightVision: true, motionDetection: true, audioEnabled: true, ptzSupport: true, storageType: 'nvr', installDate: new Date('2024-07-12'), lastMaintenance: new Date('2026-06-25'), notes: 'Under maintenance - motor recalibration needed, scheduled for next week', addedBy: admin._id },
      { name: 'CAM-008 Reception', location: 'Reception Desk', ipAddress: '192.168.1.108', status: 'online', type: 'dome', resolution: '1080p', recording: true, zone: 'Zone A', brand: 'Reolink', model: 'RLC-842A', macAddress: 'AA:BB:CC:11:22:08', firmware: 'v3.0.0.250', codec: 'H.264', fps: 25, nightVision: false, motionDetection: true, audioEnabled: true, ptzSupport: false, storageType: 'nvr', installDate: new Date('2025-02-20'), lastMaintenance: new Date('2026-05-28'), notes: 'Indoor use only, covers reception and waiting area', addedBy: admin._id },
    ]);

    const alertTypes = ['motion', 'intrusion', 'offline', 'tampering', 'fire', 'loitering'];
    const severities = ['low', 'medium', 'high', 'critical'];
    const alertMessages = {
      motion: 'Motion detected in restricted area',
      intrusion: 'Unauthorized access detected',
      offline: 'Camera went offline unexpectedly',
      tampering: 'Camera tampering detected',
      fire: 'Smoke/fire detected in area',
      loitering: 'Suspicious loitering detected',
    };

    const alerts = [];
    for (let i = 0; i < 25; i++) {
      const type = alertTypes[i % alertTypes.length];
      alerts.push({
        camera: cameras[i % cameras.length]._id,
        type,
        severity: severities[i % severities.length],
        message: alertMessages[type],
        isRead: i > 10,
        isResolved: i > 15,
        createdAt: new Date(Date.now() - i * 3600000),
      });
    }
    await Alert.insertMany(alerts);

    const notifTypes = ['alert', 'system', 'info', 'warning'];
    const notifMessages = [
      { title: 'Motion Alert', message: 'Motion detected at Main Entrance' },
      { title: 'System Update', message: 'NVR firmware update available' },
      { title: 'Camera Online', message: 'CAM-005 Back Exit is back online' },
      { title: 'Storage Warning', message: 'NVR storage reaching 90% capacity' },
      { title: 'New User', message: 'New user account created: Sara Benali' },
      { title: 'Intrusion Alert', message: 'Unauthorized access at Warehouse East' },
      { title: 'Maintenance Due', message: 'CAM-007 scheduled maintenance completed' },
      { title: 'Recording Started', message: 'Recording resumed on CAM-005' },
    ];

    const notifications = [];
    for (const user of [admin, user1, user2]) {
      for (let i = 0; i < notifMessages.length; i++) {
        notifications.push({
          user: user._id,
          ...notifMessages[i],
          type: notifTypes[i % notifTypes.length],
          isRead: i > 4,
          createdAt: new Date(Date.now() - i * 7200000),
        });
      }
    }
    await Notification.insertMany(notifications);

    await NVR.insertMany([
      { name: 'NVR-Main', ipAddress: '192.168.1.200', status: 'online', totalChannels: 16, activeChannels: 6, storageTotal: 8000, storageUsed: 5200, cpuUsage: 45, ramUsage: 62, temperature: 38, uptime: '45d 12h', firmware: 'v4.2.1' },
      { name: 'NVR-Backup', ipAddress: '192.168.1.201', status: 'online', totalChannels: 8, activeChannels: 2, storageTotal: 4000, storageUsed: 1800, cpuUsage: 22, ramUsage: 35, temperature: 34, uptime: '30d 8h', firmware: 'v4.2.0' },
      { name: 'NVR-Remote', ipAddress: '10.0.0.50', status: 'warning', totalChannels: 16, activeChannels: 8, storageTotal: 16000, storageUsed: 14200, cpuUsage: 78, ramUsage: 85, temperature: 52, uptime: '12d 3h', firmware: 'v4.1.8' },
    ]);

    const events = ['motion', 'recording', 'alert', 'snapshot', 'connection', 'maintenance'];
    const historyEntries = [];
    for (let i = 0; i < 50; i++) {
      const event = events[i % events.length];
      historyEntries.push({
        camera: cameras[i % cameras.length]._id,
        event,
        description: `${event.charAt(0).toUpperCase() + event.slice(1)} event on ${cameras[i % cameras.length].name}`,
        duration: Math.floor(Math.random() * 300),
        user: i % 3 === 0 ? admin._id : user1._id,
        createdAt: new Date(Date.now() - i * 1800000),
      });
    }
    await History.insertMany(historyEntries);

    console.log('Database seeded successfully!');
    console.log('Admin: admin@camera.com / admin123');
    console.log('User: user@camera.com / user123');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDB();
