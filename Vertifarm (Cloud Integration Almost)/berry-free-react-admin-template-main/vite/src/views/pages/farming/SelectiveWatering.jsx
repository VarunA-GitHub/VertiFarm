import React, { useState } from 'react';
import {
    Box,
    Typography,
    Grid,
    Card,
    CardContent,
    Switch,
    FormControlLabel,
    Slider,
    Button,
    Chip,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Alert,
    LinearProgress
} from '@mui/material';
import {
    IconWaterpolo,
    IconClock,
    IconPlayerPlay,
    IconPlayerStop,
    IconSettings,
    IconAlertCircle
} from '@tabler/icons-react';
import { useFarming } from '../../../contexts/FarmingContext';

// Mock data for towers
const initialTowers = [
    {
        id: 1,
        name: 'Tower 1',
        location: 'Zone A',
        waterLevel: 60,
        duration: 30,
        watering: false,
        selected: false,
        soilMoisture: 45
    },
    {
        id: 2,
        name: 'Tower 2',
        location: 'Zone B',
        waterLevel: 70,
        duration: 45,
        watering: false,
        selected: false,
        soilMoisture: 38
    },
    {
        id: 3,
        name: 'Tower 3',
        location: 'Zone C',
        waterLevel: 50,
        duration: 25,
        watering: false,
        selected: false,
        soilMoisture: 52
    },
    {
        id: 4,
        name: 'Tower 4',
        location: 'Zone D',
        waterLevel: 80,
        duration: 60,
        watering: false,
        selected: false,
        soilMoisture: 41
    },
    {
        id: 5,
        name: 'Tower 5',
        location: 'Zone E',
        waterLevel: 65,
        duration: 35,
        watering: false,
        selected: false,
        soilMoisture: 47
    },
    {
        id: 6,
        name: 'Tower 6',
        location: 'Zone F',
        waterLevel: 55,
        duration: 40,
        watering: false,
        selected: false,
        soilMoisture: 43
    }
];

const TowerCard = ({ tower, onSelect, onWaterLevelChange, onDurationChange, onWateringToggle }) => {
    const getMoistureColor = (moisture) => {
        if (moisture < 35) return 'error.main';
        if (moisture < 50) return '#ff8f00';
        return 'success.main';
    };

    return (
        <Card sx={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.18)',
            borderRadius: 6,
            background: 'rgba(255,255,255,0.15)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            border: '1.5px solid rgba(255,255,255,0.25)',
            fontFamily: 'Poppins, Inter, Roboto, Arial, sans-serif',
        }}>
            <CardContent sx={{ p: 3, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', paddingBottom: '80px' }}>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={3}>
                    <Box>
                        <Typography variant="h6" gutterBottom>
                            {tower.name}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                            Location: {tower.location}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                            Status: {tower.watering ? 'Watering' : 'Idle'}
                        </Typography>
                    </Box>
                    <FormControlLabel
                        control={
                            <Switch
                                checked={tower.selected}
                                onChange={() => onSelect(tower.id)}
                                color="primary"
                            />
                        }
                        label=""
                    />
                </Box>

                <Box mb={3}>
                    <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                        Soil Moisture Level
                    </Typography>
                    <Box display="flex" alignItems="center">
                        <Box sx={{ flexGrow: 1, mr: 2 }}>
                            <Slider
                                value={tower.soilMoisture}
                                disabled
                                sx={{
                                    '& .MuiSlider-thumb': {
                                        backgroundColor: getMoistureColor(tower.soilMoisture),
                                        boxShadow: '0 0 8px 2px #00e676',
                                        border: '2px solid #fff',
                                        transition: 'box-shadow 0.2s',
                                    },
                                    '& .MuiSlider-rail': {
                                        opacity: 0.4
                                    },
                                    '& .MuiSlider-track': {
                                        background: 'linear-gradient(90deg, #00e676 0%, #00bfa5 100%)',
                                        boxShadow: '0 0 8px 1px #00e676',
                                    }
                                }}
                            />
                        </Box>
                        <Typography
                            variant="body2"
                            color={getMoistureColor(tower.soilMoisture)}
                            sx={{ fontWeight: 700, fontSize: '1.1rem', minWidth: 45 }}
                        >
                            {tower.soilMoisture.toFixed(1)}%
                        </Typography>
                    </Box>
                </Box>

                <Box mb={3}>
                    <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                        Water Level (%)
                    </Typography>
                    <Slider
                        value={tower.waterLevel}
                        onChange={(e, newValue) => onWaterLevelChange(tower.id, newValue)}
                        min={0}
                        max={100}
                        step={5}
                        valueLabelDisplay="auto"
                        valueLabelFormat={(value) => `${value}%`}
                    />
                </Box>

                <Box mb={3}>
                    <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                        Duration (seconds)
                    </Typography>
                    <Slider
                        value={tower.duration}
                        onChange={(e, newValue) => onDurationChange(tower.id, newValue)}
                        min={10}
                        max={120}
                        step={5}
                        valueLabelDisplay="auto"
                        valueLabelFormat={(value) => `${value}s`}
                    />
                </Box>
            </CardContent>
            <Tooltip title={tower.watering ? 'Stop watering this tower.' : 'Start watering this tower.'}>
                <Box sx={{ position: 'absolute', left: 0, right: 0, bottom: 0, p: 2 }}>
                    <Button
                        variant="contained"
                        color={tower.watering ? 'error' : 'primary'}
                        startIcon={tower.watering ? <IconPlayerStop size={20} /> : <IconPlayerPlay size={20} />}
                        onClick={() => onWateringToggle(tower.id)}
                        fullWidth
                        size="large"
                        sx={{
                            py: 1.5,
                            fontWeight: 700,
                            fontSize: '1.1rem',
                            borderRadius: 3,
                            boxShadow: tower.watering ? '0 0 16px 2px #ff1744, 0 2px 8px rgba(0,0,0,0.08)' : '0 0 12px 2px #00e676, 0 2px 8px rgba(0,0,0,0.08)',
                            background: tower.watering ? 'linear-gradient(90deg, #ff1744 60%, #ff616f 100%)' : 'linear-gradient(90deg, #00e676 60%, #00bfa5 100%)',
                            color: '#fff',
                            transition: 'box-shadow 0.2s, transform 0.2s',
                            '&:hover': {
                                boxShadow: tower.watering ? '0 0 24px 4px #ff1744, 0 2px 8px rgba(0,0,0,0.12)' : '0 0 20px 4px #00e676, 0 2px 8px rgba(0,0,0,0.12)',
                                transform: 'scale(1.03)'
                            }
                        }}
                    >
                        {tower.watering ? 'Stop Watering' : 'Start Watering'}
                    </Button>
                </Box>
            </Tooltip>
        </Card>
    );
};

const SelectiveWatering = () => {
    const [towers, setTowers] = useState(initialTowers);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [moistureThreshold, setMoistureThreshold] = useState(40);

    const handleTowerSelect = (towerId) => {
        setTowers(towers.map(tower =>
            tower.id === towerId
                ? { ...tower, selected: !tower.selected }
                : tower
        ));
    };

    const handleWaterLevelChange = (towerId, newValue) => {
        setTowers(towers.map(tower =>
            tower.id === towerId
                ? { ...tower, waterLevel: newValue }
                : tower
        ));
    };

    const handleDurationChange = (towerId, newValue) => {
        setTowers(towers.map(tower =>
            tower.id === towerId
                ? { ...tower, duration: newValue }
                : tower
        ));
    };

    const handleWateringToggle = (towerId) => {
        setTowers(towers.map(tower =>
            tower.id === towerId
                ? { ...tower, watering: !tower.watering }
                : tower
        ));
    };

    const handleStartAllWatering = () => {
        setTowers(towers.map(tower =>
            tower.selected ? { ...tower, watering: true } : tower
        ));
    };

    const handleStopAllWatering = () => {
        setTowers(towers.map(tower => ({ ...tower, watering: false })));
    };

    const selectedTowers = towers.filter(tower => tower.selected);
    const wateringTowers = towers.filter(tower => tower.watering);

    return (
        <Box sx={{ p: 3 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h2">Selective Watering</Typography>
                <Box>
                    <Button
                        variant="outlined"
                        startIcon={<IconSettings size={20} />}
                        onClick={() => setSettingsOpen(true)}
                        sx={{ mr: 2 }}
                    >
                        Settings
                    </Button>
                    <Button
                        variant="contained"
                        startIcon={<IconPlayerPlay size={20} />}
                        onClick={handleStartAllWatering}
                        disabled={selectedTowers.length === 0}
                        sx={{ mr: 1 }}
                    >
                        Start All
                    </Button>
                    <Button
                        variant="contained"
                        color="error"
                        startIcon={<IconPlayerStop size={20} />}
                        onClick={handleStopAllWatering}
                        disabled={wateringTowers.length === 0}
                    >
                        Stop All
                    </Button>
                </Box>
            </Box>

            {wateringTowers.length > 0 && (
                <Alert
                    severity="info"
                    icon={<IconWaterpolo />}
                    sx={{ mb: 3 }}
                >
                    {wateringTowers.length} tower(s) currently watering
                </Alert>
            )}

            <Grid container spacing={3}>
                {towers.map((tower) => (
                    <Grid item xs={12} md={6} lg={4} key={tower.id}>
                        <TowerCard
                            tower={tower}
                            onSelect={handleTowerSelect}
                            onWaterLevelChange={handleWaterLevelChange}
                            onDurationChange={handleDurationChange}
                            onWateringToggle={handleWateringToggle}
                        />
                    </Grid>
                ))}
            </Grid>

            <Dialog open={settingsOpen} onClose={() => setSettingsOpen(false)}>
                <DialogTitle>Watering Settings</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2 }}>
                        <Typography variant="body2" color="textSecondary" gutterBottom sx={{ mt: 2 }}>
                            Moisture Threshold (%)
                        </Typography>
                        <Slider
                            value={moistureThreshold}
                            onChange={(e, newValue) => setMoistureThreshold(newValue)}
                            min={20}
                            max={80}
                            step={5}
                            valueLabelDisplay="auto"
                            valueLabelFormat={(value) => `${value}%`}
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setSettingsOpen(false)}>Close</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default SelectiveWatering; 