const express = require('express');
const { db, admin } = require('../firebase');
const router = express.Router();
const crypto = require('crypto');

// Get current user profile
router.get('/me', async (req, res) => {
  try {
    const userDoc = await db.collection('users').doc(req.user.uid).get();
    if (!userDoc.exists) return res.status(404).json({ error: 'User not found' });
    res.json({ id: userDoc.id, ...userDoc.data() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update current user profile
router.put('/me', async (req, res) => {
  try {
    await db.collection('users').doc(req.user.uid).set(req.body, { merge: true });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Request account deletion (send deletion link)
router.post('/request-delete', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required' });
  try {
    // Find user by email
    const userSnap = await db.collection('users').where('email', '==', email).get();
    if (userSnap.empty) return res.status(404).json({ error: 'User not found' });
    const userDoc = userSnap.docs[0];
    const userId = userDoc.id;
    // Delete Firestore user doc
    await db.collection('users').doc(userId).delete();
    // Delete Firebase Auth user
    const userRecord = await admin.auth().getUserByEmail(email);
    await admin.auth().deleteUser(userRecord.uid);
    res.json({ message: 'Account deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;