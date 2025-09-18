import { useState, useEffect } from 'react';
import { useFarming } from '../../../contexts/FarmingContext';
import { getDatabase, ref, set } from 'firebase/database';
import { app } from '../../../firebase/config';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Switch,
  FormControlLabel,
  Button,
  Divider,
  Alert,
  IconButton,
  TextField,
  Snackbar,
  Table,
  TableHead,
  TableBody,
  TableCell,
  TableRow,
  TableContainer,
  Paper,
  Chip,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Slider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tooltip,
  TablePagination
} from '@mui/material';
import {
  PlayArrow,
  Stop,
  Settings,
  Edit,
  WaterDrop,
  Save,
  Cancel,
  Warning,
  CheckCircle,
  Error,
  Timer,
  Visibility,
  Add,
  Remove,
  AutoMode
} from '@mui/icons-material';

const PotCard = ({
  pot,
  onManualWater,
  onStopWatering,
  onConfigChange,
  isWatering,
  currentWateringPot,
  wateringDuration,
  onWateringDurationChange,
  onSetWateringDuration,
  lowMoistureAlert,
  lowThreshold,
  wateringStartTimes
}) => {
  const getMoistureColor = (moisture) => {
    if (moisture < lowThreshold) return '#f44336';
    if (moisture < 60) return '#ff9800';
    return '#4caf50';
  };

  const getMoistureStatus = (moisture) => {
    if (moisture < lowThreshold) return 'Critical';
    if (moisture < 60) return 'Low';
    return 'Good';
  };

  const [showConfigDialog, setShowConfigDialog] = useState(false);
  const [tempDuration, setTempDuration] = useState(pot.wateringDuration || 27);
  const [progressValue, setProgressValue] = useState(0);
  const [remainingTime, setRemainingTime] = useState(0);

  // Calculate watering progress
  useEffect(() => {
    if (pot.watering && wateringStartTimes[pot.id]) {
      const interval = setInterval(() => {
        const currentTime = Date.now();
        const startTime = wateringStartTimes[pot.id];
        const totalDuration = (pot.wateringDuration || 27) * 1000; // Convert to milliseconds
        const elapsed = currentTime - startTime;
        const remaining = Math.max(0, totalDuration - elapsed);

        const progress = Math.max(0, Math.min(100, ((totalDuration - remaining) / totalDuration) * 100));
        setProgressValue(progress);
        setRemainingTime(Math.ceil(remaining / 1000)); // Convert back to seconds
      }, 100); // Update every 100ms for smooth progress

      return () => clearInterval(interval);
    } else {
      setProgressValue(0);
      setRemainingTime(0);
    }
  }, [pot.watering, wateringStartTimes, pot.id, pot.wateringDuration]);

  const handleSaveConfig = () => {
    onSetWateringDuration(pot.id, tempDuration);
    setShowConfigDialog(false);
  };

  return (
    <>
      <Card sx={{
        height: 450, // Fixed height
        minHeight: 450, // Ensure minimum height
        maxHeight: 450, // Ensure maximum height
        width: 400, // Fixed width
        minWidth: 400, // Ensure minimum width
        maxWidth: 400, // Ensure maximum widt
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 3,
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        transition: 'all 0.3s ease',
        border: '1px solid #e0e0e0',
        '&:hover': {
          boxShadow: '0 8px 30px rgba(0,0,0,0.15)',
          transform: 'translateY(-2px)'
        }
      }}>
        <CardContent sx={{
          p: 3,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          overflow: 'visible' // Allow buttons to be visible
        }}>
          {/* Header */}
          <Box mb={2}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {pot.name}
            </Typography>
            <Box display="flex" alignItems="center" gap={1} mt={1}>
              <Chip
                label={getMoistureStatus(pot.soilMoisture)}
                color={pot.soilMoisture < lowThreshold ? 'error' : pot.soilMoisture < 60 ? 'warning' : 'success'}
                size="small"
              />
            </Box>
          </Box>

          {/* Low Moisture Alert - Always reserve space */}
          <Box sx={{ mb: 2, minHeight: lowMoistureAlert && pot.soilMoisture < lowThreshold ? 'auto' : '60px' }}>
            {lowMoistureAlert && pot.soilMoisture < lowThreshold ? (
              <Alert severity="error" sx={{ maxHeight: 60, overflow: 'hidden' }}>
                <Typography variant="body2" sx={{ fontSize: '0.75rem', lineHeight: 1.2 }}>
                  Low moisture detected! Moisture level: {pot.soilMoisture}% (Threshold: {lowThreshold}%)
                </Typography>
              </Alert>
            ) : (
              <Box sx={{ height: '60px' }} />
            )}
          </Box>

          {/* Soil Moisture Level */}
          <Box mb={2}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Soil Moisture Level
            </Typography>
            <Box display="flex" alignItems="center" gap={2} mb={1}>
              <Box sx={{ flexGrow: 1 }}>
                <LinearProgress
                  variant="determinate"
                  value={pot.soilMoisture}
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: '#e0e0e0',
                    '& .MuiLinearProgress-bar': {
                      backgroundColor: getMoistureColor(pot.soilMoisture),
                      borderRadius: 4
                    }
                  }}
                />
              </Box>
              <Typography
                variant="body2"
                sx={{
                  color: getMoistureColor(pot.soilMoisture),
                  fontWeight: 700,
                  fontSize: '1.1rem',
                  minWidth: 60
                }}
              >
                {pot.soilMoisture}%
              </Typography>
            </Box>
          </Box>

          {/* Watering Duration Display */}
          <Box mb={2}>
            <Typography variant="body2" color="text.secondary">
              Watering Duration: {pot.wateringDuration || 27} seconds
            </Typography>
          </Box>

          {/* Watering Progress Bar - Always reserve space */}
          <Box mb={2} sx={{ minHeight: pot.watering ? 'auto' : '50px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            {pot.watering ? (
              <>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="body2" color="primary" sx={{ fontWeight: 600 }}>
                    Watering in Progress
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {remainingTime}s remaining
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={progressValue}
                  sx={{
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: '#e3f2fd',
                    '& .MuiLinearProgress-bar': {
                      backgroundColor: '#2196f3',
                      borderRadius: 3,
                      transition: 'transform 0.1s linear'
                    }
                  }}
                />
              </>
            ) : (
              <Box sx={{ height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                  Ready to water
                </Typography>
              </Box>
            )}
          </Box>

          {/* Watering Controls */}
          <Box display="flex" gap={1} mt="auto" sx={{ pt: 1, pb: 1, minHeight: '50px', alignItems: 'center' }}>
            {pot.watering ? (
              <Button
                variant="outlined"
                color="error"
                size="small"
                startIcon={<Stop />}
                onClick={() => onStopWatering(pot.id)}
                sx={{ flex: 1 }}
              >
                Stop Watering
              </Button>
            ) : (
              <Button
                variant="contained"
                color="primary"
                size="small"
                startIcon={<WaterDrop />}
                onClick={() => onManualWater(pot.id)}
                sx={{ flex: 1 }}
              >
                Start Watering
              </Button>
            )}
            <Tooltip title="Configure Duration">
              <IconButton
                size="small"
                onClick={() => setShowConfigDialog(true)}
                sx={{ color: 'text.secondary' }}
              >
                <Settings />
              </IconButton>
            </Tooltip>
          </Box>
        </CardContent>
      </Card>

      {/* Configuration Dialog */}
      <Dialog open={showConfigDialog} onClose={() => setShowConfigDialog(false)}>
        <DialogTitle>Configure Watering Duration</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Typography gutterBottom>
              Watering Duration: {tempDuration} seconds
            </Typography>
            <Slider
              value={tempDuration}
              onChange={(e, value) => setTempDuration(value)}
              min={1}
              max={10}
              step={1}
              marks
              valueLabelDisplay="auto"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowConfigDialog(false)}>Cancel</Button>
          <Button onClick={handleSaveConfig} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

const SystemStatusCard = ({ sensorData, towerConfig, autoModeActive, lowThreshold }) => {
  const getSystemStatus = () => {
    if (sensorData.temperature > 28 || sensorData.humidity < 40 || sensorData.soilMoisture < lowThreshold) {
      return { color: '#ff9800', status: 'Warning', icon: <Warning /> };
    }
    return { color: '#4caf50', status: 'System Healthy', icon: <CheckCircle /> };
  };

  const status = getSystemStatus();

  return (
    <Card sx={{ mb: 3, borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" alignItems="center" gap={2} mb={2}>
          {status.icon}
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            System Status
          </Typography>
        </Box>

        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: status.color
                }}
              />
              <Typography variant="body2">
                {status.status}
              </Typography>
            </Box>

            <Typography variant="body2" color="text.secondary">
              Tower: {towerConfig.name || 'tower_01'}
            </Typography>
            {autoModeActive && (
              <Typography variant="body2" color="primary">
                Auto Mode Active (Threshold: {lowThreshold}%)
              </Typography>
            )}
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              Active Plants: {sensorData.activePlants || 0}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Last Update: {new Date().toLocaleTimeString()}
            </Typography>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

const SensorDataCard = ({ sensorData }) => {
  return (
    <Card sx={{ mb: 3, borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
          Environmental Sensors
        </Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={3}>
            <Box textAlign="center">
              <Typography variant="h4" color="primary" sx={{ fontWeight: 700 }}>
                {sensorData.temperature !== undefined ? `${sensorData.temperature.toFixed(1)}°C` : '--'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Temperature
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Box textAlign="center">
              <Typography variant="h4" color="primary" sx={{ fontWeight: 700 }}>
                {sensorData.humidity !== undefined ? `${sensorData.humidity.toFixed(1)}%` : '--'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Humidity
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Box textAlign="center">
              <Typography variant="h4" color="primary" sx={{ fontWeight: 700 }}>
                {sensorData.lightIntensity !== undefined ? `${sensorData.lightIntensity.toFixed(1)} lux` : '--'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Light Level
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Box textAlign="center">
              <Typography variant="h4" color="primary" sx={{ fontWeight: 700 }}>
                {sensorData.soilMoisture !== undefined ? `${sensorData.soilMoisture.toFixed(1)}%` : '--'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Avg Soil Moisture
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

const WateringHistoryCard = ({ wateringHistory, onClearLogs }) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [clearLogsDialogOpen, setClearLogsDialogOpen] = useState(false);

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleClearLogs = () => {
    onClearLogs();
    setClearLogsDialogOpen(false);
  };

  return (
    <Card sx={{ mb: 3, borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Recent Watering History
          </Typography>
          {wateringHistory.length > 0 && (
            <Button
              variant="outlined"
              color="error"
              size="small"
              onClick={() => setClearLogsDialogOpen(true)}
              sx={{ textTransform: 'none' }}
            >
              Clear Logs
            </Button>
          )}
        </Box>

        {wateringHistory.length === 0 ? (
          <Typography color="text.secondary">No watering events recorded yet.</Typography>
        ) : (
          <>
            <TableContainer component={Paper} sx={{ maxHeight: 400 }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Time</TableCell>
                    <TableCell>Pot</TableCell>
                    <TableCell>Event</TableCell>
                    <TableCell>Moisture</TableCell>
                    <TableCell>Duration</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {wateringHistory
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((event, idx) => (
                      <TableRow key={idx}>
                        <TableCell>
                          {formatDate(event.timestamp)}
                        </TableCell>
                        <TableCell>Pot {event.potId}</TableCell>
                        <TableCell>
                          <Chip
                            label={event.eventType}
                            color={event.eventType === 'start' ? 'primary' : 'success'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>{event.startMoisture || event.endMoisture || 'N/A'}%</TableCell>
                        <TableCell>
                          {event.eventType === 'start' ? (
                            <Typography sx={{ color: 'primary.main', fontWeight: 600 }}>
                              watering
                            </Typography>
                          ) : (
                            event.duration ? `${event.duration}s` : 'N/A'
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              component="div"
              count={wateringHistory.length}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[5, 10, 25, 50]}
            />
          </>
        )}

        {/* Clear Logs Confirmation Dialog */}
        <Dialog open={clearLogsDialogOpen} onClose={() => setClearLogsDialogOpen(false)}>
          <DialogTitle>Clear Watering History</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to clear all watering history? This action cannot be undone.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setClearLogsDialogOpen(false)} color="primary">
              Cancel
            </Button>
            <Button onClick={handleClearLogs} color="error" variant="contained">
              Clear All Logs
            </Button>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
};

const ControlPanel = () => {
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [wateringDuration, setWateringDuration] = useState(27);
  const [autoMode, setAutoMode] = useState(false);
  const [lowMoistureAlert, setLowMoistureAlert] = useState(true);
  const [lowThreshold, setLowThreshold] = useState(30);

  // Use the same data source as Dashboard
  const {
    sensorData,
    towerConfig,
    pots,
    startWatering,
    stopWatering,
    wateringHistory,
    updatePotWateringDuration,
    clearWateringHistory,
    wateringStartTimes
  } = useFarming();



  // Universal auto watering logic
  useEffect(() => {
    if (autoMode) {
      pots.forEach(pot => {
        if (pot.soilMoisture < lowThreshold && !pot.watering) {
          // Start automatic watering
          handleAutoWater(pot.id);
        }
      });
    }
  }, [pots, autoMode, lowThreshold]);

  // Automatic watering duration management
  useEffect(() => {
    const interval = setInterval(() => {
      const currentTime = Date.now();

      pots.forEach(pot => {
        if (pot.watering && wateringStartTimes[pot.id]) {
          const wateringDurationMs = (pot.wateringDuration || 27) * 1000; // Convert seconds to milliseconds
          const elapsedTime = currentTime - wateringStartTimes[pot.id];

          if (elapsedTime >= wateringDurationMs) {
            // Stop watering after duration expires
            handleStopWatering(pot.id);
          }
        }
      });
    }, 1000); // Check every second

    return () => clearInterval(interval);
  }, [pots, wateringStartTimes]);

  const handleManualWater = async (potId) => {
    try {
      startWatering(potId);
      setSnackbar({
        open: true,
        message: `Manual watering started for ${potId}`,
        severity: 'success'
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to start watering',
        severity: 'error'
      });
    }
  };

  const handleStopWatering = async (potId) => {
    try {
      stopWatering(potId);
      setSnackbar({
        open: true,
        message: `Watering stopped for ${potId}`,
        severity: 'info'
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to stop watering',
        severity: 'error'
      });
    }
  };

  const handleAutoWater = async (potId) => {
    try {
      startWatering(potId);
      setSnackbar({
        open: true,
        message: `Automatic watering started for ${potId} (moisture below ${lowThreshold}%)`,
        severity: 'info'
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to start automatic watering',
        severity: 'error'
      });
    }
  };

  const handleToggleAutoMode = () => {
    const newAutoMode = !autoMode;
    setAutoMode(newAutoMode);

    // If switching to manual mode, stop all currently watering pots
    if (!newAutoMode) {
      pots.forEach(pot => {
        if (pot.watering) {
          handleStopWatering(pot.id);
        }
      });
    }

    setSnackbar({
      open: true,
      message: `Auto mode ${newAutoMode ? 'enabled' : 'disabled'} (threshold: ${lowThreshold}%)${!newAutoMode ? ' - All watering stopped' : ''}`,
      severity: 'info'
    });
  };

  const handleSetWateringDuration = (potId, duration) => {
    // Update watering duration for the pot in the context
    updatePotWateringDuration(potId, duration);

    setSnackbar({
      open: true,
      message: `Watering duration set to ${duration} seconds for ${potId}`,
      severity: 'success'
    });
  };

  const handleConfigChange = async (potId) => {
    try {
      setSnackbar({
        open: true,
        message: `Configuration updated for ${potId}`,
        severity: 'success'
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to update configuration',
        severity: 'error'
      });
    }
  };



  return (
    <Box sx={{ p: 3, backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      <Typography variant="h3" gutterBottom sx={{ fontWeight: 700, color: '#2c3e50' }}>
        Vertifarm Control Panel
      </Typography>

      <Divider sx={{ my: 3 }} />

      {/* System Status */}
      <SystemStatusCard sensorData={sensorData} towerConfig={towerConfig} autoModeActive={autoMode} lowThreshold={lowThreshold} />

      {/* Sensor Data */}
      <SensorDataCard sensorData={sensorData} />

      {/* Auto Mode Controls */}
      <Card sx={{ mb: 3, borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
        <CardContent sx={{ p: 3 }}>
          <Box display="flex" alignItems="center" gap={3}>
            <Box display="flex" alignItems="center" gap={2}>
              <Typography variant="body2">Low Threshold:</Typography>
              <TextField
                type="number"
                value={lowThreshold}
                onChange={(e) => setLowThreshold(Number(e.target.value))}
                size="small"
                sx={{ width: 80 }}
                inputProps={{ min: 10, max: 50 }}
              />
              <Typography variant="body2">%</Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>



      {/* Individual Pot Controls */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h5" gutterBottom sx={{ mb: 3, color: '#2c3e50', fontWeight: 600 }}>
          Individual Pot Controls
        </Typography>

        {/* Debug info */}
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Number of pots loaded: {pots.length}
        </Typography>

        <Grid container spacing={3}>
          {pots.length > 0 ? (
            pots.map((pot) => (
              <Grid item xs={12} sm={6} md={6} key={pot.id} sx={{ width: 400, minWidth: 400 }}>
                <PotCard
                  pot={pot}
                  onManualWater={handleManualWater}
                  onStopWatering={handleStopWatering}
                  onConfigChange={handleConfigChange}
                  isWatering={pot.watering}
                  currentWateringPot={-1}
                  wateringDuration={wateringDuration}
                  onWateringDurationChange={setWateringDuration}
                  onSetWateringDuration={handleSetWateringDuration}
                  lowMoistureAlert={lowMoistureAlert}
                  lowThreshold={lowThreshold}
                  wateringStartTimes={wateringStartTimes}
                />
              </Grid>
            ))
          ) : (
            // Show default pots if none are loaded
            [1, 2, 3, 4].map((potNum) => (
              <Grid item xs={12} sm={6} md={6} key={`default_pot_${potNum}`} sx={{ width: 400, minWidth: 400 }}>
                <PotCard
                  pot={{
                    id: `tower_01_pot${potNum}`,
                    name: `Pot ${potNum}`,
                    towerId: 'tower_01',
                    soilMoisture: 50,
                    watering: false,
                    thresholds: { lower: 30, upper: 70 },
                    wateringDuration: 27
                  }}
                  onManualWater={handleManualWater}
                  onStopWatering={handleStopWatering}
                  onConfigChange={handleConfigChange}
                  isWatering={false}
                  currentWateringPot={-1}
                  wateringDuration={wateringDuration}
                  onWateringDurationChange={setWateringDuration}
                  onSetWateringDuration={handleSetWateringDuration}
                  lowMoistureAlert={lowMoistureAlert}
                  lowThreshold={lowThreshold}
                  wateringStartTimes={wateringStartTimes}
                />
              </Grid>
            ))
          )}
        </Grid>
      </Box>

      {/* Watering History */}
      <WateringHistoryCard wateringHistory={wateringHistory} onClearLogs={clearWateringHistory} />

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      <style>{`
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.5; }
          100% { opacity: 1; }
        }
      `}</style>
    </Box>
  );
};

export default ControlPanel; 