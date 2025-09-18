// Shared mock tower and pot data for development
export const mockTower = {
    id: 'tower1',
    name: 'Tower 1',
    lastWatered: '2025-07-05T13:00:00Z',
    pots: [
        { id: 1, name: 'Pot 1', moisture: 22, lastWatered: '2025-07-05T13:00:00Z' },
        { id: 2, name: 'Pot 2', moisture: 28, lastWatered: '2025-07-05T13:00:00Z' }
    ]
};

export const mockTower2 = {
    id: 'tower2',
    name: 'Tower 2',
    lastWatered: '2025-07-05T12:30:00Z',
    pots: [
        { id: 3, name: 'Pot 1', moisture: 19, lastWatered: '2025-07-05T12:30:00Z' },
        { id: 4, name: 'Pot 2', moisture: 31, lastWatered: '2025-07-05T13:00:00Z' }
    ]
};

// Combine all pots from both towers
export const initialPots = [
    ...mockTower.pots.map(pot => ({
        id: pot.id,
        name: pot.name,
        soilMoisture: pot.moisture,
        selected: false,
        watering: false,
        duration: 5,
        schedule: { enabled: false, interval: 24, lastWatered: pot.lastWatered },
        towerId: 'tower1'
    })),
    ...mockTower2.pots.map(pot => ({
        id: pot.id,
        name: pot.name,
        soilMoisture: pot.moisture,
        selected: false,
        watering: false,
        duration: 5,
        schedule: { enabled: false, interval: 24, lastWatered: pot.lastWatered },
        towerId: 'tower2'
    }))
]; 