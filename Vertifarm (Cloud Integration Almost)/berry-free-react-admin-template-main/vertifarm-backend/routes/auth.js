const express = require('express');
const { db, admin } = require('../firebase');
const router = express.Router();

// Register new user
router.post('/register', async (req, res) => {
    try {
        const { email, password, name } = req.body;

        // Create user in Firebase Auth
        const userRecord = await admin.auth().createUser({
            email,
            password,
            displayName: name
        });

        // Create user document in Firestore
        await db.collection('users').doc(userRecord.uid).set({
            email,
            name,
            created_at: admin.firestore.FieldValue.serverTimestamp()
        });

        // Generate custom token
        const customToken = await admin.auth().createCustomToken(userRecord.uid);

        res.json({
            success: true,
            message: 'User registered successfully',
            token: customToken
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(400).json({
            error: error.message || 'Registration failed'
        });
    }
});

// Login user
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Verify user credentials with Firebase Auth
        const userRecord = await admin.auth().getUserByEmail(email);

        // For demo purposes, we'll create a simple token
        // In production, you'd want to verify the password properly
        const customToken = await admin.auth().createCustomToken(userRecord.uid);

        res.json({
            success: true,
            message: 'Login successful',
            token: customToken,
            user: {
                uid: userRecord.uid,
                email: userRecord.email,
                name: userRecord.displayName
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(401).json({
            error: 'Invalid credentials'
        });
    }
});

// Get current user info
router.get('/me', async (req, res) => {
    try {
        const userDoc = await db.collection('users').doc(req.user.uid).get();
        if (!userDoc.exists) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json({
            id: userDoc.id,
            ...userDoc.data()
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router; 