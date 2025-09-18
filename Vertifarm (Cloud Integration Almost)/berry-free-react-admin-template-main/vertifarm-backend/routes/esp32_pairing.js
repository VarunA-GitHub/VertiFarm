const express = require('express');
const { db, admin } = require('../firebase');
const router = express.Router();
const { getDatabase } = require('firebase-admin/database');
const rtdb = getDatabase();

// POST /api/esp32/pair - ESP32 pairing endpoint
router.post('/pair', async (req, res) => {
    try {
        const { esp32_id, otp } = req.body;

        if (!esp32_id || !otp) {
            return res.status(400).json({ error: 'Missing esp32_id or otp' });
        }

        // Find pairing OTP in Firestore
        const pairingSnapshot = await db.collection('pairing_otps')
            .where('otp', '==', otp)
            .where('esp32_id', '==', esp32_id)
            .where('expires_at', '>', Date.now())
            .limit(1)
            .get();

        if (pairingSnapshot.empty) {
            return res.status(400).json({ error: 'Invalid or expired OTP' });
        }

        const pairingDoc = pairingSnapshot.docs[0];
        const pairingData = pairingDoc.data();
        const towerId = pairingData.tower_id;

        // Update tower in RTDB with ESP32 ID
        await rtdb.ref(`/towers/${towerId}/esp32_id`).set(esp32_id);
        await rtdb.ref(`/towers/${towerId}/last_update`).set(Date.now());

        // Delete the used OTP
        await pairingDoc.ref.delete();

        res.json({
            success: true,
            tower_id: towerId,
            message: 'ESP32 paired successfully'
        });

    } catch (err) {
        console.error('ESP32 pairing error:', err);
        res.status(500).json({ error: 'Failed to pair ESP32' });
    }
});

// GET /api/esp32/status/:esp32_id - Get ESP32 status
router.get('/status/:esp32_id', async (req, res) => {
    try {
        const { esp32_id } = req.params;

        // Find tower with this ESP32 ID
        const towerSnapshot = await rtdb.ref('/towers').orderByChild('esp32_id').equalTo(esp32_id).once('value');

        if (!towerSnapshot.exists()) {
            return res.status(404).json({ error: 'ESP32 not found' });
        }

        const towerData = towerSnapshot.val();
        const towerId = Object.keys(towerData)[0];
        const towerInfo = towerData[towerId];

        res.json({
            esp32_id,
            tower_id: towerId,
            is_online: (Date.now() - towerInfo.last_update) < 60000, // Online if updated in last minute
            last_update: towerInfo.last_update,
            sensors: towerInfo.sensors
        });

    } catch (err) {
        console.error('ESP32 status error:', err);
        res.status(500).json({ error: 'Failed to get ESP32 status' });
    }
});

// POST /api/esp32/update_thresholds/:esp32_id - Update watering thresholds
router.post('/update_thresholds/:esp32_id', async (req, res) => {
    try {
        const { esp32_id } = req.params;
        const { thresholds } = req.body;

        if (!thresholds || !Array.isArray(thresholds)) {
            return res.status(400).json({ error: 'Invalid thresholds data' });
        }

        // Find tower with this ESP32 ID
        const towerSnapshot = await rtdb.ref('/towers').orderByChild('esp32_id').equalTo(esp32_id).once('value');

        if (!towerSnapshot.exists()) {
            return res.status(404).json({ error: 'ESP32 not found' });
        }

        const towerData = towerSnapshot.val();
        const towerId = Object.keys(towerData)[0];

        // Update thresholds in RTDB
        await rtdb.ref(`/towers/${towerId}/thresholds`).set(thresholds);

        res.json({
            success: true,
            message: 'Thresholds updated successfully'
        });

    } catch (err) {
        console.error('Update thresholds error:', err);
        res.status(500).json({ error: 'Failed to update thresholds' });
    }
});

// POST /api/esp32/water/:esp32_id - Manual watering command
router.post('/water/:esp32_id', async (req, res) => {
    try {
        const { esp32_id } = req.params;
        const { pot_index, duration = 2500 } = req.body;

        if (pot_index === undefined || pot_index < 0 || pot_index > 3) {
            return res.status(400).json({ error: 'Invalid pot index (0-3)' });
        }

        // Find tower with this ESP32 ID
        const towerSnapshot = await rtdb.ref('/towers').orderByChild('esp32_id').equalTo(esp32_id).once('value');

        if (!towerSnapshot.exists()) {
            return res.status(404).json({ error: 'ESP32 not found' });
        }

        const towerData = towerSnapshot.val();
        const towerId = Object.keys(towerData)[0];

        // Set watering command for specific pot
        const wateringCommands = Array(4).fill(false);
        wateringCommands[pot_index] = true;

        await rtdb.ref(`/towers/${towerId}/watering_command`).set(wateringCommands);

        res.json({
            success: true,
            message: `Watering command sent for pot ${pot_index + 1}`,
            pot_index,
            duration
        });

    } catch (err) {
        console.error('Manual watering error:', err);
        res.status(500).json({ error: 'Failed to send watering command' });
    }
});

module.exports = router; 