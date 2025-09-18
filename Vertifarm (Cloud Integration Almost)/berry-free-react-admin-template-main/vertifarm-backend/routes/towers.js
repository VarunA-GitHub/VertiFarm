const express = require('express');
const { db, admin } = require('../firebase');
const router = express.Router();
const { getDatabase } = require('firebase-admin/database');
const { getFirestore } = require('firebase-admin/firestore');
const rtdb = getDatabase();
const dbFirestore = getFirestore();
const crypto = require('crypto');

// Create a new tower in both Firestore and RTDB
router.post('/', async (req, res) => {
  try {
    const { name, esp32_id, pot_count } = req.body;
    const userId = req.user.uid;
    // 1. Generate 6-digit OTP
    const otp = (Math.floor(100000 + Math.random() * 900000)).toString();
    const expires_at = Date.now() + 10 * 60 * 1000; // 10 minutes
    // 2. Create tower in Firestore
    const tower = { name, esp32_id, pot_count, owner: userId, createdAt: admin.firestore.FieldValue.serverTimestamp() };
    const docRef = await db.collection('towers').add(tower);
    // 3. Add tower name to user's towers array
    const userRef = db.collection('users').doc(userId);
    await userRef.update({ towers: admin.firestore.FieldValue.arrayUnion(name) });
    // 4. Create tower in RTDB
    let rtdbKey = 'tower_' + name.toLowerCase().replace(/[^a-z0-9]/g, '_');
    const rtdb = require('firebase-admin').database();
    let uniqueKey = rtdbKey, i = 1;
    while ((await rtdb.ref(`/towers/${uniqueKey}`).get()).exists()) {
      uniqueKey = rtdbKey + '_' + i;
      i++;
    }
    await rtdb.ref(`/towers/${uniqueKey}`).set({
      esp32_id: esp32_id || '',
      last_update: Date.now(),
      owner: userId,
      pot_count,
      sensors: {
        humidity: 0,
        light: 0,
        moisture: Array(pot_count).fill(0),
        ph: 0,
        temp: 0
      },
      watering_command: Array(pot_count).fill(false),
      thresholds: {
        min: Array(pot_count).fill(30),
        max: Array(pot_count).fill(70)
      },
      last_watered: Array(pot_count).fill(0)
    });
    // 5. Create pairing_otp document in Firestore
    await db.collection('pairing_otps').add({
      otp,
      tower_id: uniqueKey,
      user_id: userId,
      esp32_id,
      created_at: admin.firestore.FieldValue.serverTimestamp(),
      expires_at
    });
    res.json({ id: docRef.id, ...tower, rtdbKey: uniqueKey, otp });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all towers for the user
router.get('/', async (req, res) => {
  try {
    const snapshot = await db.collection('towers').where('owner', '==', req.user.uid).get();
    const towers = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(towers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/towers/:towerId/status
router.get('/:towerId/status', async (req, res) => {
  const { towerId } = req.params;
  try {
    const ref = rtdb.ref(`/towers/${towerId}`);
    const snapshot = await ref.get();
    if (!snapshot.exists()) {
      return res.status(404).json({ error: 'Tower not found' });
    }
    res.json(snapshot.val());
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch tower status' });
  }
});

// POST /api/towers/:towerId/water
router.post('/:towerId/water', async (req, res) => {
  const { towerId } = req.params;
  const { potIndex, watering } = req.body;
  try {
    const ref = rtdb.ref(`/towers/${towerId}/watering_command`);
    const snapshot = await ref.get();
    let commands = snapshot.exists() ? snapshot.val() : [];
    if (typeof potIndex === 'number') {
      commands[potIndex] = watering;
    } else {
      commands = commands.map(() => watering);
    }
    await ref.set(commands);
    res.json({ success: true, watering_command: commands });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update watering command' });
  }
});

// GET /api/towers/:towerId/logs
router.get('/:towerId/logs', async (req, res) => {
  const { towerId } = req.params;
  try {
    const wateringSnapshot = await dbFirestore.collection('watering_logs')
      .where('towerId', '==', towerId)
      .orderBy('timestamp', 'desc')
      .limit(100)
      .get();
    const wateringEvents = wateringSnapshot.docs.map(doc => doc.data());
    const alertsSnapshot = await dbFirestore.collection('alerts')
      .where('towerId', '==', towerId)
      .orderBy('timestamp', 'desc')
      .limit(100)
      .get();
    const alerts = alertsSnapshot.docs.map(doc => doc.data());
    res.json({ wateringEvents, alerts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch logs' });
  }
});

// PUT /api/towers/:towerId/thresholds
router.put('/:towerId/thresholds', async (req, res) => {
  const { towerId } = req.params;
  const { min, max } = req.body;
  try {
    await rtdb.ref(`/towers/${towerId}/thresholds`).set({ min, max });
    res.status(200).json({ message: 'Thresholds updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update thresholds', details: error.message });
  }
});

// Helper to find RTDB key by Firestore tower name
async function findRtdbKeyByName(name) {
  const rtdb = require('firebase-admin').database();
  let rtdbKey = 'tower_' + name.toLowerCase().replace(/[^a-z0-9]/g, '_');
  let uniqueKey = rtdbKey, i = 1;
  while ((await rtdb.ref(`/towers/${uniqueKey}`).get()).exists()) {
    const snap = await rtdb.ref(`/towers/${uniqueKey}`).get();
    if (snap.exists() && snap.val().name === name) return uniqueKey;
    uniqueKey = rtdbKey + '_' + i;
    i++;
  }
  return null;
}

// PUT /api/towers/:towerId
router.put('/:towerId', async (req, res) => {
  const { towerId } = req.params;
  const updates = req.body;
  try {
    // Update Firestore
    await db.collection('towers').doc(towerId).update(updates);
    // Update RTDB
    if (updates.name) {
      const rtdbKey = await findRtdbKeyByName(updates.name);
      if (rtdbKey) {
        const rtdb = require('firebase-admin').database();
        await rtdb.ref(`/towers/${rtdbKey}`).update(updates);
      }
    }
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update tower' });
  }
});

// DELETE /api/towers/:towerId
router.delete('/:towerId', async (req, res) => {
  const { towerId } = req.params;
  try {
    // Get tower name from Firestore
    const doc = await db.collection('towers').doc(towerId).get();
    if (!doc.exists) return res.status(404).json({ error: 'Tower not found' });
    const { name } = doc.data();
    // Delete from Firestore
    await db.collection('towers').doc(towerId).delete();
    // Delete from RTDB
    const rtdbKey = await findRtdbKeyByName(name);
    if (rtdbKey) {
      const rtdb = require('firebase-admin').database();
      await rtdb.ref(`/towers/${rtdbKey}`).remove();
    }
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete tower' });
  }
});

module.exports = router;