import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Alert,
  Checkbox,
  FormControlLabel,
  TextField,
  InputAdornment,
  Chip,
  Avatar,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  LinearProgress
} from '@mui/material';
import {
  ArrowBack,
  Delete,
  Search,
  Warning,
  DeviceHub,
  Accessible,
  Hotel,
  Battery1Bar,
  Battery3Bar,
  BatteryFull,
  SelectAll,
  CheckBox,
  CheckBoxOutlineBlank
} from '@mui/icons-material';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  getAllDevices, 
  deleteMultipleDevices 
} from '../services/api';

const DeleteDevicePage = () => {
  const navigate = useNavigate();
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedDevices, setSelectedDevices] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [devicesToDelete, setDevicesToDelete] = useState([]);

  useEffect(() => {
    loadDevices();
  }, []);

  const loadDevices = async () => {
    try {
      setLoading(true);
      setError('');
      
      const devicesData = await getAllDevices();
      setDevices(devicesData);
    } catch (err) {
      console.error('Error loading devices:', err);
      setError('ไม่สามารถโหลดรายการอุปกรณ์ได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setLoading(false);
    }
  };

  const filteredDevices = devices.filter(device =>
    device.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    device.macAddress.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (device.type === 'wheelchair' && 'รถเข็น'.includes(searchTerm)) ||
    (device.type === 'bed' && 'เตียง'.includes(searchTerm))
  );

  const handleSelectDevice = (deviceId) => {
    const newSelected = new Set(selectedDevices);
    if (newSelected.has(deviceId)) {
      newSelected.delete(deviceId);
    } else {
      newSelected.add(deviceId);
    }
    setSelectedDevices(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedDevices.size === filteredDevices.length) {
      // Deselect all
      setSelectedDevices(new Set());
    } else {
      // Select all filtered devices
      setSelectedDevices(new Set(filteredDevices.map(device => device.id)));
    }
  };

  const getBatteryIcon = (level) => {
    if (level < 20) return <Battery1Bar sx={{ color: '#f44336' }} />;
    if (level < 50) return <Battery3Bar sx={{ color: '#ff9800' }} />;
    return <BatteryFull sx={{ color: '#4caf50' }} />;
  };

  const getDeviceIcon = (type) => {
    return type === 'wheelchair' ? <Accessible /> : <Hotel />;
  };

  const getDeviceColor = (type) => {
    return type === 'wheelchair' ? '#4caf50' : '#ff9800';
  };

  const handleDeleteClick = () => {
    if (selectedDevices.size === 0) {
      setError('กรุณาเลือกอุปกรณ์ที่ต้องการลบ');
      return;
    }

    const devicesToDelete = devices.filter(device => selectedDevices.has(device.id));
    setDevicesToDelete(devicesToDelete);
    setConfirmDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    try {
      setDeleting(true);
      setError('');
      
      const deviceIds = devicesToDelete.map(device => device.id);
      await deleteMultipleDevices(deviceIds);
      
      // Remove deleted devices from local state
      setDevices(prevDevices => 
        prevDevices.filter(device => !selectedDevices.has(device.id))
      );
      
      setSelectedDevices(new Set());
      setConfirmDialogOpen(false);
      setSuccess(`ลบอุปกรณ์สำเร็จ ${deviceIds.length} รายการ`);
      
    } catch (error) {
      console.error('Error deleting devices:', error);
      setError('ไม่สามารถลบอุปกรณ์ได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setDeleting(false);
    }
  };

  const formatLastUpdate = (timestamp) => {
    if (!timestamp) return 'ไม่มีข้อมูล';
    
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('th-TH');
  };

  if (loading) {
    return <LoadingSpinner message="กำลังโหลดรายการอุปกรณ์..." />;
  }

  return (
    <Layout title="ลบอุปกรณ์">
      <Box sx={{ width: '100%' }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box display="flex" alignItems="center" gap={2}>
            <Button
              startIcon={<ArrowBack />}
              onClick={() => navigate('/dashboard')}
            >
              กลับ
            </Button>
            <Typography variant="h4" color="error.main">
              ลบอุปกรณ์
            </Typography>
          </Box>
        </Box>

        {/* Warning Alert */}
        <Alert severity="warning" sx={{ mb: 3 }}>
          <Typography variant="body2">
            <strong>คำเตือน:</strong> การลบอุปกรณ์จะทำให้ข้อมูลทั้งหมดของอุปกรณ์นั้นถูกลบออกจากระบบอย่างถาวร 
            รวมถึงประวัติการเคลื่อนย้ายและข้อมูลตำแหน่ง <strong>การดำเนินการนี้ไม่สามารถยกเลิกได้!</strong>
          </Typography>
        </Alert>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 3 }}>
            {success}
          </Alert>
        )}

        {/* Search and Controls */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Box display="flex" gap={2} alignItems="center" mb={2}>
              <TextField
                fullWidth
                placeholder="ค้นหาอุปกรณ์ (ชื่อ, MAC Address, หรือประเภท)"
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
            </Box>

            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Box display="flex" alignItems="center" gap={2}>
                <Button
                  variant="outlined"
                  startIcon={selectedDevices.size === filteredDevices.length ? <CheckBox /> : <CheckBoxOutlineBlank />}
                  onClick={handleSelectAll}
                  disabled={filteredDevices.length === 0}
                >
                  {selectedDevices.size === filteredDevices.length ? 'ยกเลิกทั้งหมด' : 'เลือกทั้งหมด'}
                </Button>
                
                <Typography variant="body2" color="textSecondary">
                  เลือกแล้ว {selectedDevices.size} จาก {filteredDevices.length} รายการ
                </Typography>
              </Box>

              <Button
                variant="contained"
                color="error"
                startIcon={<Delete />}
                onClick={handleDeleteClick}
                disabled={selectedDevices.size === 0 || deleting}
              >
                ลบอุปกรณ์ ({selectedDevices.size})
              </Button>
            </Box>
          </CardContent>
        </Card>

        {/* Device List */}
        {filteredDevices.length === 0 ? (
          <Alert severity="info">
            {searchTerm ? 'ไม่พบอุปกรณ์ที่ตรงกับคำค้นหา' : 'ไม่มีอุปกรณ์ในระบบ'}
          </Alert>
        ) : (
          <Grid container spacing={2}>
            {filteredDevices.map((device) => {
              const isSelected = selectedDevices.has(device.id);
              
              return (
                <Grid item xs={12} sm={6} md={4} key={device.id}>
                  <Card 
                    elevation={isSelected ? 4 : 2}
                    sx={{ 
                      cursor: 'pointer',
                      border: isSelected ? 2 : 0,
                      borderColor: 'error.main',
                      '&:hover': {
                        elevation: 4,
                        transform: 'translateY(-2px)',
                        transition: 'all 0.2s ease-in-out'
                      }
                    }}
                    onClick={() => handleSelectDevice(device.id)}
                  >
                    <CardContent>
                      <Box display="flex" alignItems="center" gap={2} mb={2}>
                        <Checkbox
                          checked={isSelected}
                          color="error"
                          onChange={() => handleSelectDevice(device.id)}
                          onClick={(e) => e.stopPropagation()}
                        />
                        
                        <Avatar
                          sx={{
                            bgcolor: getDeviceColor(device.type),
                            width: 40,
                            height: 40
                          }}
                        >
                          {getDeviceIcon(device.type)}
                        </Avatar>
                        
                        <Box flex={1}>
                          <Typography variant="subtitle1" fontWeight={600} noWrap>
                            {device.name}
                          </Typography>
                          <Typography variant="body2" color="textSecondary" noWrap>
                            {device.macAddress}
                          </Typography>
                        </Box>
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
                      </Box>
                      
                      <Typography variant="caption" color="textSecondary">
                        สร้างเมื่อ: {formatLastUpdate(device.createdAt)}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}

        {/* Confirmation Dialog */}
        <Dialog 
          open={confirmDialogOpen} 
          onClose={() => !deleting && setConfirmDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle sx={{ color: 'error.main' }}>
            <Box display="flex" alignItems="center" gap={1}>
              <Warning />
              ยืนยันการลบอุปกรณ์
            </Box>
          </DialogTitle>
          
          <DialogContent>
            <Alert severity="error" sx={{ mb: 3 }}>
              <Typography variant="body2">
                <strong>คำเตือน:</strong> การลบอุปกรณ์จะทำให้ข้อมูลทั้งหมดถูกลบอย่างถาวร 
                และ<strong>ไม่สามารถกู้คืนได้!</strong>
              </Typography>
            </Alert>

            <Typography variant="h6" gutterBottom>
              คุณต้องการลบอุปกรณ์ต่อไปนี้ ({devicesToDelete.length} รายการ):
            </Typography>
            
            <List sx={{ maxHeight: 300, overflow: 'auto' }}>
              {devicesToDelete.map((device, index) => (
                <React.Fragment key={device.id}>
                  <ListItem>
                    <ListItemIcon>
                      <Avatar
                        sx={{
                          bgcolor: getDeviceColor(device.type),
                          width: 32,
                          height: 32
                        }}
                      >
                        {getDeviceIcon(device.type)}
                      </Avatar>
                    </ListItemIcon>
                    <ListItemText
                      primary={device.name}
                      secondary={`${device.macAddress} • ${device.type === 'wheelchair' ? 'รถเข็น' : 'เตียงผู้ป่วย'}`}
                    />
                  </ListItem>
                  {index < devicesToDelete.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
            
            {deleting && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2" gutterBottom>
                  กำลังลบอุปกรณ์...
                </Typography>
                <LinearProgress />
              </Box>
            )}
          </DialogContent>
          
          <DialogActions sx={{ p: 3 }}>
            <Button 
              onClick={() => setConfirmDialogOpen(false)}
              disabled={deleting}
            >
              ยกเลิก
            </Button>
            <Button
              onClick={handleConfirmDelete}
              color="error"
              variant="contained"
              disabled={deleting}
              startIcon={deleting ? null : <Delete />}
            >
              {deleting ? 'กำลังลบ...' : `ลบอุปกรณ์ ${devicesToDelete.length} รายการ`}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Help Section */}
        <Card sx={{ mt: 3 }} variant="outlined">
          <CardContent>
            <Typography variant="h6" gutterBottom>
              วิธีการใช้งาน
            </Typography>
            <Typography variant="body2" paragraph>
              1. ใช้ช่องค้นหาเพื่อกรองรายการอุปกรณ์ (สามารถค้นหาด้วยชื่อ, MAC Address, หรือประเภท)
            </Typography>
            <Typography variant="body2" paragraph>
              2. คลิกที่อุปกรณ์หรือใช้ checkbox เพื่อเลือกอุปกรณ์ที่ต้องการลบ
            </Typography>
            <Typography variant="body2" paragraph>
              3. สามารถเลือกหลายรายการพร้อมกันได้ หรือใช้ปุ่ม "เลือกทั้งหมด"
            </Typography>
            <Typography variant="body2">
              4. กดปุ่ม "ลบอุปกรณ์" และยืนยันการลบ
            </Typography>
          </CardContent>
        </Card>
      </Box>
    </Layout>
  );
};

export default DeleteDevicePage;