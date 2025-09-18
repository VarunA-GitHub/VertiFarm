import { createContext, useContext, useState, useEffect } from 'react';
import { getDatabase, ref, onValue, set } from 'firebase/database';
import { app } from '../firebase/config';

const FarmingContext = createContext();

const THRESHOLDS_KEY = 'Berry_thresholds';
const WATERING_HISTORY_KEY = 'Berry_watering_history';

export const useFarming = () => {
  const context = useContext(FarmingContext);
  if (!context) {
    throw new Error('useFarming must be used within a FarmingProvider');
  }
  return context;
};

export const FarmingProvider = ({ children }) => {
  const [sensorData, setSensorData] = useState({});
  const [towerConfig, setTowerConfig] = useState({});
  const [alerts, setAlerts] = useState([]);
  const [pots, setPots] = useState([]);
  const [wateringStartTimes, setWateringStartTimes] = useState({});

  // Thresholds state
  const [thresholds, setThresholds] = useState(() => {
    const stored = localStorage.getItem(THRESHOLDS_KEY);
    return stored ? JSON.parse(stored) : {
      global: { min: 30, max: 70 },
      perPot: {}
    };
  });

  // Watering history state
  const [wateringHistory, setWateringHistory] = useState(() => {
    const stored = localStorage.getItem(WATERING_HISTORY_KEY);
    return stored ? JSON.parse(stored) : [];
  });

  // Persist thresholds to localStorage
  useEffect(() => {
    localStorage.setItem(THRESHOLDS_KEY, JSON.stringify(thresholds));
  }, [thresholds]);

  // Persist watering history to localStorage
  useEffect(() => {
    localStorage.setItem(WATERING_HISTORY_KEY, JSON.stringify(wateringHistory));
  }, [wateringHistory]);

  // Log watering event
  const logWateringEvent = (potId, eventType, details) => {
    const event = {
      id: Date.now() + Math.random(),
      potId,
      eventType, // 'start', 'stop'
      timestamp: new Date().toISOString(),
      mode: 'manual',
      thresholds: thresholds.perPot[potId] || thresholds.global,
      ...details
    };
    setWateringHistory(prev => [event, ...prev]);
  };

  const clearWateringHistory = () => {
    setWateringHistory([]);
  };

  // Start watering for a pot
  const startWatering = (potId) => {
    setPots(prevPots => prevPots.map(pot => {
      if (pot.id === potId) {
        const startMoisture = pot.soilMoisture;
        const startTime = Date.now();

        // Record start time for duration calculation
        setWateringStartTimes(prev => ({
          ...prev,
          [potId]: startTime
        }));

        logWateringEvent(potId, 'start', {
          startMoisture,
          reason: 'manual_override',
          startTime
        });
        return { ...pot, watering: true };
      }
      return pot;
    }));

    // Send watering command to Firebase for ESP32
    const db = getDatabase(app);
    const [towerId, potNum] = potId.split('_pot');
    if (towerId && potNum) {
      const potIndex = parseInt(potNum) - 1;
      const wateringCommandRef = ref(db, `towers/${towerId}/watering_command/${potIndex}`);
      set(wateringCommandRef, true).catch(error => {
        console.error('Error sending watering command to Firebase:', error);
      });
    }
  };

  // Stop watering for a pot
  const stopWatering = (potId) => {
    setPots(prevPots => prevPots.map(pot => {
      if (pot.id === potId) {
        const endMoisture = pot.soilMoisture;
        const endTime = Date.now();
        const startTime = wateringStartTimes[potId];
        const duration = startTime ? Math.round((endTime - startTime) / 1000) : null;

        // Clear start time
        setWateringStartTimes(prev => {
          const newTimes = { ...prev };
          delete newTimes[potId];
          return newTimes;
        });

        logWateringEvent(potId, 'stop', {
          endMoisture,
          reason: 'manual_override',
          duration
        });
        return { ...pot, watering: false };
      }
      return pot;
    }));

    // Clear watering command in Firebase for ESP32
    const db = getDatabase(app);
    const [towerId, potNum] = potId.split('_pot');
    if (towerId && potNum) {
      const potIndex = parseInt(potNum) - 1;
      const wateringCommandRef = ref(db, `towers/${towerId}/watering_command/${potIndex}`);
      set(wateringCommandRef, false).catch(error => {
        console.error('Error clearing watering command in Firebase:', error);
      });
    }
  };

  // Update pot name
  const updatePotName = (potId, newName) => {
    setPots(prevPots => prevPots.map(pot =>
      pot.id === potId ? { ...pot, name: newName } : pot
    ));
  };

  // Update pot watering duration
  const updatePotWateringDuration = (potId, duration) => {
    // Update local state
    setPots(prevPots => prevPots.map(pot =>
      pot.id === potId ? { ...pot, wateringDuration: duration } : pot
    ));

    // Update Firebase database
    const db = getDatabase(app);
    const [towerId, potNum] = potId.split('_pot');
    if (towerId && potNum) {
      const potIndex = parseInt(potNum) - 1;
      const wateringDurationRef = ref(db, `towers/${towerId}/watering_duration/${potIndex}`);
      set(wateringDurationRef, duration).catch(error => {
        console.error('Error updating watering duration in Firebase:', error);
      });
    }
  };

  // Update thresholds
  const updateThresholds = (newThresholds) => {
    setThresholds(newThresholds);
  };

  // Update pot moisture level
  const updatePotMoisture = (potId, newMoisture) => {
    setPots(prevPots => prevPots.map(pot =>
      pot.id === potId ? { ...pot, soilMoisture: newMoisture } : pot
    ));
  };

  // Fetch all towers and sensor data from RTDB
  useEffect(() => {
    const db = getDatabase(app);
    const towersRef = ref(db, 'towers');
    const unsubscribe = onValue(towersRef, (snapshot) => {
      const towersData = snapshot.val() || {};
      // Flatten all pots and aggregate sensor data
      let allPots = [];
      let allSensors = { temperature: 0, humidity: 0, soilMoisture: 0, lightIntensity: 0, activePlants: 0, alerts: [] };
      let mainTowerConfig = {};
      let potCount = 0;
      Object.entries(towersData).forEach(([towerId, tower]) => {
        if (tower.pot_count && tower.sensors && tower.sensors.moisture) {
          for (let i = 0; i < tower.pot_count; i++) {
            // Handle moisture data as object with numeric keys
            const moistureValue = tower.sensors.moisture[i] ?? tower.sensors.moisture[`${i}`] ?? 0;

            allPots.push({
              id: `${towerId}_pot${i + 1}`,
              name: `Pot ${i + 1}`,
              towerId,
              soilMoisture: moistureValue,
              watering: false, // Always start with false, manage watering state locally
              wateringDuration: tower.watering_duration ? tower.watering_duration[i] ?? 27 : 27,
              thresholds: tower.thresholds ? {
                lower: Array.isArray(tower.thresholds.min) ? tower.thresholds.min[i] ?? 30 : 30,
                upper: Array.isArray(tower.thresholds.max) ? tower.thresholds.max[i] ?? 70 : 70
              } : { lower: 30, upper: 70 },
              temp: tower.sensors.temp ?? null,
              humidity: tower.sensors.humidity ?? null,
              light: tower.sensors.light ?? null,
              ph: tower.sensors.ph ?? null
            });
            allSensors.soilMoisture += moistureValue;
            potCount++;
            if (moistureValue > 0) allSensors.activePlants++;
          }
          // Use the first tower as main config for now
          if (Object.keys(mainTowerConfig).length === 0) {
            mainTowerConfig = {
              name: towerId,
              status: tower.status || 'active',
              location: tower.location || '',
              potCount: tower.pot_count
            };
          }
        }
        // Aggregate sensors (use last value for now)
        if (tower.sensors) {
          allSensors.temperature = tower.sensors.temp ?? allSensors.temperature;
          allSensors.humidity = tower.sensors.humidity ?? allSensors.humidity;
          allSensors.lightIntensity = tower.sensors.light ?? allSensors.lightIntensity;
        }
      });
      if (potCount > 0) allSensors.soilMoisture = allSensors.soilMoisture / potCount;

      // Debug logging
      console.log('Firebase data loaded:', {
        towersData,
        allPots,
        potCount,
        allSensors
      });

      setPots(allPots);
      setSensorData(allSensors);
      setTowerConfig(mainTowerConfig);
    });
    return () => unsubscribe();
  }, []);

  // Add alert if sensor values exceed thresholds
  useEffect(() => {
    if (sensorData.temperature > 28) {
      addAlert('warning', 'Temperature above threshold (28°C)');
    }
    if (sensorData.humidity < 40) {
      addAlert('warning', 'Humidity below threshold (40%)');
    }
    if (sensorData.soilMoisture < 30) {
      addAlert('warning', 'Soil moisture below threshold (30%)');
    }
  }, [sensorData]);

  const addAlert = (type, message) => {
    const newAlert = {
      id: Date.now(),
      type,
      message,
      timestamp: new Date(),
      read: false
    };
    setAlerts(prev => [newAlert, ...prev]);
  };

  const markAlertAsRead = (alertId) => {
    setAlerts(prev =>
      prev.map(alert =>
        alert.id === alertId ? { ...alert, read: true } : alert
      )
    );
  };

  const deleteAlert = (alertId) => {
    setAlerts(prev => prev.filter(alert => alert.id !== alertId));
  };

  const updateTowerConfig = (newConfig) => {
    setTowerConfig(prev => ({ ...prev, ...newConfig }));
  };

  const value = {
    sensorData,
    towerConfig,
    alerts: alerts || [],
    addAlert,
    markAlertAsRead,
    deleteAlert,
    updateTowerConfig,
    pots: pots || [],
    setPots,
    thresholds,
    setThresholds,
    wateringHistory: wateringHistory || [],
    setWateringHistory,
    startWatering,
    stopWatering,
    updatePotName,
    updatePotWateringDuration,
    updateThresholds,
    updatePotMoisture,
    logWateringEvent,
    clearWateringHistory,
    wateringStartTimes
  };

  return (
    <FarmingContext.Provider value={value}>
      {children}
    </FarmingContext.Provider>
  );
};

export default FarmingContext; 