import { useEffect, useState } from 'react';
import { useFarming } from '../../../contexts/FarmingContext';

// material-ui
import Grid from '@mui/material/Grid';
import {
  Typography,
  Box,
  LinearProgress,
  Chip,
  Card,
  CardContent,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Switch,
  FormControlLabel,
  Alert,
  Snackbar,
  Tooltip,
  Divider
} from '@mui/material';

// project imports
import { gridSpacing } from 'store/constant';

// assets
import {
  IconPlant,
  IconTemperature,
  IconDroplet,
  IconSun,
  IconAlertCircle,
  IconTrendingUp,
  IconTrendingDown,
  IconSettings,
  IconRefresh,
  IconWifi,
  IconWifiOff,
  IconDeviceMobile,
  IconGauge,
  IconClock,
  IconHistory
} from '@tabler/icons-react';

// ==============================|| VERTIFARM CONTROL PANEL ||============================== //

const greenAccent = 'success.main';

const StatCard = ({ title, value, icon, color, isLoading, trend, subtitle }) => (
  <Card
    sx={{
      height: '100%',
      background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
      borderRadius: 3,
      boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
      border: '1px solid rgba(0,0,0,0.05)',
      transition: 'all 0.3s ease',
      position: 'relative',
      overflow: 'hidden',
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
        '& .stat-icon': {
          transform: 'scale(1.1)',
        }
      },
      '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '4px',
        background: color === 'success' ? greenAccent : `${color}.main`,
        borderRadius: '3px 3px 0 0'
      }
    }}
  >
    <CardContent sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Box
          className="stat-icon"
          sx={{
            color: color === 'success' ? greenAccent : `${color}.main`,
            transition: 'transform 0.3s ease',
            p: 1,
            borderRadius: 2,
            bgcolor: color === 'success' ? 'success.50' : `${color}.50`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {icon}
        </Box>
        {trend && (
          <Chip
            icon={trend === 'up' ? <IconTrendingUp size={16} /> : <IconTrendingDown size={16} />}
            label={trend === 'up' ? 'Good' : 'Alert'}
            size="small"
            color={trend === 'up' ? 'success' : 'warning'}
            variant="outlined"
          />
        )}
      </Box>
      <Typography
        variant="h3"
        color={color === 'success' ? greenAccent : 'textPrimary'}
        gutterBottom
        sx={{ fontWeight: 700, mb: 1 }}
      >
        {isLoading ? '...' : value}
      </Typography>
      <Typography variant="subtitle1" color="textSecondary" sx={{ fontWeight: 500 }}>
        {title}
      </Typography>
      {subtitle && (
        <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
          {subtitle}
        </Typography>
      )}
    </CardContent>
  </Card>
);

const PotControlCard = ({ pot, onWater, onStopWater, onUpdateThresholds }) => {
  const [watering, setWatering] = useState(pot.watering || false);
  const [showThresholdDialog, setShowThresholdDialog] = useState(false);
  const [thresholds, setThresholds] = useState({
    min: pot.thresholds?.lower || 30,
    max: pot.thresholds?.upper || 70
  });

  const handleWater = () => {
    setWatering(true);
    onWater(pot.id);
    setTimeout(() => setWatering(false), 5000); // Auto-stop after 5 seconds
  };

  const handleStopWater = () => {
    setWatering(false);
    onStopWater(pot.id);
  };

  const getMoistureColor = (moisture) => {
    if (moisture < 30) return '#f44336';
    if (moisture < 60) return '#ff9800';
    return '#4caf50';
  };

  const getMoistureStatus = (moisture) => {
    if (moisture < 30) return 'Critical';
    if (moisture < 60) return 'Low';
    return 'Good';
  };

  return (
    <Card sx={{
      height: '100%',
      background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
      borderRadius: 3,
      boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
      border: '1px solid rgba(0,0,0,0.05)',
      transition: 'all 0.3s ease',
      '&:hover': {
        transform: 'translateY(-2px)',
        boxShadow: '0 8px 30px rgba(0,0,0,0.12)'
      }
    }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            {pot.name}
          </Typography>
          <Chip
            label={getMoistureStatus(pot.soilMoisture)}
            color={pot.soilMoisture < 30 ? 'error' : pot.soilMoisture < 60 ? 'warning' : 'success'}
            size="small"
          />
        </Box>

        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body2" color="textSecondary">
              Soil Moisture
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 700, color: getMoistureColor(pot.soilMoisture) }}>
              {pot.soilMoisture}%
            </Typography>
          </Box>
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

        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
            Thresholds: {pot.thresholds?.lower || 30}% - {pot.thresholds?.upper || 70}%
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Watering Duration: {pot.wateringDuration || 27} seconds
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant={watering ? "outlined" : "contained"}
            color="primary"
            size="small"
            startIcon={<IconDroplet size={16} />}
            onClick={watering ? handleStopWater : handleWater}
            disabled={watering}
            sx={{ flex: 1 }}
          >
            {watering ? 'Watering...' : 'Water Now'}
          </Button>
          <Tooltip title="Configure Thresholds">
            <IconButton
              size="small"
              onClick={() => setShowThresholdDialog(true)}
              sx={{ color: 'text.secondary' }}
            >
              <IconSettings size={16} />
            </IconButton>
          </Tooltip>
        </Box>

        {/* Threshold Configuration Dialog */}
        <Dialog open={showThresholdDialog} onClose={() => setShowThresholdDialog(false)}>
          <DialogTitle>Configure Thresholds for {pot.name}</DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2 }}>
              <TextField
                label="Minimum Moisture (%)"
                type="number"
                value={thresholds.min}
                onChange={(e) => setThresholds(prev => ({ ...prev, min: parseInt(e.target.value) }))}
                fullWidth
                sx={{ mb: 2 }}
              />
              <TextField
                label="Maximum Moisture (%)"
                type="number"
                value={thresholds.max}
                onChange={(e) => setThresholds(prev => ({ ...prev, max: parseInt(e.target.value) }))}
                fullWidth
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowThresholdDialog(false)}>Cancel</Button>
            <Button
              onClick={() => {
                onUpdateThresholds(pot.id, thresholds);
                setShowThresholdDialog(false);
              }}
              variant="contained"
            >
              Save
            </Button>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
};

export default function Dashboard() {
  const [isLoading, setLoading] = useState(true);
  const [showSnackbar, setShowSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');
  const {
    sensorData,
    towerConfig,
    pots,
    startWatering,
    stopWatering,
    updateThresholds
  } = useFarming();

  useEffect(() => {
    setLoading(false);
  }, []);

  const handleWaterPot = (potId) => {
    startWatering(potId);
    setSnackbarMessage('Watering started for pot');
    setSnackbarSeverity('info');
    setShowSnackbar(true);
  };

  const handleStopWaterPot = (potId) => {
    stopWatering(potId);
    setSnackbarMessage('Watering stopped for pot');
    setSnackbarSeverity('warning');
    setShowSnackbar(true);
  };

  const handleUpdateThresholds = (potId, newThresholds) => {
    // Update thresholds logic here
    setSnackbarMessage('Thresholds updated successfully');
    setSnackbarSeverity('success');
    setShowSnackbar(true);
  };

  const getSystemStatus = () => {
    if (sensorData.temperature > 28 || sensorData.humidity < 40 || sensorData.soilMoisture < 30) {
      return { status: 'Warning', color: 'warning' };
    }
    return { status: 'Healthy', color: 'success' };
  };

  const systemStatus = getSystemStatus();

  return (
    <Box sx={{
      p: 3,
      background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
      minHeight: '100vh'
    }}>
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box>
            <Typography
              variant="h2"
              gutterBottom
              sx={{
                color: greenAccent,
                fontWeight: 900,
                textShadow: '0 2px 4px rgba(0,0,0,0.1)',
                mb: 1
              }}
            >
              Vertifarm Control Panel
            </Typography>
            <Typography variant="subtitle1" color="textSecondary" sx={{ fontWeight: 500 }}>
              Real-time monitoring and control of your smart farming system
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Chip
              icon={<IconWifi size={16} />}
              label="ESP32 Connected"
              color="success"
              variant="outlined"
            />
            <Chip
              icon={systemStatus.color === 'success' ? <IconTrendingUp size={16} /> : <IconAlertCircle size={16} />}
              label={systemStatus.status}
              color={systemStatus.color}
              variant="filled"
            />
          </Box>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Stats Row */}
        <Grid item xs={12}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Active Plants"
                value={sensorData.activePlants !== undefined ? sensorData.activePlants : '4'}
                icon={<IconPlant size={32} />}
                color="success"
                isLoading={isLoading}
                trend="up"
                subtitle="Plants being monitored"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Temperature"
                value={sensorData.temperature !== undefined ? `${sensorData.temperature.toFixed(1)}°C` : '24.0°C'}
                icon={<IconTemperature size={32} />}
                color="warning"
                isLoading={isLoading}
                trend={sensorData.temperature > 28 ? 'down' : 'up'}
                subtitle="Current ambient temperature"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Humidity"
                value={sensorData.humidity !== undefined ? `${sensorData.humidity.toFixed(1)}%` : '78.0%'}
                icon={<IconDroplet size={32} />}
                color="info"
                isLoading={isLoading}
                trend={sensorData.humidity < 40 ? 'down' : 'up'}
                subtitle="Relative humidity level"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Light Level"
                value={sensorData.lightIntensity !== undefined ? `${sensorData.lightIntensity.toFixed(1)} lux` : '482.0 lux'}
                icon={<IconSun size={32} />}
                color="primary"
                isLoading={isLoading}
                trend="up"
                subtitle="Light intensity reading"
              />
            </Grid>
          </Grid>
        </Grid>

        {/* Tower Information */}
        <Grid item xs={12} md={4}>
          <Card sx={{
            height: '100%',
            background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
            borderRadius: 3,
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
            border: '1px solid rgba(0,0,0,0.05)',
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: '0 8px 30px rgba(0,0,0,0.12)'
            }
          }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <Box sx={{
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: 'success.50',
                  color: greenAccent,
                  mr: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <IconDeviceMobile size={24} />
                </Box>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: 'textPrimary' }}>
                    System Status
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    ESP32 & Tower Information
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography variant="h5" fontWeight={700} sx={{ color: greenAccent, mb: 1 }}>
                  {towerConfig.name || 'tower_01'}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Chip
                    label={`${sensorData.activePlants !== undefined ? sensorData.activePlants : 4} plants`}
                    color="success"
                    variant="outlined"
                    size="small"
                  />
                  <Chip
                    label={towerConfig.status && typeof towerConfig.status === 'string' ? `${towerConfig.status.charAt(0).toUpperCase() + towerConfig.status.slice(1)}` : 'Active'}
                    color={towerConfig.status === 'active' ? 'success' : 'warning'}
                    variant="filled"
                    size="small"
                  />
                </Box>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                  ESP32 Connection
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <IconWifi size={16} color="green" />
                  <Typography variant="body2">Connected to Firebase</Typography>
                </Box>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                  Last Update
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <IconClock size={16} />
                  <Typography variant="body2">
                    {new Date().toLocaleTimeString()}
                  </Typography>
                </Box>
              </Box>

              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                  Average Soil Moisture
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <IconGauge size={16} />
                  <Typography variant="body2">
                    {sensorData.soilMoisture ? `${sensorData.soilMoisture.toFixed(1)}%` : 'N/A'}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Pot Controls */}
        <Grid item xs={12} md={8}>
          <Card sx={{
            height: '100%',
            background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
            borderRadius: 3,
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
            border: '1px solid rgba(0,0,0,0.05)',
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: '0 8px 30px rgba(0,0,0,0.12)'
            }
          }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <Box sx={{
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: 'primary.50',
                  color: 'primary.main',
                  mr: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <IconDroplet size={24} />
                </Box>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: 'textPrimary' }}>
                    Pot Controls
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Manual watering and threshold management
                  </Typography>
                </Box>
              </Box>

              <Grid container spacing={2}>
                {pots.map((pot) => (
                  <Grid item xs={12} sm={6} key={pot.id}>
                    <PotControlCard
                      pot={pot}
                      onWater={handleWaterPot}
                      onStopWater={handleStopWaterPot}
                      onUpdateThresholds={handleUpdateThresholds}
                    />
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Snackbar for notifications */}
      <Snackbar
        open={showSnackbar}
        autoHideDuration={3000}
        onClose={() => setShowSnackbar(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setShowSnackbar(false)}
          severity={snackbarSeverity}
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
