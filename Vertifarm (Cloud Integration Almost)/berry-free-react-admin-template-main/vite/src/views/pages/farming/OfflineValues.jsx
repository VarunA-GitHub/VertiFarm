import { useState, useEffect } from 'react';
import { useTheme } from '@mui/material/styles';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Grid,
    Chip,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Alert,
    CircularProgress,
    IconButton,
    Tooltip
} from '@mui/material';
import {
    IconWifi,
    IconWifiOff,
    IconDatabase,
    IconDownload,
    IconRefresh,
    IconSettings,
    IconChartBar,
    IconDeviceMobile,
    IconAlertCircle,
    IconCircleCheck,
    IconCircleX
} from '@tabler/icons-react';

// ==============================|| OFFLINE VALUES PAGE ||============================== //

const OfflineValues = () => {
    const theme = useTheme();
    const [offlineData, setOfflineData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [lastUpdate, setLastUpdate] = useState(null);

    // Mock data for vertical farming system with 4 pots
    const mockOfflineData = {
        systemStatus: {
            isOnline: true,
            isOfflineMode: false,
            systemEnabled: true,
            uptime: 3600000, // 1 hour in milliseconds
            lastConnection: new Date().toISOString()
        },
        sensorData: {
            // Environmental sensors
            temperature: 24.5 + (Math.random() - 0.5) * 2, // 23-26°C
            humidity: 65 + (Math.random() - 0.5) * 10, // 60-70%
            lightLevel: 450 + (Math.random() - 0.5) * 100, // 400-500 lux

            // Pot sensors (4 pots)
            pots: [
                {
                    id: 1,
                    name: "Pot 1 - Tomatoes",
                    soilMoisture: 75 + (Math.random() - 0.5) * 20, // 65-85%
                    temperature: 23.5 + (Math.random() - 0.5) * 3,
                    lastWatered: Date.now() - (Math.random() * 3600000), // 0-1 hour ago
                    waterLevel: 80 + (Math.random() - 0.5) * 20
                },
                {
                    id: 2,
                    name: "Pot 2 - Lettuce",
                    soilMoisture: 70 + (Math.random() - 0.5) * 15, // 62-78%
                    temperature: 22.8 + (Math.random() - 0.5) * 2,
                    lastWatered: Date.now() - (Math.random() * 7200000), // 0-2 hours ago
                    waterLevel: 85 + (Math.random() - 0.5) * 15
                },
                {
                    id: 3,
                    name: "Pot 3 - Herbs",
                    soilMoisture: 68 + (Math.random() - 0.5) * 12, // 62-74%
                    temperature: 24.2 + (Math.random() - 0.5) * 2.5,
                    lastWatered: Date.now() - (Math.random() * 5400000), // 0-1.5 hours ago
                    waterLevel: 90 + (Math.random() - 0.5) * 10
                },
                {
                    id: 4,
                    name: "Pot 4 - Peppers",
                    soilMoisture: 72 + (Math.random() - 0.5) * 18, // 63-81%
                    temperature: 25.1 + (Math.random() - 0.5) * 3,
                    lastWatered: Date.now() - (Math.random() * 9000000), // 0-2.5 hours ago
                    waterLevel: 75 + (Math.random() - 0.5) * 25
                }
            ],

            // System statistics
            totalReadings: 1250 + Math.floor(Math.random() * 100),
            bufferCount: 20 + Math.floor(Math.random() * 10),
            maxBufferSize: 50,
            averageMoisture: 71.25,
            averageTemperature: 23.9
        },
        configuration: {
            updateInterval: 3000,
            autoMode: true,
            moistureThreshold: 70, // 70% moisture threshold
            temperatureThreshold: 25, // 25°C max temperature
            lightThreshold: 400, // 400 lux minimum
            dataLogging: true,
            maxBufferSize: 50,
            wateringDuration: 5000, // 5 seconds watering
            wateringInterval: 3600000 // 1 hour between watering
        },
        bufferedData: Array.from({ length: 20 }, (_, i) => ({
            timestamp: Date.now() - (i * 3000),
            temperature: 24 + (Math.random() - 0.5) * 4,
            humidity: 65 + (Math.random() - 0.5) * 10,
            lightLevel: 450 + (Math.random() - 0.5) * 100,
            pot1Moisture: 75 + (Math.random() - 0.5) * 20,
            pot2Moisture: 70 + (Math.random() - 0.5) * 15,
            pot3Moisture: 68 + (Math.random() - 0.5) * 12,
            pot4Moisture: 72 + (Math.random() - 0.5) * 18,
            online: false
        }))
    };

    useEffect(() => {
        // Load data from ESP32
        const loadESP32Data = async () => {
            try {
                setLoading(true);

                // Try to connect to ESP32
                const response = await fetch('http://192.168.4.1/api/data', {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    // Add timeout for ESP32 connection
                    signal: AbortSignal.timeout(5000)
                });

                if (response.ok) {
                    const esp32Data = await response.json();
                    setOfflineData(esp32Data);
                    setError(null);
                } else {
                    // ESP32 not responding, show empty data
                    setOfflineData({
                        systemStatus: {
                            isOnline: false,
                            isOfflineMode: true,
                            systemEnabled: false,
                            uptime: 0,
                            lastConnection: 'Never'
                        },
                        sensorData: {
                            temperature: null,
                            humidity: null,
                            lightLevel: null,
                            pots: [
                                { id: 1, name: "Pot 1 - Tomatoes", soilMoisture: null, temperature: null, lastWatered: 0, waterLevel: null },
                                { id: 2, name: "Pot 2 - Lettuce", soilMoisture: null, temperature: null, lastWatered: 0, waterLevel: null },
                                { id: 3, name: "Pot 3 - Herbs", soilMoisture: null, temperature: null, lastWatered: 0, waterLevel: null },
                                { id: 4, name: "Pot 4 - Peppers", soilMoisture: null, temperature: null, lastWatered: 0, waterLevel: null }
                            ],
                            totalReadings: 0,
                            bufferCount: 0,
                            maxBufferSize: 50,
                            averageMoisture: null,
                            averageTemperature: null
                        },
                        configuration: {
                            updateInterval: 3000,
                            autoMode: false,
                            moistureThreshold: 70,
                            temperatureThreshold: 25,
                            lightThreshold: 400,
                            dataLogging: false,
                            maxBufferSize: 50,
                            wateringDuration: 5000,
                            wateringInterval: 3600000
                        },
                        bufferedData: []
                    });
                    setError('ESP32 not responding. Please check if ESP32 is powered on and you are connected to the "Vertifarm_Offline" WiFi network.');
                }

                setLastUpdate(new Date());
            } catch (err) {
                // Network error or ESP32 not reachable
                setOfflineData({
                    systemStatus: {
                        isOnline: false,
                        isOfflineMode: true,
                        systemEnabled: false,
                        uptime: 0,
                        lastConnection: 'Never'
                    },
                    sensorData: {
                        temperature: null,
                        humidity: null,
                        lightLevel: null,
                        pots: [
                            { id: 1, name: "Pot 1 - Tomatoes", soilMoisture: null, temperature: null, lastWatered: 0, waterLevel: null },
                            { id: 2, name: "Pot 2 - Lettuce", soilMoisture: null, temperature: null, lastWatered: 0, waterLevel: null },
                            { id: 3, name: "Pot 3 - Herbs", soilMoisture: null, temperature: null, lastWatered: 0, waterLevel: null },
                            { id: 4, name: "Pot 4 - Peppers", soilMoisture: null, temperature: null, lastWatered: 0, waterLevel: null }
                        ],
                        totalReadings: 0,
                        bufferCount: 0,
                        maxBufferSize: 50,
                        averageMoisture: null,
                        averageTemperature: null
                    },
                    configuration: {
                        updateInterval: 3000,
                        autoMode: false,
                        moistureThreshold: 70,
                        temperatureThreshold: 25,
                        lightThreshold: 400,
                        dataLogging: false,
                        maxBufferSize: 50,
                        wateringDuration: 5000,
                        wateringInterval: 3600000
                    },
                    bufferedData: []
                });
                setError('Cannot connect to ESP32. Please check if ESP32 is powered on and you are connected to the "Vertifarm_Offline" WiFi network (password: 12345678).');
            } finally {
                setLoading(false);
            }
        };

        loadESP32Data();

        // Auto-refresh every 10 seconds (faster for real-time monitoring)
        const interval = setInterval(loadESP32Data, 10000);
        return () => clearInterval(interval);
    }, []);

    const handleRefresh = async () => {
        setLoading(true);
        try {
            const response = await fetch('http://192.168.4.1/api/data', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                },
                signal: AbortSignal.timeout(5000)
            });

            if (response.ok) {
                const esp32Data = await response.json();
                setOfflineData(esp32Data);
                setError(null);
            } else {
                setError('ESP32 not responding. Please check connection.');
            }

            setLastUpdate(new Date());
        } catch (err) {
            setError('Cannot connect to ESP32. Please check if it is powered on.');
        } finally {
            setLoading(false);
        }
    };

    const handleExportData = () => {
        if (!offlineData) return;

        const csvContent = "data:text/csv;charset=utf-8,"
            + "Timestamp,Temperature,Humidity,Light,Pot1_Moisture,Pot2_Moisture,Pot3_Moisture,Pot4_Moisture,Online\n"
            + offlineData.bufferedData.map(row =>
                `${new Date(row.timestamp).toISOString()},${row.temperature?.toFixed(1)},${row.humidity?.toFixed(1)},${row.lightLevel?.toFixed(0)},${row.pot1Moisture?.toFixed(1)},${row.pot2Moisture?.toFixed(1)},${row.pot3Moisture?.toFixed(1)},${row.pot4Moisture?.toFixed(1)},${row.online}`
            ).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "offline_farming_data.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const formatUptime = (ms) => {
        const seconds = Math.floor(ms / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
    };

    const formatTime = (timestamp) => {
        return new Date(timestamp).toLocaleTimeString();
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Alert severity="error" sx={{ mb: 2 }}>
                {error}
            </Alert>
        );
    }

    return (
        <Box>
            {/* Header */}
            <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="h2">
                        Offline System Values
                    </Typography>
                    <Chip
                        label={offlineData?.systemStatus?.isOnline ? '🟢 ESP32 Connected' : '🔴 ESP32 Disconnected'}
                        color={offlineData?.systemStatus?.isOnline ? 'success' : 'error'}
                        variant="outlined"
                    />
                </Box>
                <Typography variant="body2" color="textSecondary">
                    Real-time data from ESP32 offline controller
                    {lastUpdate && ` • Last updated: ${lastUpdate.toLocaleTimeString()}`}
                </Typography>
                {error && (
                    <Alert severity="warning" sx={{ mt: 2 }}>
                        {error}
                    </Alert>
                )}

                {/* Connection Instructions */}
                {!offlineData?.systemStatus?.isOnline && (
                    <Alert severity="info" sx={{ mt: 2 }}>
                        <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 1 }}>
                            To connect to ESP32:
                        </Typography>
                        <Typography variant="body2" component="div">
                            1. Make sure ESP32 is powered on and running the offline system code<br />
                            2. Connect to WiFi network: <strong>"Vertifarm_Offline"</strong> (password: <strong>12345678</strong>)<br />
                            3. ESP32 will be available at: <strong>http://192.168.4.1</strong><br />
                            4. Refresh this page after connecting to the ESP32 network
                        </Typography>
                    </Alert>
                )}
            </Box>

            {/* System Status Card */}
            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h5">System Status</Typography>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                            <Tooltip title="Refresh Data">
                                <IconButton onClick={handleRefresh} disabled={loading}>
                                    <IconRefresh size={20} />
                                </IconButton>
                            </Tooltip>
                            <Tooltip title="Export Data">
                                <IconButton onClick={handleExportData}>
                                    <IconDownload size={20} />
                                </IconButton>
                            </Tooltip>
                        </Box>
                    </Box>



                    <Grid container spacing={2}>
                        <Grid item xs={12} md={6}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                {offlineData?.systemStatus.isOnline ? (
                                    <IconWifi color={theme.palette.success.main} size={24} />
                                ) : (
                                    <IconWifiOff color={theme.palette.warning.main} size={24} />
                                )}
                                <Typography variant="h6" sx={{ ml: 1 }}>
                                    {offlineData?.systemStatus.isOnline ? 'Online Mode' : 'Offline Mode'}
                                </Typography>
                                <Chip
                                    label={offlineData?.systemStatus.isOnline ? 'Connected' : 'Offline'}
                                    color={offlineData?.systemStatus.isOnline ? 'success' : 'warning'}
                                    size="small"
                                    sx={{ ml: 1 }}
                                />
                            </Box>

                            <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                                <strong>Uptime:</strong> {formatUptime(offlineData?.systemStatus.uptime || 0)}
                            </Typography>
                            <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                                <strong>System Enabled:</strong> {offlineData?.systemStatus.systemEnabled ? 'Yes' : 'No'}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                                <strong>Last Connection:</strong> {offlineData?.systemStatus.lastConnection ?
                                    new Date(offlineData.systemStatus.lastConnection).toLocaleString() : 'Never'}
                            </Typography>
                        </Grid>

                        <Grid item xs={12} md={6}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                <IconDatabase size={24} color={theme.palette.primary.main} />
                                <Typography variant="h6" sx={{ ml: 1 }}>
                                    Data Buffer
                                </Typography>
                            </Box>

                            <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                                <strong>Buffered Data:</strong> {offlineData?.sensorData.bufferCount || 0} / {offlineData?.sensorData.maxBufferSize || 0}
                            </Typography>
                            <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                                <strong>Total Readings:</strong> {offlineData?.sensorData.totalReadings || 0}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                                <strong>Motion Detections:</strong> {offlineData?.sensorData.motionDetections || 0}
                            </Typography>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            {/* Environmental Sensors Grid */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
                {/* Temperature & Humidity */}
                <Grid item xs={12} md={4}>
                    <Card>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                <IconDeviceMobile size={24} color={theme.palette.info.main} />
                                <Typography variant="h6" sx={{ ml: 1 }}>
                                    Environment
                                </Typography>
                            </Box>

                            <Typography variant="h4" sx={{ mb: 1 }}>
                                {offlineData?.sensorData.temperature ? `${offlineData.sensorData.temperature.toFixed(1)}°C` : '--'}
                            </Typography>
                            <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                                <strong>Humidity:</strong> {offlineData?.sensorData.humidity ? `${offlineData.sensorData.humidity.toFixed(1)}%` : '--'}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                                <strong>Light Level:</strong> {offlineData?.sensorData.lightLevel ? `${offlineData.sensorData.lightLevel.toFixed(0)} lux` : '--'}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Configuration */}
                <Grid item xs={12} md={4}>
                    <Card>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                <IconSettings size={24} color={theme.palette.secondary.main} />
                                <Typography variant="h6" sx={{ ml: 1 }}>
                                    Configuration
                                </Typography>
                            </Box>

                            <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                                <strong>Moisture Threshold:</strong> {offlineData?.configuration.moistureThreshold || 0}%
                            </Typography>
                            <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                                <strong>Temperature Threshold:</strong> {offlineData?.configuration.temperatureThreshold || 0}°C
                            </Typography>
                            <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                                <strong>Light Threshold:</strong> {offlineData?.configuration.lightThreshold || 0} lux
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                                <strong>Auto Mode:</strong> {offlineData?.configuration.autoMode ? 'ON' : 'OFF'}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                {/* System Statistics */}
                <Grid item xs={12} md={4}>
                    <Card>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                <IconChartBar size={24} color={theme.palette.warning.main} />
                                <Typography variant="h6" sx={{ ml: 1 }}>
                                    Statistics
                                </Typography>
                            </Box>

                            <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                                <strong>Total Readings:</strong> {offlineData?.sensorData.totalReadings || 0}
                            </Typography>
                            <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                                <strong>Avg Moisture:</strong> {offlineData?.sensorData.averageMoisture ? `${offlineData.sensorData.averageMoisture.toFixed(1)}%` : '--'}
                            </Typography>
                            <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                                <strong>Avg Temperature:</strong> {offlineData?.sensorData.averageTemperature ? `${offlineData.sensorData.averageTemperature.toFixed(1)}°C` : '--'}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                                <strong>Buffer Usage:</strong> {offlineData?.sensorData.bufferCount > 0 ?
                                    Math.round((offlineData.sensorData.bufferCount / offlineData.sensorData.maxBufferSize) * 100) : 0}%
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Pots Data Grid */}
            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Typography variant="h5" sx={{ mb: 2 }}>Pot Sensors</Typography>
                    <Grid container spacing={2}>
                        {offlineData?.sensorData.pots?.map((pot) => (
                            <Grid item xs={12} md={6} lg={3} key={pot.id}>
                                <Card variant="outlined">
                                    <CardContent>
                                        <Typography variant="h6" sx={{ mb: 1 }}>
                                            {pot.name}
                                        </Typography>
                                        <Typography variant="h4" sx={{ mb: 1, color: pot.soilMoisture ? (pot.soilMoisture < 70 ? 'error.main' : 'success.main') : 'text.secondary' }}>
                                            {pot.soilMoisture ? `${pot.soilMoisture.toFixed(1)}%` : '--'}
                                        </Typography>
                                        <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                                            <strong>Temperature:</strong> {pot.temperature ? `${pot.temperature.toFixed(1)}°C` : '--'}
                                        </Typography>
                                        <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                                            <strong>Water Level:</strong> {pot.waterLevel ? `${pot.waterLevel.toFixed(0)}%` : '--'}
                                        </Typography>
                                        <Typography variant="body2" color="textSecondary">
                                            <strong>Last Watered:</strong> {pot.lastWatered ? formatTime(pot.lastWatered) : 'Never'}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                </CardContent>
            </Card>

            {/* Buffered Data Table */}
            <Card>
                <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h5">Buffered Data</Typography>
                        <Chip
                            label={`${offlineData?.sensorData.bufferCount || 0} records`}
                            color="primary"
                            size="small"
                        />
                    </Box>

                    <TableContainer component={Paper} variant="outlined">
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell><strong>Timestamp</strong></TableCell>
                                    <TableCell><strong>Temperature</strong></TableCell>
                                    <TableCell><strong>Humidity</strong></TableCell>
                                    <TableCell><strong>Light</strong></TableCell>
                                    <TableCell><strong>Pot 1</strong></TableCell>
                                    <TableCell><strong>Pot 2</strong></TableCell>
                                    <TableCell><strong>Pot 3</strong></TableCell>
                                    <TableCell><strong>Pot 4</strong></TableCell>
                                    <TableCell><strong>Online</strong></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {offlineData?.bufferedData.slice(0, 10).map((row, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{new Date(row.timestamp).toLocaleString()}</TableCell>
                                        <TableCell>{row.temperature ? `${row.temperature.toFixed(1)}°C` : '--'}</TableCell>
                                        <TableCell>{row.humidity ? `${row.humidity.toFixed(1)}%` : '--'}</TableCell>
                                        <TableCell>{row.lightLevel ? `${row.lightLevel.toFixed(0)} lux` : '--'}</TableCell>
                                        <TableCell>
                                            <Chip
                                                label={row.pot1Moisture ? `${row.pot1Moisture.toFixed(1)}%` : '--'}
                                                color={row.pot1Moisture ? (row.pot1Moisture < 70 ? 'error' : 'success') : 'default'}
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={row.pot2Moisture ? `${row.pot2Moisture.toFixed(1)}%` : '--'}
                                                color={row.pot2Moisture ? (row.pot2Moisture < 70 ? 'error' : 'success') : 'default'}
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={row.pot3Moisture ? `${row.pot3Moisture.toFixed(1)}%` : '--'}
                                                color={row.pot3Moisture ? (row.pot3Moisture < 70 ? 'error' : 'success') : 'default'}
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={row.pot4Moisture ? `${row.pot4Moisture.toFixed(1)}%` : '--'}
                                                color={row.pot4Moisture ? (row.pot4Moisture < 70 ? 'error' : 'success') : 'default'}
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={row.online ? 'Yes' : 'No'}
                                                color={row.online ? 'success' : 'warning'}
                                                size="small"
                                            />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>

                    {offlineData?.bufferedData.length > 10 && (
                        <Typography variant="body2" color="textSecondary" sx={{ mt: 2, textAlign: 'center' }}>
                            Showing 10 of {offlineData.bufferedData.length} records
                        </Typography>
                    )}
                </CardContent>
            </Card>

            {/* Connection Instructions */}
            <Alert severity="info" sx={{ mt: 3 }}>
                <Typography variant="body2">
                    <strong>To connect to ESP32 offline system:</strong><br />
                    1. Look for "Vertifarm_Offline" WiFi network<br />
                    2. Password: vertifarm123<br />
                    3. Access web interface at: http://192.168.4.1
                </Typography>
            </Alert>
        </Box>
    );
};

export default OfflineValues; 