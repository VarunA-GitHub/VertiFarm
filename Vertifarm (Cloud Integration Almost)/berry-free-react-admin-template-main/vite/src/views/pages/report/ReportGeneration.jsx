import MainCard from 'ui-component/cards/MainCard';
import Typography from '@mui/material/Typography';
import { Box, Button, Grid, Card, CardContent, Table, TableHead, TableRow, TableCell, TableBody, Divider } from '@mui/material';
import { useState } from 'react';

// Placeholder for real data fetching logic
const useBerryData = () => {
    // Replace these with real selectors, context, or API calls
    return {
        pots: [], // [{id, name, soilMoisture, ...}]
        wateringEvents: [], // [{date, pot, duration, amount}]
        alerts: [], // [{time, type, potOrTower, status, resolvedBy}]
        systemUptime: 99.8, // %
        modeLogs: [], // [{mode, timestamp}]
    };
};

export default function ReportGeneration() {
    // Get real data from your app
    const { pots, wateringEvents, alerts, systemUptime, modeLogs } = useBerryData();

    // Calculate stats
    const totalPots = pots.length;
    const avgSoilMoisture = pots.length
        ? (pots.reduce((sum, p) => sum + (p.soilMoisture || 0), 0) / pots.length).toFixed(1) + '%'
        : 'N/A';
    const totalWaterUsed = wateringEvents.reduce((sum, e) => sum + (e.amount || 0), 0).toFixed(2);
    const alertsTriggered = alerts.length;
    const uptime = systemUptime ? `${systemUptime}%` : 'N/A';

    // Get current date/time for report generation
    const now = new Date();
    const reportTimestamp = now.toLocaleString();

    // Optionally, allow user to select date range (not implemented here)
    const [dateRange] = useState('Last 7 days');

    // Recommendations logic (example)
    const recommendations = [];
    if (alerts.some(a => a.type === 'Low Moisture')) {
        recommendations.push('Check pots with frequent low moisture alerts.');
    }
    if (alerts.some(a => a.type === 'Pump Error')) {
        recommendations.push('Inspect the water pump for errors.');
    }
    if (pots.some(p => (p.soilMoisture || 0) < 35)) {
        recommendations.push('Increase watering for pots with low soil moisture.');
    }
    if (recommendations.length === 0) {
        recommendations.push('System is running optimally.');
    }

    // Stats for summary cards
    const stats = [
        { label: 'Total Pots', value: totalPots },
        { label: 'Avg. Soil Moisture', value: avgSoilMoisture },
        { label: 'Total Water Used (L)', value: totalWaterUsed },
        { label: 'Alerts Triggered', value: alertsTriggered },
        { label: 'System Uptime', value: uptime }
    ];

    return (
        <MainCard title="Report Generation">
            <Box sx={{ p: 2 }}>
                {/* Header */}
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                    <Box>
                        <Typography variant="h4">System Report</Typography>
                        <Typography variant="body2" color="textSecondary">
                            Date Range: {dateRange}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                            Generated on: {reportTimestamp}
                        </Typography>
                    </Box>
                    <Box>
                        <Button variant="outlined" sx={{ mr: 1 }}>Export PDF</Button>
                        <Button variant="outlined">Export CSV</Button>
                    </Box>
                </Box>
                <Divider sx={{ mb: 3 }} />
                {/* Summary Cards */}
                <Grid container spacing={2} mb={3}>
                    {stats.map((stat) => (
                        <Grid item xs={12} sm={6} md={3} key={stat.label}>
                            <Card>
                                <CardContent>
                                    <Typography variant="h6">{stat.label}</Typography>
                                    <Typography variant="h4" color="primary">{stat.value}</Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
                {/* Alerts Table */}
                <Box mb={3}>
                    <Typography variant="h6" gutterBottom>Alerts & Incidents</Typography>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>Time</TableCell>
                                <TableCell>Type</TableCell>
                                <TableCell>Pot/Tower</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell>Resolved By</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {alerts.map((alert, idx) => (
                                <TableRow key={idx}>
                                    <TableCell>{alert.time}</TableCell>
                                    <TableCell>{alert.type}</TableCell>
                                    <TableCell>{alert.potOrTower}</TableCell>
                                    <TableCell>{alert.status}</TableCell>
                                    <TableCell>{alert.resolvedBy}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </Box>
                {/* Watering Log Table */}
                <Box mb={3}>
                    <Typography variant="h6" gutterBottom>Watering Activity Log</Typography>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>Date</TableCell>
                                <TableCell>Pot</TableCell>
                                <TableCell>Action</TableCell>
                                <TableCell>Duration (min)</TableCell>
                                <TableCell>Amount (L)</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {wateringEvents.map((log, idx) => (
                                <TableRow key={idx}>
                                    <TableCell>{log.date}</TableCell>
                                    <TableCell>{log.pot}</TableCell>
                                    <TableCell>{log.action}</TableCell>
                                    <TableCell>{log.duration}</TableCell>
                                    <TableCell>{log.amount}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </Box>
                {/* Recommendations */}
                <Box mb={3}>
                    <Typography variant="h6" gutterBottom>Recommendations & Insights</Typography>
                    <ul style={{ margin: 0, paddingLeft: 20 }}>
                        {recommendations.map((rec, idx) => (
                            <li key={idx}>{rec}</li>
                        ))}
                    </ul>
                </Box>
            </Box>
        </MainCard>
    );
} 