import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Grid,
    Card,
    CardContent,
    Button,
    Chip,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Alert,
    LinearProgress,
    Switch,
    FormControlLabel,
    Slider,
    Divider,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    Badge
} from '@mui/material';
import {
    IconWaterpolo,
    IconClock,
    IconPlayerPlay,
    IconPlayerStop,
    IconSettings,
    IconAlertCircle,
    IconWifi,
    IconWifiOff,
    IconPlant,
    IconDroplet,
    IconThermometer,
    IconGauge,
    IconHistory,
    IconChartBar,
    IconRefresh
} from '@tabler/icons-react';
import { useFarming } from '../../../contexts/FarmingContext';

const ESP32ControlPanel = () => {
    const [esp32Status, setEsp32Status] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [wateringDialog, setWateringDialog] = useState(false);
    const [selectedPlant, setSelectedPlant] = useState(0);
    const [wateringDuration, setWateringDuration] = useState(5000);
    const [settingsDialog, setSettingsDialog] = useState(false);
    const [analytics, setAnalytics] = useState(null);
    const [autoRefresh, setAutoRefresh] = useState(true);

    const { apiUrl } = useFarming();

    // Mock ESP32 ID - in real implementation, this would come from user's paired devices
    const esp32Id = "ESP32_001";

    const fetchESP32Status = async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await fetch(`${apiUrl}/esp32/enhanced/status/${esp32Id}`);
            if (!response.ok) {
                throw new Error('Failed to fetch ESP32 status');
            }

            const data = await response.json();
            setEsp32Status(data);
        } catch (err) {
            setError(err.message);
            console.error('Error fetching ESP32 status:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchAnalytics = async () => {
        try {
            const response = await fetch(`${apiUrl}/esp32/enhanced/analytics/${esp32Id}?days=7`);
            if (response.ok) {
                const data = await response.json();
                setAnalytics(data);
            }
        } catch (err) {
            console.error('Error fetching analytics:', err);
        }
    };

    const waterPlant = async (plantIndex, duration) => {
        try {
            setLoading(true);

            const response = await fetch(`${apiUrl}/esp32/enhanced/water_plant/${esp32Id}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    plant_index: plantIndex,
                    duration: duration
                })
            });

            if (!response.ok) {
                throw new Error('Failed to send watering command');
            }

            const result = await response.json();
            console.log('Watering command sent:', result);

            // Refresh status after watering
            setTimeout(fetchESP32Status, 1000);
        } catch (err) {
            setError(err.message);
            console.error('Error watering plant:', err);
        } finally {
            setLoading(false);
        }
    };

    const updateSettings = async (settings, thresholds) => {
        try {
            setLoading(true);

            const response = await fetch(`${apiUrl}/esp32/enhanced/settings/${esp32Id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    settings: settings,
                    thresholds: thresholds
                })
            });

            if (!response.ok) {
                throw new Error('Failed to update settings');
            }

            const result = await response.json();
            console.log('Settings updated:', result);

            // Refresh status after settings update
            fetchESP32Status();
        } catch (err) {
            setError(err.message);
            console.error('Error updating settings:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchESP32Status();
        fetchAnalytics();

        // Auto-refresh every 10 seconds if enabled
        const interval = setInterval(() => {
            if (autoRefresh) {
                fetchESP32Status();
            }
        }, 10000);

        return () => clearInterval(interval);
    }, [autoRefresh]);

    const getMoistureColor = (moisture) => {
        if (moisture) return 'error.main'; // Dry
        return 'success.main'; // Wet
    };

    const getMoistureText = (moisture) => {
        return moisture ? 'Dry' : 'Wet';
    };

    const PlantCard = ({ index, moisture, isWatering, isCurrentPlant }) => (
        <Card sx={{
            height: '100%',
            position: 'relative',
            border: isCurrentPlant ? '2px solid #1976d2' : '1px solid #e0e0e0'
        }}>
            <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                    <Typography variant="h6" component="div">
                        Plant {index + 1}
                    </Typography>
                    <Chip
                        label={getMoistureText(moisture)}
                        color={moisture ? 'error' : 'success'}
                        size="small"
                    />
                </Box>

                <Box display="flex" alignItems="center" mb={2}>
                    <IconPlant size={20} style={{ marginRight: 8 }} />
                    <Typography variant="body2" color="text.secondary">
                        Status: {isWatering && isCurrentPlant ? 'Watering' : 'Idle'}
                    </Typography>
                </Box>

                <Button
                    variant="contained"
                    startIcon={<IconDroplet />}
                    onClick={() => {
                        setSelectedPlant(index);
                        setWateringDialog(true);
                    }}
                    disabled={loading || (isWatering && !isCurrentPlant)}
                    fullWidth
                    size="small"
                >
                    Water Plant
                </Button>
            </CardContent>
        </Card>
    );

    const StatusCard = ({ title, value, icon, color = 'primary' }) => (
        <Card>
            <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                        <Typography color="text.secondary" gutterBottom>
                            {title}
                        </Typography>
                        <Typography variant="h4" component="div" color={`${color}.main`}>
                            {value}
                        </Typography>
                    </Box>
                    <Box color={`${color}.main`}>
                        {icon}
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );

    if (loading && !esp32Status) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <LinearProgress sx={{ width: '50%' }} />
            </Box>
        );
    }

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4" component="h1">
                    ESP32 Control Panel
                </Typography>
                <Box display="flex" gap={1}>
                    <FormControlLabel
                        control={
                            <Switch
                                checked={autoRefresh}
                                onChange={(e) => setAutoRefresh(e.target.checked)}
                            />
                        }
                        label="Auto Refresh"
                    />
                    <Button
                        variant="outlined"
                        startIcon={<IconRefresh />}
                        onClick={fetchESP32Status}
                        disabled={loading}
                    >
                        Refresh
                    </Button>
                </Box>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            {esp32Status && (
                <>
                    {/* Status Overview */}
                    <Grid container spacing={3} mb={3}>
                        <Grid item xs={12} sm={6} md={3}>
                            <StatusCard
                                title="Connection Status"
                                value={esp32Status.is_online ? 'Online' : 'Offline'}
                                icon={<IconWifi size={24} />}
                                color={esp32Status.is_online ? 'success' : 'error'}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <StatusCard
                                title="Water Level"
                                value={`${esp32Status.sensors?.waterLevel || 0}%`}
                                icon={<IconGauge size={24} />}
                                color="info"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <StatusCard
                                title="Current Activity"
                                value={esp32Status.sensors?.isWatering ? 'Watering' : 'Idle'}
                                icon={<IconDroplet size={24} />}
                                color={esp32Status.sensors?.isWatering ? 'warning' : 'success'}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <StatusCard
                                title="Active Plant"
                                value={esp32Status.sensors?.currentPlant >= 0 ? `Plant ${esp32Status.sensors.currentPlant + 1}` : 'None'}
                                icon={<IconPlant size={24} />}
                                color="primary"
                            />
                        </Grid>
                    </Grid>

                    {/* Plant Status Grid */}
                    <Typography variant="h5" component="h2" mb={2}>
                        Plant Status
                    </Typography>
                    <Grid container spacing={3} mb={3}>
                        {[0, 1, 2, 3].map((index) => (
                            <Grid item xs={12} sm={6} md={3} key={index}>
                                <PlantCard
                                    index={index}
                                    moisture={esp32Status.sensors?.moisture?.[index] || false}
                                    isWatering={esp32Status.sensors?.isWatering || false}
                                    isCurrentPlant={esp32Status.sensors?.currentPlant === index}
                                />
                            </Grid>
                        ))}
                    </Grid>

                    {/* Quick Actions */}
                    <Card sx={{ mb: 3 }}>
                        <CardContent>
                            <Typography variant="h6" component="h3" mb={2}>
                                Quick Actions
                            </Typography>
                            <Box display="flex" gap={2} flexWrap="wrap">
                                <Button
                                    variant="contained"
                                    startIcon={<IconSettings />}
                                    onClick={() => setSettingsDialog(true)}
                                >
                                    Settings
                                </Button>
                                <Button
                                    variant="outlined"
                                    startIcon={<IconHistory />}
                                    onClick={fetchAnalytics}
                                >
                                    View Analytics
                                </Button>
                            </Box>
                        </CardContent>
                    </Card>

                    {/* Analytics Preview */}
                    {analytics && (
                        <Card>
                            <CardContent>
                                <Typography variant="h6" component="h3" mb={2}>
                                    Analytics (Last 7 Days)
                                </Typography>
                                <Grid container spacing={2}>
                                    <Grid item xs={12} sm={6} md={3}>
                                        <Typography variant="body2" color="text.secondary">
                                            Total Readings
                                        </Typography>
                                        <Typography variant="h6">
                                            {analytics.analytics?.total_readings || 0}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} sm={6} md={3}>
                                        <Typography variant="body2" color="text.secondary">
                                            Watering Events
                                        </Typography>
                                        <Typography variant="h6">
                                            {analytics.analytics?.total_watering_events || 0}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} sm={6} md={3}>
                                        <Typography variant="body2" color="text.secondary">
                                            Avg Water Level
                                        </Typography>
                                        <Typography variant="h6">
                                            {Math.round(analytics.analytics?.average_water_level || 0)}%
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} sm={6} md={3}>
                                        <Typography variant="body2" color="text.secondary">
                                            System Status
                                        </Typography>
                                        <Typography variant="h6" color="success.main">
                                            Active
                                        </Typography>
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>
                    )}
                </>
            )}

            {/* Watering Dialog */}
            <Dialog open={wateringDialog} onClose={() => setWateringDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Water Plant {selectedPlant + 1}</DialogTitle>
                <DialogContent>
                    <Box mb={2}>
                        <Typography variant="body2" color="text.secondary" mb={1}>
                            Watering Duration (ms)
                        </Typography>
                        <Slider
                            value={wateringDuration}
                            onChange={(e, value) => setWateringDuration(value)}
                            min={1000}
                            max={10000}
                            step={500}
                            marks
                            valueLabelDisplay="auto"
                        />
                        <Typography variant="body2" color="text.secondary">
                            Duration: {wateringDuration}ms ({wateringDuration / 1000}s)
                        </Typography>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setWateringDialog(false)}>
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        onClick={() => {
                            waterPlant(selectedPlant, wateringDuration);
                            setWateringDialog(false);
                        }}
                        disabled={loading}
                    >
                        Start Watering
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Settings Dialog */}
            <Dialog open={settingsDialog} onClose={() => setSettingsDialog(false)} maxWidth="md" fullWidth>
                <DialogTitle>ESP32 Settings</DialogTitle>
                <DialogContent>
                    <Typography variant="h6" component="h3" mb={2}>
                        Watering Settings
                    </Typography>
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Watering Duration (ms)"
                                type="number"
                                defaultValue={esp32Status?.thresholds?.watering_duration || 5000}
                                fullWidth
                                margin="normal"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Ignore Duration (ms)"
                                type="number"
                                defaultValue={esp32Status?.thresholds?.ignore_duration || 45000}
                                fullWidth
                                margin="normal"
                            />
                        </Grid>
                    </Grid>

                    <Divider sx={{ my: 2 }} />

                    <Typography variant="h6" component="h3" mb={2}>
                        System Settings
                    </Typography>
                    <FormControlLabel
                        control={<Switch defaultChecked={esp32Status?.settings?.auto_watering || true} />}
                        label="Auto Watering"
                    />
                    <FormControlLabel
                        control={<Switch defaultChecked={esp32Status?.settings?.manual_override || true} />}
                        label="Manual Override"
                    />
                    <FormControlLabel
                        control={<Switch defaultChecked={esp32Status?.settings?.notification_enabled || true} />}
                        label="Notifications"
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setSettingsDialog(false)}>
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        onClick={() => {
                            // Update settings logic here
                            setSettingsDialog(false);
                        }}
                    >
                        Save Settings
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default ESP32ControlPanel; 