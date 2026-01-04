# Hospital Asset Tracking System

Hospital Equipment Tracking System - A real-time solution for tracking wheelchairs and patient beds.

## Project Overview

This system was developed to help hospitals track and manage equipment such as wheelchairs and patient beds using IoT technology, consisting of ESP32 LoRa, BLE Beacons, and a Web Application.

## Key Features

### 🔧 Hardware Components
- **Node (ESP32 LoRa)**: Installed on wheelchairs/beds to scan BLE Beacons
- **Gateway (ESP32 LoRa)**: Installed on the ceiling to receive data from Nodes and forward to Firebase
- **BLE Beacons**: Location reference points within the hospital

### 💻 Web Application
- **Dashboard**: Overview of statistics and device status
- **Floor Maps**: 2-floor building map with real-time device positions
- **Device Management**: Manage devices - add, delete, edit
- **QR Scanner**: Add new devices by scanning QR Code
- **Mobile-First**: Designed for mobile usage

### 🔐 Authentication & Authorization
- **User Role**: View device information, positions, and maps
- **Admin Role**: Full access to manage, add, delete, and edit all devices

## System Architecture

```
┌─────────────────┐    LoRa     ┌─────────────────┐    WiFi    ┌─────────────────┐
│   Node (ESP32)  │◄─────────►  │ Gateway (ESP32) │───────────►│   Firebase      │
│   + BLE Scanner │             │  + WiFi Module  │            │   Database      │
└─────────────────┘             └─────────────────┘            └─────────────────┘
         ▲                                                                ▲
         │ BLE                                                           │ HTTP/WS
         ▼                                                                ▼
┌─────────────────┐                                            ┌─────────────────┐
│  BLE Beacons    │                                            │  React Web App  │
│  (Room Markers) │                                            │  (Mobile-First) │
└─────────────────┘                                            └─────────────────┘
```

## Installation and Usage

### 1. Hardware Setup

#### ESP32 Nodes & Gateway
```bash
cd hardware/node
# Edit platformio.ini as needed
pio run --target upload
```

#### BLE Beacons Configuration
See details in `BLE-Beacons-Configuration-Guide.md`

### 2. Database Setup (Firebase)

#### Firestore Collections:
- `users`: User information
- `devices`: Device information (wheelchairs/beds)
- `beacons`: BLE Beacons data by room/zone
- `location_history`: Movement history

#### Realtime Database:
- `locations/`: Real-time current positions

### 3. Web Application Setup

```bash
cd web-app
npm install

# Edit Firebase configuration in src/services/firebase.js
npm start
```

## File Structure

```
hospital-asset-tracker/
├── CLAUDE.md                          # Project context and overview
├── README.md                          # Main documentation
├── database-schema.js                 # Firebase database schema
├── firebase-config.js                 # Firebase configuration
├── firebase-rules.txt                 # Firebase security rules
├── BLE-Beacons-Configuration-Guide.md # BLE Beacons setup guide
├── hardware/                          # ESP32 code (PlatformIO)
│   ├── node/                          # Node: BLE Scanner + LoRa TX
│   │   ├── platformio.ini
│   │   └── src/main.cpp
│   └── gateway/                       # Gateway: LoRa RX + WiFi
│       ├── platformio.ini
│       └── src/main.cpp
└── web-app/                           # React Web Application
    ├── package.json
    ├── src/
    │   ├── components/                # Main components
    │   ├── pages/                     # Application pages
    │   ├── services/                  # Firebase and API services
    │   ├── contexts/                  # React Contexts
    │   └── utils/                     # Utilities and helpers
    └── public/
```

## Step-by-Step Usage Guide

### Step 1: Hardware Setup
1. Flash code to ESP32 Nodes and Gateway
2. Install Gateway on the ceiling in the center
3. Install Nodes on wheelchairs/beds to be tracked
4. Install and configure BLE Beacons in various rooms/zones

### Step 2: Firebase Setup
1. Create a Firebase Project
2. Enable Firestore and Realtime Database
3. Configure Authentication (Email/Password)
4. Apply Security Rules from `firebase-rules.txt`

### Step 3: Deploy Web App
1. Edit Firebase configuration
2. `npm install && npm run build`
3. Deploy to Firebase Hosting or your server

### Step 4: Usage
1. **Sign Up**: Create Admin and User accounts
2. **Add Devices**: Scan QR Code on Node to add to system
3. **Track**: View real-time device positions on the map
4. **Manage**: Admin can edit and delete devices

## Key Features

### 🎯 Real-time Tracking
- Track positions in real-time every 10 seconds
- Display battery level and connection status
- Record movement history

### 📱 Mobile-First Design
- Designed primarily for mobile usage
- Progressive Web App (PWA) - installable
- Touch-friendly interface

### 🔍 Advanced Search & Filter
- Search devices by name, MAC Address, type
- Filter by status, floor, battery level
- Sort by multiple criteria

### 📊 Analytics & Reporting
- Device usage statistics
- Movement history reports
- Battery status charts

## System Requirements

### Hardware Requirements
- **ESP32 Heltec LoRa v2**: For Node and Gateway
- **BLE Beacons Holyiot Nrf52805**: Location reference points
- **WiFi Network**: For Gateway internet connection

### Software Requirements
- **Node.js 16+**: For Web App
- **PlatformIO**: For compiling ESP32 code
- **Firebase Project**: For Database and Hosting
- **Modern Browser**: Supporting Camera API for QR Scanner

## Maintenance

### Hardware
- Check Node battery levels weekly
- Replace BLE Beacon batteries every 1-2 years
- Clean devices and check installation

### Software
- Monitor Firebase usage and costs
- Check logs and performance
- Update security rules as needed

## Troubleshooting

### Device Not Sending Data
1. Check Node battery
2. Check LoRa connection
3. Check Gateway WiFi connection

### Cannot Find Device Position
1. Check nearby BLE Beacons
2. Check Beacon batteries
3. Adjust signal strength settings

### Web App Slow or Unresponsive
1. Check Firebase quotas
2. Check network connection
3. Clear browser cache

## Future Development

### Potential Features to Add
- Notifications via LINE or SMS
- Device booking/reservation system
- Monthly usage reports
- Integration with hospital HIS system
- Geofencing configuration
- Machine Learning for usage prediction

## License and Support

This project was developed for educational purposes and hospital use. For assistance or suggestions, please contact through available channels.

---

**Built with ❤️ for improving Thai healthcare systems**