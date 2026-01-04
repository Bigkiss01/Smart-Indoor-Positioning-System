import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Grid,
  Card,
  CardContent,
  CardActionArea,
  Typography,
  Box,
  TextField,
  InputAdornment,
  Chip,
  Avatar,
  Alert,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack
} from '@mui/material';
import {
  Search,
  Refresh,
  Accessible,
  Hotel,
  Battery1Bar,
  Battery3Bar,
  BatteryFull,
  LocationOn,
  AccessTime,
  DeviceHub
} from '@mui/icons-material';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import { getAllDevices, getAllBeacons, subscribeToDeviceLocations } from '../services/api';

const AllDevicesPage = () => {
  const navigate = useNavigate();
  const [devices, setDevices] = useState([]);
  const [beacons, setBeacons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('name');

  useEffect(() => {
    loadData();
    
    // Subscribe to real-time location updates
    const unsubscribe = subscribeToDeviceLocations((snapshot) => {
      if (snapshot.exists()) {
        const locations = snapshot.val();
        
        // Update device locations with real-time data
        setDevices(prevDevices => 
          prevDevices.map(device => {
            const locationData = locations[device.id];
            if (locationData) {
              return {
                ...device,
                location: {
                  ...device.location,
                  beaconId: locationData.beaconMAC,
                  rssi: locationData.rssi
                },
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

  const getBatteryIcon = (level) => {
    if (level < 20) return <Battery1Bar sx={{ color: '#f44336' }} />;
    if (level < 50) return <Battery3Bar sx={{ color: '#ff9800' }} />;
    return <BatteryFull sx={{ color: '#4caf50' }} />;
  };

  const getBatteryColor = (level) => {
    if (level < 20) return 'error';
    if (level < 50) return 'warning';
    return 'success';
  };

  const getDeviceIcon = (type) => {
    return type === 'wheelchair' ? <Accessible /> : <Hotel />;
  };

  const getDeviceColor = (type) => {
    return type === 'wheelchair' ? '#4caf50' : '#ff9800';
  };

  const getCurrentLocation = (device) => {
    if (!device.location?.beaconId) return 'ไม่ทราบตำแหน่ง';
    
    const beacon = beacons.find(b => b.macAddress === device.location.beaconId);
    return beacon ? beacon.name : 'ตำแหน่งไม่ทราบ';
  };

  const getDeviceStatus = (device) => {
    if (!device.lastUpdate) return { label: 'ไม่มีสัญญาณ', color: 'error' };
    
    const lastUpdate = device.lastUpdate.toDate ? device.lastUpdate.toDate() : new Date(device.lastUpdate);
    const now = new Date();
    const diffInMinutes = Math.floor((now - lastUpdate) / 60000);
    
    if (diffInMinutes < 5) return { label: 'ออนไลน์', color: 'success' };
    if (diffInMinutes < 30) return { label: 'ไม่แน่ใจ', color: 'warning' };
    return { label: 'ออฟไลน์', color: 'error' };
  };

  const formatLastUpdate = (timestamp) => {
    if (!timestamp) return 'ไม่มีข้อมูล';
    
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / 60000);
    
    if (diffInMinutes < 1) return 'เมื่อสักครู่';
    if (diffInMinutes < 60) return `${diffInMinutes} นาทีที่แล้ว`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} ชั่วโมงที่แล้ว`;
    return date.toLocaleDateString('th-TH');
  };

  // Filter and sort devices
  const filteredDevices = devices
    .filter(device => {
      // Search filter
      const matchesSearch = device.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           device.macAddress.toLowerCase().includes(searchTerm.toLowerCase());
      
      // Type filter
      const matchesType = filterType === 'all' || device.type === filterType;
      
      // Status filter
      let matchesStatus = true;
      if (filterStatus !== 'all') {
        const status = getDeviceStatus(device);
        if (filterStatus === 'online') {
          matchesStatus = status.color === 'success';
        } else if (filterStatus === 'offline') {
          matchesStatus = status.color === 'error';
        } else if (filterStatus === 'low_battery') {
          matchesStatus = device.batteryLevel < 20;
        }
      }
      
      return matchesSearch && matchesType && matchesStatus;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'battery':
          return b.batteryLevel - a.batteryLevel;
        case 'lastUpdate':
          const dateA = a.lastUpdate ? (a.lastUpdate.toDate ? a.lastUpdate.toDate() : new Date(a.lastUpdate)) : new Date(0);
          const dateB = b.lastUpdate ? (b.lastUpdate.toDate ? b.lastUpdate.toDate() : new Date(b.lastUpdate)) : new Date(0);
          return dateB - dateA;
        case 'type':
          return a.type.localeCompare(b.type);
        default:
          return 0;
      }
    });

  const handleDeviceClick = (deviceId) => {
    navigate(`/device/${deviceId}`);
  };

  if (loading) {
    return <LoadingSpinner message="กำลังโหลดรายการอุปกรณ์..." />;
  }

  return (
    <Layout title="อุปกรณ์ทั้งหมด">
      <Box sx={{ width: '100%' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" gutterBottom>
            อุปกรณ์ทั้งหมด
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

        {/* Search and Filters */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Stack spacing={2}>
              <TextField
                fullWidth
                placeholder="ค้นหาอุปกรณ์ (ชื่อหรือ MAC Address)"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
              />
              
              <Box display="flex" gap={2} flexWrap="wrap">
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <InputLabel>ประเภท</InputLabel>
                  <Select
                    value={filterType}
                    label="ประเภท"
                    onChange={(e) => setFilterType(e.target.value)}
                  >
                    <MenuItem value="all">ทั้งหมด</MenuItem>
                    <MenuItem value="wheelchair">รถเข็น</MenuItem>
                    <MenuItem value="bed">เตียง</MenuItem>
                  </Select>
                </FormControl>
                
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <InputLabel>สถานะ</InputLabel>
                  <Select
                    value={filterStatus}
                    label="สถานะ"
                    onChange={(e) => setFilterStatus(e.target.value)}
                  >
                    <MenuItem value="all">ทั้งหมด</MenuItem>
                    <MenuItem value="online">ออนไลน์</MenuItem>
                    <MenuItem value="offline">ออฟไลน์</MenuItem>
                    <MenuItem value="low_battery">แบตต่ำ</MenuItem>
                  </Select>
                </FormControl>
                
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <InputLabel>เรียงตาม</InputLabel>
                  <Select
                    value={sortBy}
                    label="เรียงตาม"
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <MenuItem value="name">ชื่อ</MenuItem>
                    <MenuItem value="type">ประเภท</MenuItem>
                    <MenuItem value="battery">แบตเตอรี่</MenuItem>
                    <MenuItem value="lastUpdate">อัปเดตล่าสุด</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            </Stack>
          </CardContent>
        </Card>

        {/* Results Summary */}
        <Box mb={2}>
          <Typography variant="body1" color="textSecondary">
            พบ {filteredDevices.length} อุปกรณ์ จากทั้งหมด {devices.length} อุปกรณ์
          </Typography>
        </Box>

        {/* Device Grid */}
        {filteredDevices.length === 0 ? (
          <Alert severity="info">
            ไม่พบอุปกรณ์ที่ตรงกับเงื่อนไขการค้นหา
          </Alert>
        ) : (
          <Grid container spacing={3}>
            {filteredDevices.map((device) => {
              const status = getDeviceStatus(device);
              const location = getCurrentLocation(device);
              
              return (
                <Grid item xs={12} sm={6} md={4} key={device.id}>
                  <Card 
                    elevation={2}
                    sx={{ 
                      height: '100%',
                      '&:hover': {
                        elevation: 6,
                        transform: 'translateY(-2px)',
                        transition: 'all 0.2s ease-in-out'
                      }
                    }}
                  >
                    <CardActionArea 
                      onClick={() => handleDeviceClick(device.id)}
                      sx={{ height: '100%', p: 2 }}
                    >
                      <Box display="flex" alignItems="center" gap={2} mb={2}>
                        <Avatar
                          sx={{
                            bgcolor: getDeviceColor(device.type),
                            width: 56,
                            height: 56
                          }}
                        >
                          {getDeviceIcon(device.type)}
                        </Avatar>
                        
                        <Box flex={1}>
                          <Typography variant="h6" noWrap>
                            {device.name}
                          </Typography>
                          <Typography variant="body2" color="textSecondary" noWrap>
                            {device.macAddress}
                          </Typography>
                        </Box>
                        
                        <Chip
                          label={status.label}
                          color={status.color}
                          size="small"
                        />
                      </Box>
                      
                      <Box display="flex" alignItems="center" gap={1} mb={1}>
                        <DeviceHub sx={{ fontSize: 16, color: 'text.secondary' }} />
                        <Typography variant="body2" color="textSecondary">
                          {device.type === 'wheelchair' ? 'รถเข็น' : 'เตียงผู้ป่วย'}
                        </Typography>
                      </Box>
                      
                      <Box display="flex" alignItems="center" gap={1} mb={1}>
                        {getBatteryIcon(device.batteryLevel)}
                        <Typography variant="body2" color="textSecondary">
                          แบตเตอรี่ {device.batteryLevel}%
                        </Typography>
                        <Chip
                          label={`${device.batteryLevel}%`}
                          color={getBatteryColor(device.batteryLevel)}
                          size="small"
                          variant="outlined"
                        />
                      </Box>
                      
                      <Box display="flex" alignItems="center" gap={1} mb={1}>
                        <LocationOn sx={{ fontSize: 16, color: 'text.secondary' }} />
                        <Typography variant="body2" color="textSecondary" noWrap>
                          {location}
                        </Typography>
                      </Box>
                      
                      <Box display="flex" alignItems="center" gap={1}>
                        <AccessTime sx={{ fontSize: 16, color: 'text.secondary' }} />
                        <Typography variant="body2" color="textSecondary">
                          {formatLastUpdate(device.lastUpdate)}
                        </Typography>
                      </Box>
                    </CardActionArea>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}
      </Box>
    </Layout>
  );
};

export default AllDevicesPage;