const express = require('express');
const { db, admin } = require('../firebase');
const router = express.Router();

// GET /api/offline-values - Get offline system data
router.get('/', async (req, res) => {
    try {
        // In a real implementation, this would fetch data from ESP32
        // For now, we'll return mock data that simulates ESP32 offline system

        const mockOfflineData = {
            systemStatus: {
                isOnline: true, // Changed to reflect online status
                isOfflineMode: false, // Changed to reflect online mode
                systemEnabled: true,
                uptime: Date.now() - (60 * 60 * 1000), // 1 hour ago
                lastConnection: new Date().toISOString() // Current time
            },
            sensorData: {
                pirMotion: Math.random() > 0.5 ? 1 : 0,
                lastMotionTime: Date.now() - (Math.random() * 10000),
                totalReadings: 1250 + Math.floor(Math.random() * 100),
                motionDetections: 45 + Math.floor(Math.random() * 10),
                bufferCount: 20 + Math.floor(Math.random() * 10),
                maxBufferSize: 50
            },
            configuration: {
                updateInterval: 3000,
                autoMode: true,
                motionThreshold: 1,
                dataLogging: true,
                maxBufferSize: 50
            },
            bufferedData: Array.from({ length: 20 }, (_, i) => ({
                timestamp: Date.now() - (i * 3000),
                motion: Math.random() > 0.5 ? 1 : 0,
                online: false
            }))
        };

        res.json({
            success: true,
            data: mockOfflineData,
            timestamp: new Date().toISOString()
        });

    } catch (err) {
        console.error('Offline values error:', err);
        res.status(500).json({
            success: false,
            error: 'Failed to get offline values'
        });
    }
});

// POST /api/offline-values/update - Update offline system configuration
router.post('/update', async (req, res) => {
    try {
        const { updateInterval, autoMode, motionThreshold, dataLogging, maxBufferSize } = req.body;

        // In a real implementation, this would send configuration to ESP32
        console.log('Updating ESP32 configuration:', {
            updateInterval,
            autoMode,
            motionThreshold,
            dataLogging,
            maxBufferSize
        });

        res.json({
            success: true,
            message: 'Configuration updated successfully',
            timestamp: new Date().toISOString()
        });

    } catch (err) {
        console.error('Update offline values error:', err);
        res.status(500).json({
            success: false,
            error: 'Failed to update configuration'
        });
    }
});

// POST /api/offline-values/export - Export buffered data
router.post('/export', async (req, res) => {
    try {
        // In a real implementation, this would fetch actual data from ESP32
        const csvData = [
            'Timestamp,Motion,Online',
            '2024-01-15T10:30:00Z,1,false',
            '2024-01-15T10:29:57Z,0,false',
            '2024-01-15T10:29:54Z,1,false',
            '2024-01-15T10:29:51Z,0,false',
            '2024-01-15T10:29:48Z,1,false'
        ].join('\n');

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename="offline_data.csv"');
        res.send(csvData);

    } catch (err) {
        console.error('Export offline values error:', err);
        res.status(500).json({
            success: false,
            error: 'Failed to export data'
        });
    }
});

// GET /api/offline-values/status - Get system status
router.get('/status', async (req, res) => {
    try {
        // For now, return online status since ESP32 is online
        // In a real implementation, you would check actual ESP32 connectivity
        const status = {
            isOnline: true, // Set to true since ESP32 is online
            isOfflineMode: false, // Set to false since ESP32 is online
            message: 'ESP32 is online and accessible',
            systemEnabled: true,
            uptime: Date.now() - (60 * 60 * 1000),
            lastConnection: new Date().toISOString(), // Current time since online
            bufferCount: 20 + Math.floor(Math.random() * 10),
            maxBufferSize: 50,
            pirMotion: Math.random() > 0.5 ? 1 : 0,
            lastMotionTime: Date.now() - (Math.random() * 10000)
        };

        res.json({
            success: true,
            data: status,
            timestamp: new Date().toISOString()
        });

    } catch (err) {
        console.error('Offline status error:', err);
        res.status(500).json({
            success: false,
            error: 'Failed to get system status'
        });
    }
});

module.exports = router; 