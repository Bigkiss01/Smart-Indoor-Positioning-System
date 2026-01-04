import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Avatar,
  Button,
  Alert,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress
} from '@mui/material';
import {
  ArrowBack,
  Edit,
  Delete,
  Accessible,
  Hotel,
  Battery1Bar,
  Battery3Bar,
  BatteryFull,
  LocationOn,
  AccessTime,
  DeviceHub,
  Wifi,
  Update,
  History,
  Save,
  Cancel
} from '@mui/icons-material';
import Layout from '../components/Layout';
import FloorMap from '../components/FloorMap';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  getDeviceById, 
  getAllBeacons, 
  updateDevice, 
  deleteDevice, 
  getDeviceHistory,
  subscribeToDeviceLocations 
} from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const DeviceDetailPage = () => {
  const { deviceId } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  
  const [device, setDevice] = useState(null);
  const [beacons, setBeacons] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadDeviceData();
    
    // Subscribe to real-time location updates for this specific device
    const unsubscribe = subscribeToDeviceLocations((snapshot) => {
      if (snapshot.exists()) {
        const locations = snapshot.val();
        const deviceLocation = locations[deviceId];
        
        if (deviceLocation && device) {
          setDevice(prevDevice => ({
            ...prevDevice,
            location: {
              ...prevDevice.location,
              beaconId: deviceLocation.beaconMAC,
              rssi: deviceLocation.rssi
            },
            lastUpdate: new Date(deviceLocation.timestamp)
          }));
        }
      }
    });

    return () => unsubscribe();
  }, [deviceId, device]);

  const loadDeviceData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [deviceData, beaconsData, historyData] = await Promise.all([
        getDeviceById(deviceId),
        getAllBeacons(),
        getDeviceHistory(deviceId, 20).catch(() => []) // Don't fail if history doesn't exist
      ]);
      
      if (!deviceData) {
        setError('ไม่พบอุปกรณ์ที่ระบุ');
        return;
      }
      
      setDevice(deviceData);
      setBeacons(beaconsData);
      setHistory(historyData);
      setEditForm({
        name: deviceData.name,
        type: deviceData.type,
        status: deviceData.status || 'ready'
      });
    } catch (err) {
      console.error('Error loading device data:', err);
      setError('ไม่สามารถโหลดข้อมูลอุปกรณ์ได้');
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
    if (level < 20) return '#f44336';
    if (level < 50) return '#ff9800';
    return '#4caf50';
  };

  const getDeviceIcon = (type) => {
    return type === 'wheelchair' ? <Accessible /> : <Hotel />;
  };

  const getCurrentLocation = () => {
    if (!device.location?.beaconId) return 'ไม่ทราบตำแหน่ง';
    
    const beacon = beacons.find(b => b.macAddress === device.location.beaconId);
    return beacon ? beacon.name : 'ตำแหน่งไม่ทราบ';
  };

  const getDeviceStatus = () => {
    if (!device.lastUpdate) return { label: 'ไม่มีสัญญาณ', color: 'error' };
    
    const lastUpdate = device.lastUpdate.toDate ? device.lastUpdate.toDate() : new Date(device.lastUpdate);
    const now = new Date();
    const diffInMinutes = Math.floor((now - lastUpdate) / 60000);
    
    if (diffInMinutes < 5) return { label: 'ออนไลน์', color: 'success' };
    if (diffInMinutes < 30) return { label: 'ไม่แน่ใจ', color: 'warning' };
    return { label: 'ออฟไลน์', color: 'error' };
  };

  const formatDateTime = (timestamp) => {
    if (!timestamp) return 'ไม่มีข้อมูล';
    
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleString('th-TH');
  };

  const handleEditSubmit = async () => {
    try {
      setSaving(true);
      await updateDevice(deviceId, editForm);
      
      setDevice(prev => ({
        ...prev,
        ...editForm,
        updatedAt: new Date()
      }));
      
      setEditDialogOpen(false);
    } catch (error) {
      console.error('Error updating device:', error);
      alert('ไม่สามารถอัปเดตข้อมูลได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      setSaving(true);
      await deleteDevice(deviceId);
      navigate('/all-devices');
    } catch (error) {
      console.error('Error deleting device:', error);
      alert('ไม่สามารถลบอุปกรณ์ได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setSaving(false);
      setDeleteDialogOpen(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="กำลังโหลดข้อมูลอุปกรณ์..." />;
  }

  if (error || !device) {
    return (
      <Layout title="ไม่พบอุปกรณ์">
        <Alert severity="error" action={
          <Button color="inherit" onClick={() => navigate('/all-devices')}>
            กลับสู่รายการอุปกรณ์
          </Button>
        }>
          {error || 'ไม่พบอุปกรณ์ที่ระบุ'}
        </Alert>
      </Layout>
    );
  }

  const status = getDeviceStatus();
  const currentLocation = getCurrentLocation();

  return (
    <Layout title={`รายละเอียด - ${device.name}`}>
      <Box sx={{ width: '100%' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box display="flex" alignItems="center" gap={2}>
            <Button
              startIcon={<ArrowBack />}
              onClick={() => navigate('/all-devices')}
            >
              กลับ
            </Button>
            <Typography variant="h4">
              {device.name}
            </Typography>
          </Box>
          
          {isAdmin() && (
            <Box display="flex" gap={1}>
              <Button
                variant="outlined"
                startIcon={<Edit />}
                onClick={() => setEditDialogOpen(true)}
              >
                แก้ไข
              </Button>
              <Button
                variant="outlined"
                color="error"
                startIcon={<Delete />}
                onClick={() => setDeleteDialogOpen(true)}
              >
                ลบ
              </Button>
            </Box>
          )}
        </Box>

        <Grid container spacing={3}>
          {/* Device Info Card */}
          <Grid item xs={12} md={6}>
            <Card elevation={3}>
              <CardContent>
                <Box display="flex" alignItems="center" gap={3} mb={3}>
                  <Avatar
                    sx={{
                      bgcolor: device.type === 'wheelchair' ? '#4caf50' : '#ff9800',
                      width: 80,
                      height: 80
                    }}
                  >
                    {getDeviceIcon(device.type)}
                  </Avatar>
                  
                  <Box>
                    <Typography variant="h5" gutterBottom>
                      {device.name}
                    </Typography>
                    <Chip
                      label={status.label}
                      color={status.color}
                      sx={{ mr: 1 }}
                    />
                    <Chip
                      label={device.type === 'wheelchair' ? 'รถเข็น' : 'เตียงผู้ป่วย'}
                      variant="outlined"
                    />
                  </Box>
                </Box>

                <List>
                  <ListItem>
                    <ListItemIcon>
                      <DeviceHub />
                    </ListItemIcon>
                    <ListItemText 
                      primary="MAC Address" 
                      secondary={device.macAddress} 
                    />
                  </ListItem>
                  
                  <ListItem>
                    <ListItemIcon>
                      {getBatteryIcon(device.batteryLevel)}
                    </ListItemIcon>
                    <ListItemText 
                      primary="แบตเตอรี่" 
                      secondary={
                        <Box>
                          <Typography variant="body2">
                            {device.batteryLevel}%
                          </Typography>
                          <LinearProgress
                            variant="determinate"
                            value={device.batteryLevel}
                            sx={{
                              mt: 1,
                              height: 6,
                              borderRadius: 3,
                              bgcolor: 'grey.200',
                              '& .MuiLinearProgress-bar': {
                                bgcolor: getBatteryColor(device.batteryLevel)
                              }
                            }}
                          />
                        </Box>
                      }
                      secondaryTypographyProps={{ component: 'div' }}
                    />
                  </ListItem>
                  
                  <ListItem>
                    <ListItemIcon>
                      <LocationOn />
                    </ListItemIcon>
                    <ListItemText 
                      primary="ตำแหน่งปัจจุบัน" 
                      secondary={`${currentLocation} (ชั้น ${device.floor})`}
                    />
                  </ListItem>
                  
                  <ListItem>
                    <ListItemIcon>
                      <Wifi />
                    </ListItemIcon>
                    <ListItemText 
                      primary="สัญญาณ" 
                      secondary={device.location?.rssi ? `${device.location.rssi} dBm` : 'ไม่มีข้อมูล'} 
                    />
                  </ListItem>
                  
                  <ListItem>
                    <ListItemIcon>
                      <AccessTime />
                    </ListItemIcon>
                    <ListItemText 
                      primary="อัปเดตล่าสุด" 
                      secondary={formatDateTime(device.lastUpdate)} 
                    />
                  </ListItem>
                  
                  <ListItem>
                    <ListItemIcon>
                      <Update />
                    </ListItemIcon>
                    <ListItemText 
                      primary="สร้างเมื่อ" 
                      secondary={formatDateTime(device.createdAt)} 
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Floor Map */}
          <Grid item xs={12} md={6}>
            <Card elevation={3}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  ตำแหน่งบนแผนผัง
                </Typography>
                <FloorMap
                  floor={device.floor}
                  devices={[device]}
                  beacons={beacons}
                  onDeviceClick={() => {}}
                />
              </CardContent>
            </Card>
          </Grid>

          {/* Location History */}
          <Grid item xs={12}>
            <Card elevation={3}>
              <CardContent>
                <Typography variant="h6" gutterBottom display="flex" alignItems="center" gap={1}>
                  <History />
                  ประวัติการเคลื่อนย้าย
                </Typography>
                
                {history.length === 0 ? (
                  <Alert severity="info">
                    ไม่มีประวัติการเคลื่อนย้าย
                  </Alert>
                ) : (
                  <TableContainer component={Paper} variant="outlined">
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell>วันที่/เวลา</TableCell>
                          <TableCell>ตำแหน่ง</TableCell>
                          <TableCell>ชั้น</TableCell>
                          <TableCell>สัญญาณ</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {history.map((record, index) => {
                          const beacon = beacons.find(b => b.macAddress === record.beaconId);
                          return (
                            <TableRow key={index}>
                              <TableCell>
                                {formatDateTime(record.timestamp)}
                              </TableCell>
                              <TableCell>
                                {beacon ? beacon.name : 'ไม่ทราบตำแหน่ง'}
                              </TableCell>
                              <TableCell>
                                {beacon ? `ชั้น ${beacon.floor}` : '-'}
                              </TableCell>
                              <TableCell>
                                {record.rssi ? `${record.rssi} dBm` : '-'}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Edit Dialog */}
        <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>แก้ไขข้อมูลอุปกรณ์</DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                label="ชื่ออุปกรณ์"
                fullWidth
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              />
              
              <FormControl fullWidth>
                <InputLabel>ประเภท</InputLabel>
                <Select
                  value={editForm.type}
                  label="ประเภท"
                  onChange={(e) => setEditForm({ ...editForm, type: e.target.value })}
                >
                  <MenuItem value="wheelchair">รถเข็น</MenuItem>
                  <MenuItem value="bed">เตียงผู้ป่วย</MenuItem>
                </Select>
              </FormControl>
              
              <FormControl fullWidth>
                <InputLabel>สถานะ</InputLabel>
                <Select
                  value={editForm.status}
                  label="สถานะ"
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                >
                  <MenuItem value="ready">พร้อมใช้งาน</MenuItem>
                  <MenuItem value="in_use">กำลังใช้งาน</MenuItem>
                  <MenuItem value="maintenance">ซ่อมบำรุง</MenuItem>
                  <MenuItem value="out_of_order">ชำรุด</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditDialogOpen(false)} disabled={saving}>
              ยกเลิก
            </Button>
            <Button 
              onClick={handleEditSubmit} 
              variant="contained" 
              disabled={saving}
              startIcon={saving ? null : <Save />}
            >
              {saving ? 'กำลังบันทึก...' : 'บันทึก'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
          <DialogTitle>ยืนยันการลบอุปกรณ์</DialogTitle>
          <DialogContent>
            <Alert severity="warning" sx={{ mb: 2 }}>
              การดำเนินการนี้ไม่สามารถยกเลิกได้!
            </Alert>
            <Typography>
              คุณต้องการลบอุปกรณ์ "{device.name}" ออกจากระบบใช่หรือไม่?
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteDialogOpen(false)} disabled={saving}>
              ยกเลิก
            </Button>
            <Button 
              onClick={handleDelete} 
              color="error" 
              variant="contained" 
              disabled={saving}
              startIcon={saving ? null : <Delete />}
            >
              {saving ? 'กำลังลบ...' : 'ลบอุปกรณ์'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Layout>
  );
};

export default DeviceDetailPage;