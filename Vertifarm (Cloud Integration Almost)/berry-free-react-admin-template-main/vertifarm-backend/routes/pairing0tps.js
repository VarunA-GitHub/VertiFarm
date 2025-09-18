const express = require('express');
const { db, admin } = require('../firebase');
const router = express.Router();

// Generate OTP for device pairing
router.post('/generate', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Generate a 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Store OTP in Firestore with expiration (10 minutes)
    const otpData = {
      email,
      otp,
      user_id: req.user.uid,
      created_at: admin.firestore.FieldValue.serverTimestamp(),
      expires_at: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
      used: false
    };

    const docRef = await db.collection('pairing_otps').add(otpData);

    // In production, you would send email here
    // For demo purposes, we'll just return the OTP
    console.log(`OTP for ${email}: ${otp}`);

    res.json({
      success: true,
      message: 'OTP generated successfully',
      otp: otp, // Remove this in production
      id: docRef.id
    });
  } catch (err) {
    console.error('Error generating OTP:', err);
    res.status(500).json({ error: err.message });
  }
});

// Verify OTP for device pairing
router.post('/verify', async (req, res) => {
  const { otp, esp32_id } = req.body;
  if (!otp || !esp32_id) return res.status(400).json({ error: 'OTP and esp32_id are required' });
  try {
    // Find OTP doc
    const otpSnap = await db.collection('pairing_otps').where('otp', '==', otp).where('esp32_id', '==', esp32_id).get();
    if (otpSnap.empty) return res.status(404).json({ error: 'Invalid OTP or device' });
    const otpDoc = otpSnap.docs[0];
    const otpData = otpDoc.data();
    if (Date.now() > otpData.expires_at) return res.status(400).json({ error: 'OTP expired' });
    // Update RTDB tower node to mark as paired (optional: set a flag or just ensure esp32_id is set)
    const rtdb = require('firebase-admin').database();
    await rtdb.ref(`/towers/${otpData.tower_id}/esp32_id`).set(esp32_id);
    // Update Firestore tower doc to mark as paired (optional: set a flag or update esp32_id)
    const towerSnap = await db.collection('towers').where('name', '==', otpData.tower_id.replace('tower_', '').replace(/_/g, ' ')).get();
    if (!towerSnap.empty) {
      const towerDoc = towerSnap.docs[0];
      await db.collection('towers').doc(towerDoc.id).update({ esp32_id });
    }
    // Delete OTP doc
    await db.collection('pairing_otps').doc(otpDoc.id).delete();
    res.json({ success: true, message: 'Device paired successfully!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get paired devices for the user
router.get('/devices', async (req, res) => {
  try {
    const snapshot = await db.collection('paired_devices')
      .where('user_id', '==', req.user.uid)
      .orderBy('paired_at', 'desc')
      .get();

    const devices = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    res.json(devices);
  } catch (err) {
    console.error('Error getting devices:', err);
    res.status(500).json({ error: err.message });
  }
});

// Create a new pairing OTP (legacy endpoint)
router.post('/', async (req, res) => {
  try {
    const otpData = {
      ...req.body,
      user_id: req.user.uid,
      created_at: admin.firestore.FieldValue.serverTimestamp()
    };
    const docRef = await db.collection('pairing_otps').add(otpData);
    res.json({ id: docRef.id, ...otpData });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all OTPs for the user (legacy endpoint)
router.get('/', async (req, res) => {
  try {
    const snapshot = await db.collection('pairing_otps').where('user_id', '==', req.user.uid).get();
    const otps = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(otps);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;