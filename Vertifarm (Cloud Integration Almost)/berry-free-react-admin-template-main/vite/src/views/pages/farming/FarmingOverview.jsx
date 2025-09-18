import React from 'react';
import { Grid, Card, CardContent, Typography, Box } from '@mui/material';
import { IconTemperature, IconDroplet, IconSun, IconPlant } from '@tabler/icons-react';
import { useFarming } from '../../../contexts/FarmingContext';

const getMoistureStatus = (moisture) => {
  if (moisture < 35) return 'Low';
  if (moisture < 60) return 'Normal';
  return 'High';
};

const getMoistureColor = (moisture) => {
  if (moisture < 35) return 'error.main';
  if (moisture < 60) return '#ffb300'; // Stronger amber/yellow
  return 'success.main';
};

const getWaveColor = (pot) => pot.watering ? '#2196f3' : '#2196f3'; // Always blue for water
const getPotBorderColor = (pot) => pot.watering ? '#2196f3' : getMoistureColor(pot.soilMoisture);

const TowerDiagram = ({ pots }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', my: 4 }}>
    <Box sx={{ width: 70, height: 300, bgcolor: '#e0e0e0', borderRadius: 12, position: 'relative', mb: 2 }}>
      {/* Pots: 2 top, 2 bottom */}
      {pots.map((pot, idx) => (
        <Box key={pot.id} sx={{
          position: 'absolute',
          left: idx % 2 === 0 ? -55 : 70,
          top: idx < 2 ? 40 : 200,
          width: 50,
          height: 50,
          bgcolor: 'background.paper',
          border: '3px solid',
          borderColor: getPotBorderColor(pot),
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 3,
          overflow: 'hidden',
        }}>
          <Box sx={{ width: 36, height: 36, borderRadius: '50%', overflow: 'hidden', bgcolor: '#e0e0e0', position: 'relative' }}>
            {/* SVG animated wave for water */}
            <svg width="36" height="36" style={{ position: 'absolute', bottom: 0, left: 0, zIndex: 1 }}>
              <defs>
                <linearGradient id={`waveColor${pot.id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={getWaveColor(pot)} stopOpacity="0.8" />
                  <stop offset="100%" stopColor={getWaveColor(pot)} stopOpacity="0.5" />
                </linearGradient>
                <clipPath id={`clipPot${pot.id}`}> <circle cx="18" cy="18" r="18" /> </clipPath>
              </defs>
              <g clipPath={`url(#clipPot${pot.id})`}>
                <WaveSVG moisture={pot.soilMoisture} color={`url(#waveColor${pot.id})`} />
                {pot.watering && <RainSVG />}
              </g>
            </svg>
            {/* Overlay moisture percentage */}
            <Box sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 2,
              color: '#1565c0',
              fontWeight: 'bold',
              fontSize: 14,
              textShadow: '0 1px 2px #fff',
            }}>
              {pot.soilMoisture !== undefined ? `${Math.round(pot.soilMoisture)}%` : 'N/A'}
            </Box>
          </Box>
        </Box>
      ))}
    </Box>
    <Typography variant="caption" color="textSecondary">Tower Diagram</Typography>
  </Box>
);

// SVG Rain animation
const RainSVG = () => (
  <svg width="36" height="36" style={{ position: 'absolute', top: 0, left: 0, zIndex: 2, pointerEvents: 'none' }}>
    {[6, 12, 18, 24, 30].map((x, i) => (
      <g key={i}>
        <line
          x1={x}
          y1={2}
          x2={x - 2 + (i % 2) * 4}
          y2={16}
          stroke="#2196f3"
          strokeWidth="2"
          strokeDasharray="4,4"
        >
          <animate
            attributeName="y1"
            values="2;20;2"
            dur="0.8s"
            repeatCount="indefinite"
            begin={`${i * 0.15}s`}
          />
          <animate
            attributeName="y2"
            values="16;36;16"
            dur="0.8s"
            repeatCount="indefinite"
            begin={`${i * 0.15}s`}
          />
        </line>
      </g>
    ))}
  </svg>
);

// SVG Wave component
const WaveSVG = ({ moisture, color }) => {
  // moisture: 0-100, fill from bottom
  // Animate wave horizontally
  const waveHeight = 36 * (1 - moisture / 100);
  return (
    <svg width="36" height="36" style={{ position: 'absolute', left: 0, bottom: 0 }}>
      <g>
        <animateTransform attributeName="transform" attributeType="XML" type="translate" from="0 0" to="18 0" dur="2s" repeatCount="indefinite" />
        <path
          d={`M0,${waveHeight + 6} Q9,${waveHeight - 4} 18,${waveHeight + 6} T36,${waveHeight + 6} V36 H0 Z`}
          fill={color}
          opacity="0.9"
        />
      </g>
    </svg>
  );
};

const SensorCard = ({ title, value, unit, icon, status }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'normal':
        return 'success.main';
      case 'warning':
        return 'warning.main';
      case 'critical':
        return 'error.main';
      default:
        return 'success.main';
    }
  };

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box display="flex" alignItems="center" mb={2}>
          <Box
            sx={{
              bgcolor: `${getStatusColor(status)}20`,
              p: 1,
              borderRadius: 2,
              mr: 2
            }}
          >
            {icon}
          </Box>
          <Typography variant="h6" color="textSecondary">
            {title}
          </Typography>
        </Box>
        <Typography variant="h3" color={getStatusColor(status)} fontWeight="bold">
          {value}
          <Typography component="span" variant="h5" color="textSecondary">
            {unit}
          </Typography>
        </Typography>
      </CardContent>
    </Card>
  );
};

const FarmingOverview = () => {
  const { sensorData, pots } = useFarming();
  // Find pots needing attention
  const alerts = (pots || []).filter(pot => pot.soilMoisture < 35).map(pot => `${pot.name}: Low moisture!`);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h2" gutterBottom>
        Farming Overview
      </Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <SensorCard
            title="Temperature"
            value={sensorData.temperature !== undefined ? sensorData.temperature.toFixed(1) : 'N/A'}
            unit="°C"
            icon={<IconTemperature size={32} color="#388e3c" />}
            status="normal"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <SensorCard
            title="Humidity"
            value={sensorData.humidity !== undefined ? sensorData.humidity.toFixed(1) : 'N/A'}
            unit="%"
            icon={<IconDroplet size={32} color="#388e3c" />}
            status="normal"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <SensorCard
            title="Soil Moisture"
            value={sensorData.soilMoisture !== undefined ? sensorData.soilMoisture.toFixed(1) : 'N/A'}
            unit="%"
            icon={<IconPlant size={32} color="#388e3c" />}
            status="normal"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <SensorCard
            title="Light Level"
            value={sensorData.lightIntensity !== undefined ? sensorData.lightIntensity.toFixed(1) : 'N/A'}
            unit="lux"
            icon={<IconSun size={32} color="#388e3c" />}
            status="normal"
          />
        </Grid>
      </Grid>

      {/* Tower Diagram */}
      <TowerDiagram pots={pots || []} />

      {/* Pot Details Panel */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h5" sx={{ color: 'success.main', fontWeight: 700, mb: 2 }}>
          Pot Details
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
          {pots.map((pot) => (
            <Box
              key={pot.id}
              sx={{
                p: 2,
                borderRadius: 2,
                bgcolor: 'background.default',
                boxShadow: 1,
                border: '2px solid',
                borderColor: pot.soilMoisture < 35 ? 'error.main' : pot.soilMoisture < 60 ? 'warning.main' : 'success.main',
                minHeight: 120,
                minWidth: 250,
                maxWidth: 300,
                flex: '1 1 250px',
                mb: 2,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
              }}
            >
              <Typography variant="subtitle2" fontWeight={700}>{pot.name}</Typography>
              <Typography variant="body2">Moisture: <b>{pot.soilMoisture !== undefined ? pot.soilMoisture : 'N/A'}%</b> ({pot.soilMoisture < 35 ? 'Low' : pot.soilMoisture < 60 ? 'Normal' : 'High'})</Typography>
              <Typography variant="body2">Status: {pot.watering ? 'Watering' : 'Idle'}</Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
};

export default FarmingOverview; 