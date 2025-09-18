import React, { useState } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Table,
    TableHead,
    TableBody,
    TableCell,
    TableRow,
    TableContainer,
    Paper,
    Chip,
    TablePagination,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    ToggleButton,
    ToggleButtonGroup
} from '@mui/material';
import { useFarming } from '../../../contexts/FarmingContext';

const formatTime = (timestamp) => {
    if (!timestamp) return '-';
    const d = new Date(timestamp);
    const pad = (n) => n.toString().padStart(2, '0');
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

const formatDateTimeParts = (timestamp) => {
    if (!timestamp) return ['-', '-'];
    const d = new Date(timestamp);
    const pad = (n) => n.toString().padStart(2, '0');
    const date = `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
    const time = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    return [date, time];
};

const ROWS_PER_PAGE = 10;

const WateringHistory = () => {
    const { pots, wateringHistory, setWateringHistory } = useFarming();
    const [page, setPage] = useState(0);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [potFilter, setPotFilter] = useState('all');

    // Get pot names for filtering
    const potNames = pots.map(pot => pot.name);

    // Filter events by pot
    const filteredEvents = wateringHistory.filter(event => {
        const pot = pots.find(p => p.id === event.potId);
        const potMatch = potFilter === 'all' ? true : (pot && pot.name === potFilter);
        return potMatch;
    });

    // Most recent first
    const sortedEvents = [...filteredEvents].sort((a, b) =>
        new Date(b.timestamp) - new Date(a.timestamp)
    );

    // Pagination
    const paginatedEvents = sortedEvents.slice(page * ROWS_PER_PAGE, (page + 1) * ROWS_PER_PAGE);

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleClearLogs = () => {
        setConfirmOpen(true);
    };

    const handleConfirmClear = () => {
        setWateringHistory([]);
        setConfirmOpen(false);
    };

    const handlePotFilter = (event, newPot) => {
        if (newPot !== null) {
            setPotFilter(newPot);
            setPage(0);
        }
    };

    const getPotName = (potId) => {
        const pot = pots.find(p => p.id === potId);
        return pot ? pot.name : `Pot ${potId}`;
    };

    const getThresholdRange = (event) => {
        if (event.thresholds) {
            return `${event.thresholds.min}% – ${event.thresholds.max}%`;
        }
        return '-';
    };

    return (
        <Box sx={{ mt: 4 }}>
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                <Typography variant="h4" gutterBottom>
                    Watering History Log
                </Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={2} mb={2}>
                <ToggleButtonGroup
                    value={potFilter}
                    exclusive
                    onChange={handlePotFilter}
                    size="small"
                    color="secondary"
                >
                    <ToggleButton value="all">All Pots</ToggleButton>
                    {potNames.map(name => (
                        <ToggleButton key={name} value={name}>{name}</ToggleButton>
                    ))}
                </ToggleButtonGroup>

            </Box>
            <Card>
                <CardContent>
                    <TableContainer component={Paper}>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>#</TableCell>
                                    <TableCell>Pot</TableCell>
                                    <TableCell>Time</TableCell>
                                    <TableCell>Threshold Range</TableCell>
                                    <TableCell>Start Moisture (%)</TableCell>
                                    <TableCell>End Moisture (%)</TableCell>
                                    <TableCell>Reason</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {paginatedEvents.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} align="center">
                                            No watering events recorded yet.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    paginatedEvents.map((event, idx) => {
                                        const [date, time] = formatDateTimeParts(event.timestamp);
                                        return (
                                            <TableRow key={event.id}>
                                                <TableCell>{page * ROWS_PER_PAGE + idx + 1}</TableCell>
                                                <TableCell>{getPotName(event.potId)}</TableCell>
                                                <TableCell>
                                                    <span>{date} </span>
                                                    <Typography component="span" color="primary" fontWeight="bold">{time}</Typography>
                                                </TableCell>
                                                <TableCell>
                                                    {getThresholdRange(event)}
                                                </TableCell>
                                                <TableCell>
                                                    {typeof event.startMoisture === 'number' ? `${event.startMoisture.toFixed(1)}%` : '-'}
                                                </TableCell>
                                                <TableCell>
                                                    {typeof event.endMoisture === 'number' ? `${event.endMoisture.toFixed(1)}%` : '-'}
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="caption" color="textSecondary">
                                                        {event.reason || '-'}
                                                    </Typography>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    <TablePagination
                        component="div"
                        count={filteredEvents.length}
                        page={page}
                        onPageChange={handleChangePage}
                        rowsPerPage={ROWS_PER_PAGE}
                        rowsPerPageOptions={[10, 25, 50]}
                    />
                </CardContent>
            </Card>

            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                    variant="outlined"
                    color="error"
                    onClick={handleClearLogs}
                >
                    Clear All Logs
                </Button>
            </Box>

            <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
                <DialogTitle>Clear Watering History</DialogTitle>
                <DialogContent>
                    <Typography>
                        Are you sure you want to clear all watering history logs? This action cannot be undone.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
                    <Button onClick={handleConfirmClear} color="error" variant="contained">
                        Clear All
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default WateringHistory; 