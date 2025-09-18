const express = require('express');
const { db, admin } = require('../firebase');
const router = express.Router();

// === Alert Management Routes ===

// POST /api/alerts/check_sensors - Check sensor data and generate alerts
router.post('/check_sensors', async (req, res) => {
    try {
        const { esp32_id, sensor_data } = req.body;

        if (!esp32_id || !sensor_data) {
            return res.status(400).json({ error: 'Missing esp32_id or sensor_data' });
        }

        const alerts = [];
        const currentTime = admin.firestore.FieldValue.serverTimestamp();

        // Check moisture levels for each plant
        if (sensor_data.moisture) {
            // Handle both array and object formats
            const moistureData = Array.isArray(sensor_data.moisture)
                ? sensor_data.moisture
                : Object.values(sensor_data.moisture);

            moistureData.forEach((moisture, index) => {
                const plantNumber = index + 1;

                // Skip NaN or invalid readings
                if (moisture === null || moisture === undefined || isNaN(moisture)) {
                    alerts.push({
                        type: 'warning',
                        message: `Plant ${plantNumber} has invalid sensor reading - check sensor connection`,
                        sensor: 'moisture',
                        pot: `Plant ${plantNumber}`,
                        esp32_id: esp32_id,
                        plant_index: index,
                        value: 'invalid',
                        threshold: 'sensor_error',
                        timestamp: currentTime,
                        status: 'active'
                    });
                    return;
                }

                // For analog sensors (0-100 scale where 100 = dry, 0 = wet)
                if (moisture >= 90) {
                    // Critical alert for very dry soil
                    alerts.push({
                        type: 'critical',
                        message: `Plant ${plantNumber} has critically dry soil (${moisture}%) - immediate watering required!`,
                        sensor: 'moisture',
                        pot: `Plant ${plantNumber}`,
                        esp32_id: esp32_id,
                        plant_index: index,
                        value: `${moisture}%`,
                        threshold: 'critical',
                        timestamp: currentTime,
                        status: 'active'
                    });
                } else if (moisture >= 70) {
                    // Warning alert for dry soil
                    alerts.push({
                        type: 'warning',
                        message: `Plant ${plantNumber} has dry soil (${moisture}%) - consider watering soon`,
                        sensor: 'moisture',
                        pot: `Plant ${plantNumber}`,
                        esp32_id: esp32_id,
                        plant_index: index,
                        value: `${moisture}%`,
                        threshold: 'warning',
                        timestamp: currentTime,
                        status: 'active'
                    });
                } else if (moisture <= 30) {
                    // Info alert for well-watered soil
                    alerts.push({
                        type: 'info',
                        message: `Plant ${plantNumber} has adequate moisture levels (${moisture}%)`,
                        sensor: 'moisture',
                        pot: `Plant ${plantNumber}`,
                        esp32_id: esp32_id,
                        plant_index: index,
                        value: `${moisture}%`,
                        threshold: 'normal',
                        timestamp: currentTime,
                        status: 'active'
                    });
                }
            });
        }

        // Check temperature if available
        if (sensor_data.temperature !== undefined) {
            const temp = sensor_data.temperature;

            if (temp > 35) {
                alerts.push({
                    type: 'critical',
                    message: `Temperature is critically high: ${temp}°C - Immediate action required!`,
                    sensor: 'temperature',
                    pot: 'All Plants',
                    esp32_id: esp32_id,
                    value: temp,
                    threshold: 'critical_high',
                    timestamp: currentTime,
                    status: 'active'
                });
            } else if (temp > 30) {
                alerts.push({
                    type: 'warning',
                    message: `Temperature is elevated: ${temp}°C - Monitor closely`,
                    sensor: 'temperature',
                    pot: 'All Plants',
                    esp32_id: esp32_id,
                    value: temp,
                    threshold: 'warning_high',
                    timestamp: currentTime,
                    status: 'active'
                });
            } else if (temp < 15) {
                alerts.push({
                    type: 'warning',
                    message: `Temperature is low: ${temp}°C - Consider heating`,
                    sensor: 'temperature',
                    pot: 'All Plants',
                    esp32_id: esp32_id,
                    value: temp,
                    threshold: 'warning_low',
                    timestamp: currentTime,
                    status: 'active'
                });
            }
        }

        // Check humidity if available
        if (sensor_data.humidity !== undefined) {
            const humidity = sensor_data.humidity;

            if (humidity < 30) {
                alerts.push({
                    type: 'warning',
                    message: `Humidity is very low: ${humidity}% - Consider humidification`,
                    sensor: 'humidity',
                    pot: 'All Plants',
                    esp32_id: esp32_id,
                    value: humidity,
                    threshold: 'warning_low',
                    timestamp: currentTime,
                    status: 'active'
                });
            } else if (humidity > 80) {
                alerts.push({
                    type: 'warning',
                    message: `Humidity is very high: ${humidity}% - Risk of mold`,
                    sensor: 'humidity',
                    pot: 'All Plants',
                    esp32_id: esp32_id,
                    value: humidity,
                    threshold: 'warning_high',
                    timestamp: currentTime,
                    status: 'active'
                });
            }
        }

        // Check water level if available
        if (sensor_data.waterLevel !== undefined) {
            const waterLevel = sensor_data.waterLevel;

            if (waterLevel < 20) {
                alerts.push({
                    type: 'critical',
                    message: `Water level is critically low: ${waterLevel}% - Refill immediately!`,
                    sensor: 'water_level',
                    pot: 'Reservoir',
                    esp32_id: esp32_id,
                    value: waterLevel,
                    threshold: 'critical_low',
                    timestamp: currentTime,
                    status: 'active'
                });
            } else if (waterLevel < 40) {
                alerts.push({
                    type: 'warning',
                    message: `Water level is low: ${waterLevel}% - Consider refilling soon`,
                    sensor: 'water_level',
                    pot: 'Reservoir',
                    esp32_id: esp32_id,
                    value: waterLevel,
                    threshold: 'warning_low',
                    timestamp: currentTime,
                    status: 'active'
                });
            }
        }

        // Store alerts in Firestore
        const alertPromises = alerts.map(alert =>
            db.collection('alerts').add({
                ...alert,
                created_at: currentTime,
                user_id: req.user?.uid || 'system'
            })
        );

        await Promise.all(alertPromises);

        res.json({
            success: true,
            alerts_generated: alerts.length,
            alerts: alerts
        });

    } catch (err) {
        console.error('Alert generation error:', err);
        res.status(500).json({ error: 'Failed to generate alerts' });
    }
});

// GET /api/alerts - Get all alerts for the user
router.get('/', async (req, res) => {
    try {
        const userId = req.user.uid;

        const alertsSnapshot = await db.collection('alerts')
            .where('user_id', '==', userId)
            .orderBy('timestamp', 'desc')
            .limit(100)
            .get();

        const alerts = alertsSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        res.json(alerts);

    } catch (err) {
        console.error('Get alerts error:', err);
        res.status(500).json({ error: 'Failed to fetch alerts' });
    }
});

// GET /api/alerts/active - Get only active alerts
router.get('/active', async (req, res) => {
    try {
        const userId = req.user.uid;

        const alertsSnapshot = await db.collection('alerts')
            .where('user_id', '==', userId)
            .where('status', '==', 'active')
            .orderBy('timestamp', 'desc')
            .get();

        const alerts = alertsSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        res.json(alerts);

    } catch (err) {
        console.error('Get active alerts error:', err);
        res.status(500).json({ error: 'Failed to fetch active alerts' });
    }
});

// PUT /api/alerts/:alertId/resolve - Resolve an alert
router.put('/:alertId/resolve', async (req, res) => {
    try {
        const { alertId } = req.params;
        const userId = req.user.uid;

        const alertRef = db.collection('alerts').doc(alertId);
        const alertDoc = await alertRef.get();

        if (!alertDoc.exists) {
            return res.status(404).json({ error: 'Alert not found' });
        }

        if (alertDoc.data().user_id !== userId) {
            return res.status(403).json({ error: 'Unauthorized' });
        }

        await alertRef.update({
            status: 'resolved',
            resolved_at: admin.firestore.FieldValue.serverTimestamp(),
            resolved_by: userId
        });

        res.json({
            success: true,
            message: 'Alert resolved successfully'
        });

    } catch (err) {
        console.error('Resolve alert error:', err);
        res.status(500).json({ error: 'Failed to resolve alert' });
    }
});

// DELETE /api/alerts/:alertId - Delete an alert
router.delete('/:alertId', async (req, res) => {
    try {
        const { alertId } = req.params;
        const userId = req.user.uid;

        const alertRef = db.collection('alerts').doc(alertId);
        const alertDoc = await alertRef.get();

        if (!alertDoc.exists) {
            return res.status(404).json({ error: 'Alert not found' });
        }

        if (alertDoc.data().user_id !== userId) {
            return res.status(403).json({ error: 'Unauthorized' });
        }

        await alertRef.delete();

        res.json({
            success: true,
            message: 'Alert deleted successfully'
        });

    } catch (err) {
        console.error('Delete alert error:', err);
        res.status(500).json({ error: 'Failed to delete alert' });
    }
});

// POST /api/alerts/clear_resolved - Clear all resolved alerts
router.post('/clear_resolved', async (req, res) => {
    try {
        const userId = req.user.uid;

        const resolvedAlertsSnapshot = await db.collection('alerts')
            .where('user_id', '==', userId)
            .where('status', '==', 'resolved')
            .get();

        const deletePromises = resolvedAlertsSnapshot.docs.map(doc => doc.ref.delete());
        await Promise.all(deletePromises);

        res.json({
            success: true,
            message: `Cleared ${resolvedAlertsSnapshot.size} resolved alerts`
        });

    } catch (err) {
        console.error('Clear resolved alerts error:', err);
        res.status(500).json({ error: 'Failed to clear resolved alerts' });
    }
});

module.exports = router; 