# Hospital Asset Tracking System - Web Application

## Project Overview
A comprehensive React-based web application for tracking hospital equipment (wheelchairs and beds) in real-time using IoT technology.

## Features
- 🔐 **Authentication**: Role-based access (User/Admin)
- 📊 **Dashboard**: Real-time statistics and device overview
- 🗺️ **Floor Maps**: Visual representation of device locations across 2 floors
- 📱 **Mobile-First**: Responsive design optimized for hospital staff
- 📸 **QR Scanner**: Add devices by scanning QR codes
- 🔍 **Device Management**: Search, filter, and manage all devices
- 📈 **Real-time Tracking**: Live location updates via Firebase
- 🗂️ **Device Details**: Comprehensive device information and history
- 🛠️ **Admin Controls**: Device management and deletion (Admin only)

## Technology Stack
- **Frontend**: React 18, Material-UI 5
- **Backend**: Firebase (Firestore + Realtime Database)
- **Authentication**: Firebase Auth
- **QR Code**: jsQR library
- **Charts/Maps**: Custom SVG components
- **State Management**: React Context API

## Prerequisites
- Node.js 16+ and npm
- Firebase project with Firestore and Realtime Database enabled
- Modern web browser with camera access (for QR scanning)

## Installation

### 1. Clone and Install Dependencies
```bash
git clone <repository>
cd hospital-asset-tracker/web-app
npm install
```

### 2. Firebase Setup
1. Create a Firebase project at https://console.firebase.google.com
2. Enable Firestore Database
3. Enable Realtime Database
4. Enable Authentication (Email/Password)
5. Get your Firebase config

### 3. Configure Firebase
Update `src/services/firebase.js` with your Firebase configuration:
```javascript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  databaseURL: "https://your-project-default-rtdb.firebaseio.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};
```

### 4. Setup Firebase Security Rules
Copy the security rules from `../firebase-rules.txt` to your Firebase console:
- Firestore Rules → Database Rules
- Realtime Database Rules → Database Rules

### 5. Start Development Server
```bash
npm start
```
The app will be available at `http://localhost:3000`

## Usage

### User Registration
1. Go to `/register`
2. Fill in required information:
   - Email and password
   - Full name
   - Department
   - Role (User/Admin)
3. Register and login

### Admin First Setup
1. The first registered user should be set as admin
2. Manually update the user's role in Firestore to 'admin'
3. Or set role during registration and approve later

### Adding Devices
1. Login as any user
2. Go to "เพิ่มอุปกรณ์" (Add Device)
3. Scan QR code from ESP32 device
4. Fill in device information
5. Device will appear in system

### Monitoring Devices
1. **Dashboard**: Overview statistics and quick access
2. **Device Overview**: Floor maps with real-time locations
3. **All Devices**: Searchable list with filters
4. **Device Details**: Individual device information and history

### Device Management (Admin)
1. Edit device information
2. Update device status
3. Delete devices (with confirmation)
4. Bulk device deletion

## Project Structure
```
web-app/
├── public/
│   ├── index.html
│   └── manifest.json
├── src/
│   ├── components/         # Reusable components
│   │   ├── FloorMap.js     # SVG floor plan component
│   │   ├── Layout.js       # App layout wrapper
│   │   ├── LoadingSpinner.js
│   │   ├── ProtectedRoute.js
│   │   └── QRScanner.js    # QR code scanner component
│   ├── contexts/           # React contexts
│   │   └── AuthContext.js  # Authentication context
│   ├── pages/              # Page components
│   │   ├── LoginPage.js
│   │   ├── RegisterPage.js
│   │   ├── DashboardPage.js
│   │   ├── DeviceOverviewPage.js
│   │   ├── AllDevicesPage.js
│   │   ├── DeviceDetailPage.js
│   │   ├── AddDevicePage.js
│   │   └── DeleteDevicePage.js
│   ├── services/           # API and Firebase services
│   │   ├── firebase.js     # Firebase configuration
│   │   ├── auth.js         # Authentication services
│   │   └── api.js          # Database operations
│   ├── utils/              # Utility functions
│   │   └── qrUtils.js      # QR code handling
│   ├── App.js              # Main app component
│   ├── theme.js            # Material-UI theme
│   └── index.js            # App entry point
├── package.json
└── README.md
```

## Features Detail

### Authentication & Authorization
- Firebase Authentication with email/password
- Role-based access control (User/Admin)
- Protected routes with automatic redirects
- User profile management

### Real-time Tracking
- Live device location updates
- Battery level monitoring
- Connection status tracking
- Historical location data

### Mobile Optimization
- Progressive Web App (PWA) ready
- Touch-friendly interface
- Responsive design for all screen sizes
- Camera access for QR scanning

### QR Code Integration
- Real-time QR code scanning
- MAC address extraction and validation
- Duplicate device prevention
- Error handling and user feedback

## Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

### Environment Variables
For production, consider using environment variables:
```bash
REACT_APP_FIREBASE_API_KEY=your-api-key
REACT_APP_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
# ... other Firebase config
```

## Integration with Hardware

This web app is designed to work with the ESP32 LoRa hardware system:

1. **Nodes (ESP32)**: Scan BLE beacons and transmit via LoRa
2. **Gateway (ESP32)**: Receive LoRa data and forward to Firebase
3. **BLE Beacons**: Location markers throughout the hospital

The web app receives real-time location updates through Firebase Realtime Database and displays them on interactive floor maps.

## Troubleshooting

### Camera Access Issues
- Ensure HTTPS in production (required for camera access)
- Check browser permissions
- Test on different devices/browsers

### Firebase Connection Issues
- Verify Firebase configuration
- Check security rules
- Ensure proper authentication

### Real-time Updates Not Working
- Check Realtime Database setup
- Verify security rules
- Test with Firebase console

## Contributing
1. Follow the established code structure
2. Use Material-UI components consistently
3. Maintain mobile-first responsive design
4. Add proper error handling
5. Test on multiple devices

## License
This project is part of the Hospital Asset Tracking System.