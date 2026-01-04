import React, { useState, useEffect } from 'react';
import { Box, Typography, Tooltip, Chip } from '@mui/material';
import { 
  Accessible, 
  Hotel, 
  Battery1Bar, 
  Battery3Bar, 
  BatteryFull,
  SignalWifiOff 
} from '@mui/icons-material';
import { onValue, ref } from 'firebase/database';

const FloorMap = ({ floor, devices, beacons, onDeviceClick, realtimeDb }) => {
  const [realtimeLocations, setRealtimeLocations] = useState({});

  // Beacon to Room/Position mapping based on CLAUDE.md
  const beaconMapping = {
    // Floor 1
    '45:c6:6a:f1:72:00': { // F1 R1 (Emergency Room A)
      floor: 1,
      room: 'F1R1',
      roomName: 'Emergency Room A',
      coordinates: { x: 85, y: 80 }
    },
    '45:c6:6a:f1:71:61': { // F1 R2 (Emergency Room B)
      floor: 1,
      room: 'F1R2', 
      roomName: 'Emergency Room B',
      coordinates: { x: 195, y: 80 }
    },
    '45:c6:6a:f1:63:54': { // F1 R3 (Reception)
      floor: 1,
      room: 'F1R3',
      roomName: 'Reception',
      coordinates: { x: 305, y: 80 }
    },
    // Floor 2
    '45:c6:6a:f1:70:97': { // F2 R1 (ICU Room 1)
      floor: 2,
      room: 'F2R1',
      roomName: 'ICU Room 1', 
      coordinates: { x: 120, y: 110 }
    },
    '45:c6:6a:f1:70:36': { // F2 R2 (General Ward)
      floor: 2,
      room: 'F2R2',
      roomName: 'General Ward',
      coordinates: { x: 260, y: 110 }
    }
  };

  // Listen to real-time location updates from Firebase
  useEffect(() => {
    if (!realtimeDb) return;

    const locationsRef = ref(realtimeDb, 'locations');
    const unsubscribe = onValue(locationsRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        setRealtimeLocations(data);
      }
    });

    return () => unsubscribe();
  }, [realtimeDb]);

  // Check if device is online (received data within last 5 minutes)
  const isDeviceOnline = (deviceMAC) => {
    const locationData = realtimeLocations[deviceMAC];
    if (!locationData) return false;
    
    const lastUpdate = locationData.timestamp;
    const now = Date.now();
    const fiveMinutesAgo = now - (5 * 60 * 1000); // 5 minutes in milliseconds
    
    return lastUpdate > fiveMinutesAgo;
  };

  // Get device position based on beacon it detected
  const getDevicePosition = (deviceMAC) => {
    const locationData = realtimeLocations[deviceMAC];
    if (!locationData || !locationData.beaconId) return null;

    const beaconInfo = beaconMapping[locationData.beaconId];
    if (!beaconInfo) return null;

    return {
      ...beaconInfo,
      rssi: locationData.rssi,
      lastUpdate: locationData.timestamp
    };
  };
  const getBatteryIcon = (level) => {
    if (level < 20) return <Battery1Bar sx={{ color: '#f44336' }} />;
    if (level < 50) return <Battery3Bar sx={{ color: '#ff9800' }} />;
    return <BatteryFull sx={{ color: '#4caf50' }} />;
  };

  const getDeviceIcon = (type) => {
    return type === 'wheelchair' ? <Accessible /> : <Hotel />;
  };

  const getDeviceColor = (type, batteryLevel) => {
    if (batteryLevel < 20) return '#f44336';
    return type === 'wheelchair' ? '#4caf50' : '#ff9800';
  };

  // Floor 1 Layout - Updated for your actual beacon layout (3 rooms)
  const Floor1Layout = () => (
    <svg viewBox="0 0 400 300" style={{ width: '100%', height: '100%' }}>
      {/* Building outline */}
      <rect x="20" y="20" width="360" height="260" fill="none" stroke="#666" strokeWidth="3"/>
      
      {/* Floor 1 - 3 Rooms */}
      {/* Room F1R1 */}
      <rect x="40" y="40" width="90" height="80" fill="#e3f2fd" stroke="#2196f3" strokeWidth="2"/>
      <text x="85" y="85" textAnchor="middle" fontSize="14" fill="#666" fontWeight="bold">F1R1</text>
      
      {/* Room F1R2 */}
      <rect x="150" y="40" width="90" height="80" fill="#e8f5e8" stroke="#4caf50" strokeWidth="2"/>
      <text x="195" y="85" textAnchor="middle" fontSize="14" fill="#666" fontWeight="bold">F1R2</text>
      
      {/* Room F1R3 */}
      <rect x="260" y="40" width="90" height="80" fill="#fff3e0" stroke="#ff9800" strokeWidth="2"/>
      <text x="305" y="85" textAnchor="middle" fontSize="14" fill="#666" fontWeight="bold">F1R3</text>
      
      {/* Corridor */}
      <rect x="40" y="140" width="310" height="60" fill="#f5f5f5" stroke="#bdbdbd" strokeWidth="1"/>
      <text x="195" y="175" textAnchor="middle" fontSize="12" fill="#666">ทางเดิน ชั้น 1</text>
      
      {/* Common Area */}
      <rect x="40" y="220" width="310" height="50" fill="#fce4ec" stroke="#e91e63" strokeWidth="1"/>
      <text x="195" y="250" textAnchor="middle" fontSize="12" fill="#666">พื้นที่ส่วนกลาง</text>
      
      {/* Beacons - Show beacon markers */}
      {beacons.filter(b => b.floor === 1).map(beacon => (
        <g key={beacon.id}>
          <circle
            cx={beacon.coordinates.x}
            cy={beacon.coordinates.y}
            r="8"
            fill="#2196f3"
            stroke="white"
            strokeWidth="2"
            opacity="0.8"
          />
          <text
            x={beacon.coordinates.x}
            y={beacon.coordinates.y + 3}
            textAnchor="middle"
            fontSize="10"
            fill="white"
            style={{ pointerEvents: 'none' }}
          >
            📍
          </text>
          <text
            x={beacon.coordinates.x}
            y={beacon.coordinates.y - 15}
            textAnchor="middle"
            fontSize="10"
            fill="#666"
            fontWeight="bold"
          >
            {beacon.room}
          </text>
        </g>
      ))}
      
      {/* Devices */}
      {devices.filter(device => {
        const position = getDevicePosition(device.macAddress);
        return position && position.floor === 1 && isDeviceOnline(device.macAddress);
      }).map(device => {
        const position = getDevicePosition(device.macAddress);
        if (!position) return null;

        const isOnline = isDeviceOnline(device.macAddress);
        const x = position.coordinates.x;
        const y = position.coordinates.y;
        
        // Show device with pulsing animation if recently updated (within 2 minutes)
        const recentThreshold = 2 * 60 * 1000; // 2 minutes
        const isRecent = position.lastUpdate && 
          (Date.now() - position.lastUpdate) < recentThreshold;
        
        return (
          <g key={device.id}>
            {/* Pulsing ring for recent updates */}
            {isRecent && (
              <circle
                cx={x}
                cy={y}
                r="25"
                fill="none"
                stroke={getDeviceColor(device.type, device.batteryLevel)}
                strokeWidth="2"
                opacity="0.6"
                style={{ 
                  animation: 'pulse 2s ease-in-out infinite'
                }}
              />
            )}
            
            <circle
              cx={x}
              cy={y}
              r="18"
              fill={getDeviceColor(device.type, device.batteryLevel)}
              stroke="white"
              strokeWidth="3"
              style={{ cursor: 'pointer' }}
              onClick={() => onDeviceClick(device)}
            >
              <title>
                {`${device.name} (${device.type === 'wheelchair' ? 'รถเข็น' : 'เตียง'})
ห้อง: ${position.roomName}
แบตเตอรี่: ${device.batteryLevel}%
RSSI: ${position.rssi} dBm
อัปเดตล่าสุด: ${new Date(position.lastUpdate).toLocaleString('th-TH')}`}
              </title>
            </circle>
            
            <text
              x={x}
              y={y + 5}
              textAnchor="middle"
              fontSize="12"
              fill="white"
              style={{ pointerEvents: 'none' }}
            >
              {device.type === 'wheelchair' ? '♿' : '🛏'}
            </text>
            
            {/* Device name label */}
            <text
              x={x}
              y={y + 35}
              textAnchor="middle"
              fontSize="10"
              fill="#666"
              fontWeight="bold"
            >
              {device.name}
            </text>
          </g>
        );
      })}
    </svg>
  );

  // Floor 2 Layout - Updated for your actual beacon layout (2 rooms)
  const Floor2Layout = () => (
    <svg viewBox="0 0 400 300" style={{ width: '100%', height: '100%' }}>
      {/* Building outline */}
      <rect x="20" y="20" width="360" height="260" fill="none" stroke="#666" strokeWidth="3"/>
      
      {/* Floor 2 - 2 Rooms */}
      {/* Room F2R1 */}
      <rect x="60" y="60" width="120" height="100" fill="#e1f5fe" stroke="#0288d1" strokeWidth="2"/>
      <text x="120" y="115" textAnchor="middle" fontSize="16" fill="#666" fontWeight="bold">F2R1</text>
      
      {/* Room F2R2 */}
      <rect x="200" y="60" width="120" height="100" fill="#f3e5f5" stroke="#8e24aa" strokeWidth="2"/>
      <text x="260" y="115" textAnchor="middle" fontSize="16" fill="#666" fontWeight="bold">F2R2</text>
      
      {/* Corridor */}
      <rect x="60" y="180" width="260" height="50" fill="#f5f5f5" stroke="#bdbdbd" strokeWidth="1"/>
      <text x="190" y="210" textAnchor="middle" fontSize="12" fill="#666">ทางเดิน ชั้น 2</text>
      
      {/* Staff Area */}
      <rect x="340" y="60" width="30" height="170" fill="#e8eaf6" stroke="#7986cb" strokeWidth="1"/>
      <text x="355" y="150" textAnchor="middle" fontSize="10" fill="#666" transform="rotate(-90, 355, 150)">ห้องพยาบาล</text>
      
      {/* Beacons - Show beacon markers */}
      {beacons.filter(b => b.floor === 2).map(beacon => (
        <g key={beacon.id}>
          <circle
            cx={beacon.coordinates.x}
            cy={beacon.coordinates.y}
            r="8"
            fill="#2196f3"
            stroke="white"
            strokeWidth="2"
            opacity="0.8"
          />
          <text
            x={beacon.coordinates.x}
            y={beacon.coordinates.y + 3}
            textAnchor="middle"
            fontSize="10"
            fill="white"
            style={{ pointerEvents: 'none' }}
          >
            📍
          </text>
          <text
            x={beacon.coordinates.x}
            y={beacon.coordinates.y - 15}
            textAnchor="middle"
            fontSize="10"
            fill="#666"
            fontWeight="bold"
          >
            {beacon.room}
          </text>
        </g>
      ))}
      
      {/* Devices */}
      {devices.filter(device => {
        const position = getDevicePosition(device.macAddress);
        return position && position.floor === 2 && isDeviceOnline(device.macAddress);
      }).map(device => {
        const position = getDevicePosition(device.macAddress);
        if (!position) return null;

        const isOnline = isDeviceOnline(device.macAddress);
        const x = position.coordinates.x;
        const y = position.coordinates.y;
        
        // Show device with pulsing animation if recently updated (within 2 minutes)
        const recentThreshold = 2 * 60 * 1000; // 2 minutes
        const isRecent = position.lastUpdate && 
          (Date.now() - position.lastUpdate) < recentThreshold;
        
        return (
          <g key={device.id}>
            {/* Pulsing ring for recent updates */}
            {isRecent && (
              <circle
                cx={x}
                cy={y}
                r="25"
                fill="none"
                stroke={getDeviceColor(device.type, device.batteryLevel)}
                strokeWidth="2"
                opacity="0.6"
                style={{ 
                  animation: 'pulse 2s ease-in-out infinite'
                }}
              />
            )}
            
            <circle
              cx={x}
              cy={y}
              r="18"
              fill={getDeviceColor(device.type, device.batteryLevel)}
              stroke="white"
              strokeWidth="3"
              style={{ cursor: 'pointer' }}
              onClick={() => onDeviceClick(device)}
            >
              <title>
                {`${device.name} (${device.type === 'wheelchair' ? 'รถเข็น' : 'เตียง'})
ห้อง: ${position.roomName}
แบตเตอรี่: ${device.batteryLevel}%
RSSI: ${position.rssi} dBm
อัปเดตล่าสุด: ${new Date(position.lastUpdate).toLocaleString('th-TH')}`}
              </title>
            </circle>
            
            <text
              x={x}
              y={y + 5}
              textAnchor="middle"
              fontSize="12"
              fill="white"
              style={{ pointerEvents: 'none' }}
            >
              {device.type === 'wheelchair' ? '♿' : '🛏'}
            </text>
            
            {/* Device name label */}
            <text
              x={x}
              y={y + 35}
              textAnchor="middle"
              fontSize="10"
              fill="#666"
              fontWeight="bold"
            >
              {device.name}
            </text>
          </g>
        );
      })}
    </svg>
  );

  return (
    <Box
      sx={{
        border: '2px solid #e0e0e0',
        borderRadius: 2,
        bgcolor: 'background.paper',
        p: 2,
        height: 400,
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h6">
          ชั้น {floor}
        </Typography>
        <Box display="flex" gap={1}>
          <Chip size="small" label="♿ รถเข็น" color="success" />
          <Chip size="small" label="🛏 เตียง" color="warning" />
        </Box>
      </Box>
      
      <Box sx={{ flex: 1, position: 'relative' }}>
        {floor === 1 ? <Floor1Layout /> : <Floor2Layout />}
        
        {/* Show offline devices list */}
        {(() => {
          const offlineDevices = devices.filter(device => 
            !isDeviceOnline(device.macAddress)
          );
          
          if (offlineDevices.length > 0) {
            return (
              <Box
                sx={{
                  position: 'absolute',
                  top: 10,
                  right: 10,
                  bgcolor: 'rgba(255, 255, 255, 0.9)',
                  p: 1,
                  borderRadius: 1,
                  border: '1px solid #e0e0e0',
                  maxWidth: 200
                }}
              >
                <Typography variant="caption" display="block" fontWeight="bold" color="error">
                  <SignalWifiOff fontSize="small" /> Offline Devices
                </Typography>
                {offlineDevices.map(device => (
                  <Typography key={device.id} variant="caption" display="block" color="text.secondary">
                    • {device.name} ({device.type})
                  </Typography>
                ))}
              </Box>
            );
          }
          return null;
        })()}
      </Box>
      
      {/* Legend */}
      <Box mt={2} display="flex" justifyContent="center" flexWrap="wrap" gap={1}>
        <Chip size="small" icon={<BatteryFull />} label="แบตเต็ม" sx={{ color: '#4caf50' }} />
        <Chip size="small" icon={<Battery3Bar />} label="แบตปานกลาง" sx={{ color: '#ff9800' }} />
        <Chip size="small" icon={<Battery1Bar />} label="แบตต่ำ" sx={{ color: '#f44336' }} />
      </Box>
    </Box>
  );
};

export default FloorMap;