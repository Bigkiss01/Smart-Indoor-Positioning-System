# Hospital Asset Tracking System

## Project Overview
A comprehensive IoT-based asset tracking system for hospital equipment (wheelchairs and beds) using LoRa communication, BLE beacons, and a React web application.

## System Architecture

### 1. Hardware Components

#### 1.1 Node (Heltec LoRa 32 v2 sx1276)
- **Purpose**: Attached to wheelchairs and beds to track their location
- **Function**: 
  - Scans for BLE Beacon Tags in hospital rooms/zones
  - Selects closest beacon based on signal strength (RSSI)
  - Transmits location data via LoRa to Gateway
- **Features**:
  - QR code sticker with MAC address for device registration
  - Battery level monitoring
  - Simple proximity detection (no triangulation)

#### 1.2 Gateway (Heltec LoRa 32 v2 sx1276)
- **Purpose**: Central data collection point
- **Location**: Ceiling-mounted in center of test lab
- **Function**:
  - Receives LoRa data from all Nodes
  - Forwards data via WiFi to database server
  - Acts as bridge between LoRa network and internet

#### 1.3 BLE Beacon Tags (Holyiot Nrf52805)
- **Purpose**: Location markers throughout hospital
- **Installation**: Wall-mounted in rooms, zones, and floors
- **Features**:
  - Pre-configured, non-programmable
  - QR code sticker with MAC address
  - Configurable via mobile app
  - Floor and zone identification

### 2. Database Layer

#### Database Choice: Firebase
- **Rationale**: 
  - Free tier suitable for project scale
  - Real-time synchronization
  - Easy integration with React
  - Mobile-friendly authentication
  - Excellent compatibility across platforms

#### Data Structure:
```
/users
  - uid: { email, role, displayName, createdAt }
  
/devices (nodes)
  - deviceId: { 
      name, type, macAddress, batteryLevel, 
      status, floor, lastUpdate, location,
      createdAt, updatedAt 
    }
    
/beacons (tags)
  - beaconId: {
      macAddress, name, floor, zone, room,
      coordinates: { x, y }, createdAt
    }
    
/locations (real-time tracking)
  - deviceId: {
      beaconId, rssi, timestamp, floor,
      coordinates: { x, y }
    }
    
/location_history
  - deviceId/timestamp: {
      beaconId, floor, zone, timestamp
    }
```

### 3. Web Application (React)

#### 3.1 User Management
- **Authentication**: Firebase Auth
- **User Roles**:
  - **User**: View devices, locations, maps
  - **Admin**: Full CRUD operations on devices
- **Registration Fields**: 
  - Email, password, full name, department, role request

#### 3.2 Main Features
1. **Device Overview**: Floor-by-floor visual map showing all devices
2. **All Devices**: Searchable list with device details and individual views
3. **Add Device**: QR code scanner for device registration
4. **Delete Device**: Multi-select device removal

#### 3.3 UI/UX Requirements
- **Design**: Modern, professional, mobile-first
- **Layout**: Card-based icon layout for main menu
- **Responsiveness**: Optimized for mobile hospital staff usage
- **Floor Maps**: 2-floor building simulation with realistic layout

## Technical Stack

### Hardware
- **Microcontroller**: ESP32 (Heltec LoRa 32 v2)
- **Communication**: LoRa (SX1276), WiFi, BLE
- **Development**: PlatformIO

### Backend
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth
- **Real-time**: Firebase Real-time Database for live tracking

### Frontend
- **Framework**: React
- **Styling**: Tailwind CSS / Material-UI
- **Mobile**: Progressive Web App (PWA)
- **Scanner**: react-qr-reader
- **Maps**: Custom SVG floor plans

## Development Principles

### 1. No Hallucination Rule
- Only use verified libraries and APIs
- Reference official documentation
- Test all integrations before implementation
- Validate all external dependencies

### 2. Compatibility First
- Ensure seamless hardware-database-frontend integration
- Use standardized data formats (JSON)
- Implement proper error handling across all layers
- Maintain consistent MAC address formatting

### 3. Mobile-First Approach
- Responsive design for hospital staff mobile usage
- Touch-friendly UI components
- Fast loading and offline capabilities
- Intuitive navigation for healthcare environment

## Hardware Configuration

### Device MAC Addresses
- **Gateway**: `8c:4f:00:d9:2d:54`
- **Node 1 (Wheelchair_001)**: `8c:4f:00:d7:a2:cc`
- **Node 2 (Bed_001)**: `8c:4f:00:d7:ae:20`

### BLE Beacon MAC Addresses
- **F1 R1** (Emergency Room A): `45:c6:6a:f1:72:00` (Major=1, Minor=1)
- **F1 R2** (Emergency Room B): `45:c6:6a:f1:71:61` (Major=1, Minor=2)
- **F1 R3** (Reception): `45:c6:6a:f1:63:54` (Major=1, Minor=3)
- **F2 R1** (ICU Room 1): `45:c6:6a:f1:70:97` (Major=2, Minor=4)
- **F2 R2** (General Ward): `45:c6:6a:f1:70:36` (Major=2, Minor=5)

### iBeacon Configuration
- **UUID**: `550e8400-e29b-41d4-a716-446655440000`
- **TX Power**: 0 dBm
- **Advertisement Interval**: 300ms

## Data Flow
1. **BLE Beacon** broadcasts iBeacon signal with UUID/Major/Minor
2. **Node** scans and identifies closest beacon by RSSI
3. **Node** sends beacon MAC + device info via LoRa
4. **Gateway** receives LoRa data and forwards via WiFi
5. **Firebase** stores location and device status in real-time
6. **React App** displays real-time device locations on floor maps

## Security Considerations
- Firebase security rules for role-based access
- MAC address validation for device registration
- Secure WiFi transmission (WPA2/WPA3)
- User authentication required for all operations

## Scalability
- Support for multiple gateways if needed
- Expandable beacon network
- Cloud-based database for multi-location hospitals
- Modular React components for feature additions

---

*This document serves as the master reference for the Hospital Asset Tracking System development. All code and implementations should align with these specifications and principles.*