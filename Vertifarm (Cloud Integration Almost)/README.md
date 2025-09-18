# VertiFarm Control Panel - Complete Implementation

This is a complete implementation of the VertiFarm Control Panel.

## Project Structure

```
berry-free-react-admin-template-main/
├── vite/                          # Frontend React app
│   ├── src/
│   │   ├── components/
│   │   │   └── ESP32Pairing.jsx  # OTP pairing component
│   │   ├── contexts/
│   │   │   └── FarmingContext.jsx # Global state management
│   │   ├── views/pages/farming/
│   │   │   ├── ControlPanel.jsx   # Main control interface
│   │   │   ├── WateringHistory.jsx # Watering event log
│   │   │   └── SensorAnalytics.jsx # Analytics dashboard
│   │   └── mockTowerData.js       # Initial pot data
└── vertifarm-backend/             # Backend Node.js/Express
    ├── routes/
    │   └── pairing0tps.js         # OTP API endpoints
    └── server.js                   # Main server file
```

## Key Implementation Details

### Manual Watering Logic
- User controls watering start/stop
- Real-time moisture simulation
- Logs all events with timestamps and details

### Watering History
- Every watering event (start/stop) is logged
- Includes moisture levels and reason
- Stored in localStorage for persistence
- Used for analytics and reporting

### Sensor Analytics
- Graphs built from watering history data
- Real-time moisture simulation
- Smart summaries with trends and predictions
- Multiple chart types (area/line)

### ESP32 Pairing
- Secure email-based OTP verification
- Firebase backend for OTP storage
- Demo mode for testing without real email
- Device pairing records in Firestore

## Demo Mode Features

- **No real ESP32 required** - all logic is simulated
- **OTP shown in console** - check backend console for OTP codes
- **Real-time moisture simulation** - moisture changes automatically
- **Persistent data** - settings saved in localStorage
- **Complete logging** - all events tracked for analytics

## Extending the Project

### Adding Real Hardware
1. Replace simulation logic in `FarmingContext.jsx`
2. Add real sensor API calls
3. Implement actual watering control
4. Connect to real ESP32 devices

### Adding Email Service
1. Replace console.log in backend OTP generation
2. Integrate with email service (SendGrid, AWS SES, etc.)
3. Configure email templates

### Adding More Analytics
1. Use watering history data as source
2. Add new chart types and metrics
3. Implement data export features

## Troubleshooting

### Backend Issues
- Check Firebase credentials in `vertifarm-rvce-firebase`
- Ensure all dependencies are installed
- Check console for error messages

### Frontend Issues
- Clear browser cache and localStorage
- Check browser console for errors
- Ensure all dependencies are installed

### OTP Issues
- Check backend console for OTP codes (demo mode)
- Verify email format in frontend
- Check network connectivity to backend

## Technologies Used

- **Frontend**: React, Material-UI, Recharts, Vite
- **Backend**: Node.js, Express, Firebase Admin
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth
- **Charts**: Recharts for analytics
- **State Management**: React Context API

---