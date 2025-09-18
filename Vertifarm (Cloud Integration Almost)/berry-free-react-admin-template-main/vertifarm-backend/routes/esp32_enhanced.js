const express = require('express');
const { db, admin } = require('../firebase');
const router = express.Router();
const { getDatabase } = require('firebase-admin/database');
const rtdb = getDatabase();

// === ESP32 Enhanced Integration Routes ===

// POST /api/esp32/enhanced/pair - Enhanced ESP32 pairing with automatic tower assignment
router.post('/enhanced/pair', async (req, res) => {
    try {
        const { esp32_id, otp, tower_name = "Auto Tower" } = req.body;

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
        let towerId = pairingData.tower_id;

        // If no tower_id in pairing data, create a new tower
        if (!towerId) {
            const towerRef = await db.collection('towers').add({
                name: tower_name,
                esp32_id: esp32_id,
                created_at: admin.firestore.FieldValue.serverTimestamp(),
                status: 'active'
            });
            towerId = towerRef.id;
        }

        // Initialize tower data in RTDB
        const towerData = {
            esp32_id: esp32_id,
            name: tower_name,
            last_update: Date.now(),
            status: 'online',
            sensors: {
                moisture: [false, false, false, false],
                isWatering: false,
                currentPlant: -1,
                lastUpdate: Date.now(),
                waterLevel: 100
            },
            watering_command: [false, false, false, false],
            thresholds: {
                moisture: [true, true, true, true], // Digital sensors - true means dry
                watering_duration: 5000,
                ignore_duration: 45000
            },
            settings: {
                auto_watering: true,
                manual_override: true,
                notification_enabled: true
            }
        };

        await rtdb.ref(`/towers/${towerId}`).set(towerData);

        // Delete the used OTP
        await pairingDoc.ref.delete();

        res.json({
            success: true,
            tower_id: towerId,
            esp32_id: esp32_id,
            message: 'ESP32 paired successfully',
            data: towerData
        });

    } catch (err) {
        console.error('Enhanced ESP32 pairing error:', err);
        res.status(500).json({ error: 'Failed to pair ESP32' });
    }
});

// POST /api/esp32/enhanced/update_sensors - Update sensor data from ESP32
router.post('/enhanced/update_sensors/:esp32_id', async (req, res) => {
    try {
        const { esp32_id } = req.params;
        const { moisture, isWatering, currentPlant, waterLevel } = req.body;

        // Find tower with this ESP32 ID
        const towerSnapshot = await rtdb.ref('/towers').orderByChild('esp32_id').equalTo(esp32_id).once('value');

        if (!towerSnapshot.exists()) {
            return res.status(404).json({ error: 'ESP32 not found' });
        }

        const towerData = towerSnapshot.val();
        const towerId = Object.keys(towerData)[0];

        // Update sensor data
        const sensorUpdate = {
            moisture: moisture || [false, false, false, false],
            isWatering: isWatering || false,
            currentPlant: currentPlant || -1,
            lastUpdate: Date.now(),
            waterLevel: waterLevel || 100
        };

        await rtdb.ref(`/towers/${towerId}/sensors`).update(sensorUpdate);
        await rtdb.ref(`/towers/${towerId}/last_update`).set(Date.now());

        // Store historical data in Firestore
        await db.collection('sensor_readings').add({
            tower_id: towerId,
            esp32_id: esp32_id,
            moisture: sensorUpdate.moisture,
            is_watering: sensorUpdate.isWatering,
            current_plant: sensorUpdate.currentPlant,
            water_level: sensorUpdate.waterLevel,
            timestamp: admin.firestore.FieldValue.serverTimestamp()
        });

        res.json({
            success: true,
            message: 'Sensor data updated successfully',
            data: sensorUpdate
        });

    } catch (err) {
        console.error('Update sensors error:', err);
        res.status(500).json({ error: 'Failed to update sensor data' });
    }
});

// POST /api/esp32/enhanced/water_plant - Manual watering command
router.post('/enhanced/water_plant/:esp32_id', async (req, res) => {
    try {
        const { esp32_id } = req.params;
        const { plant_index, duration = 5000 } = req.body;

        if (plant_index === undefined || plant_index < 0 || plant_index > 3) {
            return res.status(400).json({ error: 'Invalid plant index (0-3)' });
        }

        // Find tower with this ESP32 ID
        const towerSnapshot = await rtdb.ref('/towers').orderByChild('esp32_id').equalTo(esp32_id).once('value');

        if (!towerSnapshot.exists()) {
            return res.status(404).json({ error: 'ESP32 not found' });
        }

        const towerData = towerSnapshot.val();
        const towerId = Object.keys(towerData)[0];

        // Set watering command for specific plant
        const wateringCommands = [false, false, false, false];
        wateringCommands[plant_index] = true;

        await rtdb.ref(`/towers/${towerId}/watering_command`).set(wateringCommands);

        // Log watering command
        await db.collection('watering_commands').add({
            tower_id: towerId,
            esp32_id: esp32_id,
            plant_index: plant_index,
            duration: duration,
            command_type: 'manual',
            timestamp: admin.firestore.FieldValue.serverTimestamp()
        });

        res.json({
            success: true,
            message: `Watering command sent for plant ${plant_index + 1}`,
            plant_index: plant_index,
            duration: duration
        });

    } catch (err) {
        console.error('Manual watering error:', err);
        res.status(500).json({ error: 'Failed to send watering command' });
    }
});

// GET /api/esp32/enhanced/status/:esp32_id - Get comprehensive ESP32 status
router.get('/enhanced/status/:esp32_id', async (req, res) => {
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

        // Calculate online status (online if updated in last 2 minutes)
        const isOnline = (Date.now() - towerInfo.last_update) < 120000;

        // Get recent watering history
        const wateringHistory = await db.collection('watering_commands')
            .where('esp32_id', '==', esp32_id)
            .orderBy('timestamp', 'desc')
            .limit(10)
            .get();

        const history = wateringHistory.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        res.json({
            esp32_id: esp32_id,
            tower_id: towerId,
            tower_name: towerInfo.name,
            is_online: isOnline,
            last_update: towerInfo.last_update,
            sensors: towerInfo.sensors,
            settings: towerInfo.settings,
            thresholds: towerInfo.thresholds,
            watering_history: history
        });

    } catch (err) {
        console.error('Enhanced ESP32 status error:', err);
        res.status(500).json({ error: 'Failed to get ESP32 status' });
    }
});

// PUT /api/esp32/enhanced/settings/:esp32_id - Update ESP32 settings
router.put('/enhanced/settings/:esp32_id', async (req, res) => {
    try {
        const { esp32_id } = req.params;
        const { settings, thresholds } = req.body;

        // Find tower with this ESP32 ID
        const towerSnapshot = await rtdb.ref('/towers').orderByChild('esp32_id').equalTo(esp32_id).once('value');

        if (!towerSnapshot.exists()) {
            return res.status(404).json({ error: 'ESP32 not found' });
        }

        const towerData = towerSnapshot.val();
        const towerId = Object.keys(towerData)[0];

        // Update settings and thresholds
        if (settings) {
            await rtdb.ref(`/towers/${towerId}/settings`).update(settings);
        }

        if (thresholds) {
            await rtdb.ref(`/towers/${towerId}/thresholds`).update(thresholds);
        }

        res.json({
            success: true,
            message: 'Settings updated successfully'
        });

    } catch (err) {
        console.error('Update settings error:', err);
        res.status(500).json({ error: 'Failed to update settings' });
    }
});

// GET /api/esp32/enhanced/analytics/:esp32_id - Get analytics data
router.get('/enhanced/analytics/:esp32_id', async (req, res) => {
    try {
        const { esp32_id } = req.params;
        const { days = 7 } = req.query;

        // Find tower with this ESP32 ID
        const towerSnapshot = await rtdb.ref('/towers').orderByChild('esp32_id').equalTo(esp32_id).once('value');

        if (!towerSnapshot.exists()) {
            return res.status(404).json({ error: 'ESP32 not found' });
        }

        const towerData = towerSnapshot.val();
        const towerId = Object.keys(towerData)[0];

        // Calculate date range
        const endDate = new Date();
        const startDate = new Date(endDate.getTime() - (days * 24 * 60 * 60 * 1000));

        // Get sensor readings
        const sensorReadings = await db.collection('sensor_readings')
            .where('tower_id', '==', towerId)
            .where('timestamp', '>=', startDate)
            .where('timestamp', '<=', endDate)
            .orderBy('timestamp', 'desc')
            .get();

        // Get watering commands
        const wateringCommands = await db.collection('watering_commands')
            .where('tower_id', '==', towerId)
            .where('timestamp', '>=', startDate)
            .where('timestamp', '<=', endDate)
            .orderBy('timestamp', 'desc')
            .get();

        // Process analytics data
        const analytics = {
            total_readings: sensorReadings.size,
            total_watering_events: wateringCommands.size,
            average_water_level: 0,
            moisture_trends: [0, 0, 0, 0], // Average moisture levels per plant
            watering_frequency: [0, 0, 0, 0] // Watering frequency per plant
        };

        // Calculate averages
        let totalWaterLevel = 0;
        let readingCount = 0;
        const moistureSums = [0, 0, 0, 0];
        const moistureCounts = [0, 0, 0, 0];

        sensorReadings.forEach(doc => {
            const data = doc.data();
            if (data.water_level) {
                totalWaterLevel += data.water_level;
                readingCount++;
            }
            if (data.moisture && Array.isArray(data.moisture)) {
                data.moisture.forEach((moist, index) => {
                    moistureSums[index] += moist ? 1 : 0;
                    moistureCounts[index]++;
                });
            }
        });

        if (readingCount > 0) {
            analytics.average_water_level = totalWaterLevel / readingCount;
        }

        for (let i = 0; i < 4; i++) {
            if (moistureCounts[i] > 0) {
                analytics.moisture_trends[i] = (moistureSums[i] / moistureCounts[i]) * 100; // Percentage dry
            }
        }

        // Calculate watering frequency per plant
        const plantWateringCounts = [0, 0, 0, 0];
        wateringCommands.forEach(doc => {
            const data = doc.data();
            if (data.plant_index >= 0 && data.plant_index < 4) {
                plantWateringCounts[data.plant_index]++;
            }
        });

        analytics.watering_frequency = plantWateringCounts;

        res.json({
            esp32_id: esp32_id,
            tower_id: towerId,
            period_days: parseInt(days),
            analytics: analytics,
            recent_readings: sensorReadings.docs.slice(0, 10).map(doc => ({
                id: doc.id,
                ...doc.data()
            })),
            recent_watering: wateringCommands.docs.slice(0, 10).map(doc => ({
                id: doc.id,
                ...doc.data()
            }))
        });

    } catch (err) {
        console.error('Analytics error:', err);
        res.status(500).json({ error: 'Failed to get analytics data' });
    }
});

module.exports = router; 