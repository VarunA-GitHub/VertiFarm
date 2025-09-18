const express = require('express');
const { db, admin } = require('../firebase');
const router = express.Router();
const { getFirestore } = require('firebase-admin/firestore');

// POST /api/sensors (auth required)
router.post('/', async (req, res) => {
  const { temperature, humidity, lightIntensity, soilMoisture } = req.body;
  try {
    const sensorData = {
      userId: req.user.uid,
      temperature,
      humidity,
      lightIntensity,
      soilMoisture,
      timestamp: admin.firestore.FieldValue.serverTimestamp()
    };

    const docRef = await db.collection('sensorData').add(sensorData);
    res.json({ id: docRef.id, ...sensorData });
  } catch (err) {
    console.error('Error saving sensor data:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/sensors (auth required)
router.get('/', async (req, res) => {
  try {
    const snapshot = await db.collection('sensorData')
      .where('userId', '==', req.user.uid)
      .orderBy('timestamp', 'desc')
      .limit(10)
      .get();

    const data = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    res.json(data);
  } catch (err) {
    console.error('Error fetching sensor data:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/sensors/dummy (public)
router.get('/dummy', (req, res) => {
  res.json({
    temperature: 24.5,
    humidity: 60,
    lightIntensity: 350,
    soilMoisture: 40,
    timestamp: new Date()
  });
});

// Example: GET all sensors from Firestore
router.get('/firebase', async (req, res) => {
  try {
    const snapshot = await db.collection('sensors').get();
    const sensors = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(sensors);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/sensors/history?towerId=...&start=...&end=...
router.get('/history', async (req, res) => {
  const { towerId, start, end } = req.query;
  if (!towerId || !start || !end) {
    return res.status(400).json({ error: 'Missing parameters' });
  }

  try {
    const readingsRef = db.collection('sensor_readings')
      .where('towerId', '==', towerId)
      .where('timestamp', '>=', Number(start))
      .where('timestamp', '<=', Number(end));

    const snapshot = await readingsRef.get();
    const temperature = [];
    const humidity = [];
    const soilMoisture = [];
    const light = [];

    snapshot.forEach(doc => {
      const data = doc.data();
      temperature.push({ time: data.timestamp, value: data.temp });
      humidity.push({ time: data.timestamp, value: data.humidity });
      soilMoisture.push({ time: data.timestamp, value: Array.isArray(data.moisture) ? data.moisture[0] : data.soilMoisture });
      light.push({ time: data.timestamp, value: data.light });
    });

    res.json({ temperature, humidity, soilMoisture, light });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch sensor history' });
  }
});

module.exports = router; 