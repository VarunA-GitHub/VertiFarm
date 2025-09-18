const express = require('express');
const router = express.Router();

// This route will handle POST requests from the ESP32
router.post('/pot-data', (req, res) => {
  console.log('Received pot data:', req.body); // This will print the data sent by ESP32
  res.status(200).json({ message: 'Data received' }); // Respond to ESP32
});

module.exports = router;