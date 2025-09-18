require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { db, admin } = require('./firebase');

const app = express();
app.use(cors());
app.use(express.json());

// Middleware to verify Firebase ID token
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const idToken = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error('Error verifying token:', error);
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Mount sensor routes (all /api/sensors/*)
const sensorRoutes = require('./routes/sensors');
app.use('/api/sensors', authenticateToken, sensorRoutes);
const towerRoutes = require('./routes/towers');
app.use('/api/towers', authenticateToken, towerRoutes);

const userRoutes = require('./routes/users');
app.use('/api/users', authenticateToken, userRoutes);

// Alert routes (auth required)
const alertRoutes = require('./routes/alerts');
app.use('/api/alerts', authenticateToken, alertRoutes);

const pairingOtpRoutes = require('./routes/pairing0tps');
app.use('/api/pairing_otps', authenticateToken, pairingOtpRoutes);

// ESP32 routes (public - no authentication required for pairing)
const esp32Routes = require('./routes/esp32_pairing');
app.use('/api/esp32', esp32Routes);

// Enhanced ESP32 routes (public - no authentication required for enhanced features)
const esp32EnhancedRoutes = require('./routes/esp32_enhanced');
app.use('/api/esp32', esp32EnhancedRoutes);

// Auth routes (public - no authentication required)
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`)); 