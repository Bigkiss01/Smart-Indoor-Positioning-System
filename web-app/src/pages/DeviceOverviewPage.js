import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Tabs,
  Tab,
  Alert,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider
} from '@mui/material';
import {
  Refresh,
  DeviceHub,
  Battery1Bar,
  Battery3Bar,
  BatteryFull,
  Accessible,
  Hotel,
  AccessTime,
  LocationOn
} from '@mui/icons-material';
import Layout from '../components/Layout';
import FloorMap from '../components/FloorMap';
import LoadingSpinner from '../components/LoadingSpinner';
import { getAllDevices, getAllBeacons, subscribeToDeviceLocations } from '../services/api';
import { realtimeDb } from '../services/firebase';

const DeviceOverviewPage = () => {
  const navigate = useNavigate();
  const [selectedFloor, setSelectedFloor] = useState(1);
  const [devices, setDevices] = useState([]);
  const [beacons, setBeacons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);

  useEffect(() => {
    loadData();
    
    // Subscribe to real-time location updates
    const unsubscribe = subscribeToDeviceLocations((snapshot) => {
      if (snapshot.exists()) {
        const locations = snapshot.val();
        setLastUpdate(new Date());
        
        // Update device locations with real-time data  
        setDevices(prevDevices => 
          prevDevices.map(device => {
            const locationData = locations[device.name]; // Use device name as key
            if (locationData) {
              return {
                ...device,
                location: {
                  ...device.location,
                  beaconId: locationData.beaconId,
                  rssi: locationData.rssi,
                  coordinates: locationData.coordinates
                },
                batteryLevel: locationData.batteryLevel,
                status: locationData.status,
                lastUpdate: new Date(locationData.timestamp)
              };
            }
            return device;
          })
        );
      }
    });

    return () => unsubscribe();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [devicesData, beaconsData] = await Promise.all([
        getAllDevices(),
        getAllBeacons()
      ]);
      
      setDevices(devicesData);
      setBeacons(beaconsData);
    } catch (err) {
      console.error('Error loading data:', err);
      setError('ไม่สามารถโหลดข้อมูลได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setLoading(false);
    }
  };

  const handleDeviceClick = (device) => {
    setSelectedDevice(device);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedDevice(null);
  };

  const getDeviceStats = (floor) => {
    const floorDevices = devices.filter(d => d.floor === floor);
    return {
      total: floorDevices.length,
      wheelchairs: floorDevices.filter(d => d.type === 'wheelchair').length,
      beds: floorDevices.filter(d => d.type === 'bed').length,
      lowBattery: floorDevices.filter(d => d.batteryLevel < 20).length,
      online: floorDevices.filter(d => {
        if (!d.lastUpdate) return false;
        const lastUpdate = d.lastUpdate.toDate ? d.lastUpdate.toDate() : new Date(d.lastUpdate);
        const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
        return lastUpdate > fiveMinutesAgo;
      }).length
    };
  };

  const getBatteryIcon = (level) => {
    if (level < 20) return <Battery1Bar sx={{ color: '#f44336' }} />;
    if (level < 50) return <Battery3Bar sx={{ color: '#ff9800' }} />;
    return <BatteryFull sx={{ color: '#4caf50' }} />;
  };

  const formatLastUpdate = (timestamp) => {
    if (!timestamp) return 'ไม่มีข้อมูล';
    
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / 60000);
    
    if (diffInMinutes < 1) return 'เมื่อสักครู่';
    if (diffInMinutes < 60) return `${diffInMinutes} นาทีที่แล้ว`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} ชั่วโมงที่แล้ว`;
    return date.toLocaleString('th-TH');
  };

  const getCurrentLocation = (device) => {
    if (!device.location?.beaconId) return 'ไม่ทราบตำแหน่ง';
    
    const beacon = beacons.find(b => b.macAddress === device.location.beaconId);
    return beacon ? beacon.name : 'ตำแหน่งไม่ทราบ';
  };

  if (loading) {
    return <LoadingSpinner message="กำลังโหลดข้อมูลอุปกรณ์..." />;
  }

  const floor1Stats = getDeviceStats(1);
  const floor2Stats = getDeviceStats(2);

  return (
    <Layout title="ภาพรวมอุปกรณ์">
      <Box sx={{ width: '100%' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" gutterBottom>
            ภาพรวมอุปกรณ์
          </Typography>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={loadData}
            disabled={loading}
          >
            รีเฟรช
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {lastUpdate && (
          <Alert severity="info" sx={{ mb: 3 }}>
            อัปเดตล่าสุด: {lastUpdate.toLocaleString('th-TH')}
          </Alert>
        )}

        {/* Floor Tabs */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={selectedFloor} onChange={(e, newValue) => setSelectedFloor(newValue)}>
            <Tab 
              label={
                <Box display="flex" alignItems="center" gap={1}>
                  ชั้น 1
                  <Chip size="small" label={floor1Stats.total} color="primary" />
                </Box>
              } 
              value={1} 
            />
            <Tab 
              label={
                <Box display="flex" alignItems="center" gap={1}>
                  ชั้น 2
                  <Chip size="small" label={floor2Stats.total} color="primary" />
                </Box>
              } 
              value={2} 
            />
          </Tabs>
        </Box>

        {/* Floor Statistics */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          {[
            { 
              label: 'อุปกรณ์ทั้งหมด', 
              value: selectedFloor === 1 ? floor1Stats.total : floor2Stats.total,
              color: '#007cba',
              icon: <DeviceHub />
            },
            { 
              label: 'รถเข็น', 
              value: selectedFloor === 1 ? floor1Stats.wheelchairs : floor2Stats.wheelchairs,
              color: '#4caf50',
              icon: <Accessible />
            },
            { 
              label: 'เตียง', 
              value: selectedFloor === 1 ? floor1Stats.beds : floor2Stats.beds,
              color: '#ff9800',
              icon: <Hotel />
            },
            { 
              label: 'ออนไลน์', 
              value: selectedFloor === 1 ? floor1Stats.online : floor2Stats.online,
              color: '#4caf50',
              icon: <LocationOn />
            },
            { 
              label: 'แบตต่ำ', 
              value: selectedFloor === 1 ? floor1Stats.lowBattery : floor2Stats.lowBattery,
              color: '#f44336',
              icon: <Battery1Bar />
            }
          ].map((stat, index) => (
            <Grid item xs={6} sm={4} md={2.4} key={index}>
              <Card elevation={2}>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Box sx={{ color: stat.color, mb: 1 }}>
                    {stat.icon}
                  </Box>
                  <Typography variant="h5" sx={{ color: stat.color, fontWeight: 600 }}>
                    {stat.value}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {stat.label}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Floor Map */}
        <Card elevation={3}>
          <CardContent>
            <FloorMap
              floor={selectedFloor}
              devices={devices}
              beacons={beacons}
              onDeviceClick={handleDeviceClick}
              realtimeDb={realtimeDb}
            />
          </CardContent>
        </Card>

        {/* Device Details Dialog */}
        <Dialog 
          open={dialogOpen} 
          onClose={handleCloseDialog}
          maxWidth="sm"
          fullWidth
        >
          {selectedDevice && (
            <>
              <DialogTitle>
                <Box display="flex" alignItems="center" gap={2}>
                  {selectedDevice.type === 'wheelchair' ? <Accessible /> : <Hotel />}
                  {selectedDevice.name}
                </Box>
              </DialogTitle>
              <DialogContent>
                <List>
                  <ListItem>
                    <ListItemIcon>
                      <DeviceHub />
                    </ListItemIcon>
                    <ListItemText 
                      primary="ประเภท" 
                      secondary={selectedDevice.type === 'wheelchair' ? 'รถเข็น' : 'เตียงผู้ป่วย'} 
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      {getBatteryIcon(selectedDevice.batteryLevel)}
                    </ListItemIcon>
                    <ListItemText 
                      primary="แบตเตอรี่" 
                      secondary={`${selectedDevice.batteryLevel}%`} 
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <LocationOn />
                    </ListItemIcon>
                    <ListItemText 
                      primary="ตำแหน่งปัจจุบัน" 
                      secondary={getCurrentLocation(selectedDevice)} 
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <AccessTime />
                    </ListItemIcon>
                    <ListItemText 
                      primary="อัปเดตล่าสุด" 
                      secondary={formatLastUpdate(selectedDevice.lastUpdate)} 
                    />
                  </ListItem>
                </List>
              </DialogContent>
              <DialogActions>
                <Button onClick={handleCloseDialog}>ปิด</Button>
                <Button
                  variant="contained"
                  onClick={() => {
                    navigate(`/device/${selectedDevice.id}`);
                    handleCloseDialog();
                  }}
                >
                  ดูรายละเอียด
                </Button>
              </DialogActions>
            </>
          )}
        </Dialog>
      </Box>
    </Layout>
  );
};

export default DeviceOverviewPage;