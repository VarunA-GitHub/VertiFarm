import { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid
} from '@mui/material';
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { useFarming } from '../../../contexts/FarmingContext';

const buildSoilMoistureSeries = (wateringHistory, potId, currentMoisture) => {
  if (!wateringHistory) return [];
  const potEvents = wateringHistory.filter(event => event.potId === potId);
  const points = [];

  // Add watering history points
  potEvents.forEach(event => {
    if (event.eventType === 'start' && event.startMoisture !== undefined) {
      points.push({
        time: new Date(event.timestamp).toLocaleString('en-GB', {
          hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit'
        }),
        soilMoisture: event.startMoisture,
        event: 'Start'
      });
    }
    if (event.eventType === 'stop' && event.endMoisture !== undefined) {
      points.push({
        time: new Date(event.timestamp).toLocaleString('en-GB', {
          hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit'
        }),
        soilMoisture: event.endMoisture,
        event: 'Stop'
      });
    }
  });

  // Add current updated soil moisture value
  if (currentMoisture !== undefined && currentMoisture !== null) {
    points.push({
      time: new Date().toLocaleString('en-GB', {
        hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit'
      }),
      soilMoisture: currentMoisture,
      event: 'Updated'
    });
  }

  points.sort((a, b) => new Date(a.time) - new Date(b.time));
  return points;
};

const SensorAnalytics = () => {
  const { pots, wateringHistory } = useFarming();
  const [chartType] = useState('area');

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h2" gutterBottom>Sensor Analytics</Typography>

      {/* Removed pot selection UI */}

      <Grid container spacing={3} direction="column">
        {pots.map(pot => {
          let series = buildSoilMoistureSeries(wateringHistory, pot.id, pot.soilMoisture);
          if (!series || series.length === 0) {
            series = [{
              time: new Date().toLocaleString('en-GB', {
                hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit'
              }),
              soilMoisture: pot.soilMoisture ?? 0,
              event: 'Updated'
            }];
          }
          return (
            <Grid item xs={12} key={pot.id}>
              <Card sx={{ width: '100%' }}><CardContent>
                <Typography variant="h6" gutterBottom>
                  {pot.name} - Soil Moisture Over Time
                  {pot.soilMoisture !== undefined && (
                    <Typography component="span" variant="body2" color="primary" sx={{ ml: 2 }}>
                      (Updated: {pot.soilMoisture.toFixed(1)}%)
                    </Typography>
                  )}
                </Typography>
                <ResponsiveContainer width="100%" height={450}>
                  {chartType === 'area' ? (
                    <AreaChart data={series} margin={{ left: 20, right: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" minTickGap={20} />
                      <YAxis domain={[0, 100]} unit="%" />
                      <Tooltip
                        formatter={(value, name) => [value + '%', name]}
                        labelFormatter={(label) => `Time: ${label}`}
                      />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="soilMoisture"
                        stroke="#4caf50"
                        fill="#a5d6a7"
                        strokeWidth={2}
                        name="Soil Moisture (%)"
                      />
                    </AreaChart>
                  ) : (
                    <LineChart data={series} margin={{ left: 20, right: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" minTickGap={20} />
                      <YAxis domain={[0, 100]} unit="%" />
                      <Tooltip
                        formatter={(value, name) => [value + '%', name]}
                        labelFormatter={(label) => `Time: ${label}`}
                      />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="soilMoisture"
                        stroke="#388e3c"
                        strokeWidth={2}
                        dot={{ fill: '#388e3c', strokeWidth: 2, r: 4 }}
                        name="Soil Moisture (%)"
                      />
                    </LineChart>
                  )}
                </ResponsiveContainer>
              </CardContent></Card>
            </Grid>
          );
        })}
      </Grid>

      <Grid container spacing={3} sx={{ mt: 4 }}>
        <Grid item xs={12} md={6}>
          <Card><CardContent>
            <Typography variant="h6">System Overview</Typography>
            <Typography variant="h4" color="primary">{pots.length} Pots</Typography>
            <Typography variant="body2" color="textSecondary">Total pots being monitored</Typography>
          </CardContent></Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card><CardContent>
            <Typography variant="h6">Average Moisture</Typography>
            <Typography variant="h4" color="success.main">
              {pots.length > 0 ? `${(pots.reduce((sum, pot) => sum + (pot.soilMoisture || 0), 0) / pots.length).toFixed(1)}%` : '0%'}
            </Typography>
            <Typography variant="body2" color="textSecondary">Current average across all pots</Typography>
          </CardContent></Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SensorAnalytics;
