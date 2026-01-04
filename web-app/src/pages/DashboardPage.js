import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Grid,
  Card,
  CardContent,
  CardActionArea,
  Typography,
  Box,
  Avatar,
  Chip,
  Alert
} from '@mui/material';
import {
  Dashboard,
  DeviceHub,
  Add,
  Delete,
  Devices,
  BatteryAlert,
  SignalWifi4Bar,
  Update
} from '@mui/icons-material';
import Layout from '../components/Layout';
import { useAuth } from '../contexts/AuthContext';
import { getAllDevices, subscribeToDeviceLocations } from '../services/api';

const DashboardPage = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [deviceStats, setDeviceStats] = useState({
    total: 0,
    online: 0,
    lowBattery: 0,
    lastUpdate: null
  });

  useEffect(() => {
    loadDeviceStats();
    
    // Subscribe to real-time location updates
    const unsubscribe = subscribeToDeviceLocations((snapshot) => {
      if (snapshot.exists()) {
        const locations = snapshot.val();
        const onlineCount = Object.keys(locations).length;
        setDeviceStats(prev => ({ ...prev, online: onlineCount }));
      }
    });

    return () => unsubscribe();
  }, []);

  const loadDeviceStats = async () => {
    try {
      const devices = await getAllDevices();
      const lowBatteryCount = devices.filter(device => device.batteryLevel < 20).length;
      const lastUpdateTimes = devices
        .filter(device => device.lastUpdate)
        .map(device => device.lastUpdate.toDate ? device.lastUpdate.toDate() : new Date(device.lastUpdate));
      
      const mostRecentUpdate = lastUpdateTimes.length > 0 
        ? new Date(Math.max(...lastUpdateTimes))
        : null;

      setDeviceStats({
        total: devices.length,
        online: devices.filter(device => {
          if (!device.lastUpdate) return false;
          const lastUpdate = device.lastUpdate.toDate ? device.lastUpdate.toDate() : new Date(device.lastUpdate);
          const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
          return lastUpdate > fiveMinutesAgo;
        }).length,
        lowBattery: lowBatteryCount,
        lastUpdate: mostRecentUpdate
      });
    } catch (error) {
      console.error('Error loading device stats:', error);
    }
  };

  const menuItems = [
    {
      title: 'ภาพรวมอุปกรณ์',
      description: 'แผนผังอาคาร แสดงตำแหน่งอุปกรณ์ทั้งหมด',
      icon: <Dashboard sx={{ fontSize: 40 }} />,
      color: '#007cba',
      path: '/device-overview',
      allowedRoles: ['user', 'admin']
    },
    {
      title: 'อุปกรณ์ทั้งหมด',
      description: 'รายการอุปกรณ์ ข้อมูลเฉพาะ และประวัติ',
      icon: <DeviceHub sx={{ fontSize: 40 }} />,
      color: '#00695c',
      path: '/all-devices',
      allowedRoles: ['user', 'admin']
    },
    {
      title: 'เพิ่มอุปกรณ์',
      description: 'แสกน QR Code เพื่อเพิ่มอุปกรณ์ใหม่',
      icon: <Add sx={{ fontSize: 40 }} />,
      color: '#4caf50',
      path: '/add-device',
      allowedRoles: ['user', 'admin']
    },
    {
      title: 'ลบอุปกรณ์',
      description: 'จัดการและลบอุปกรณ์ออกจากระบบ',
      icon: <Delete sx={{ fontSize: 40 }} />,
      color: '#f44336',
      path: '/delete-device',
      allowedRoles: ['admin']
    }
  ];

  const statsCards = [
    {
      title: 'อุปกรณ์ทั้งหมด',
      value: deviceStats.total,
      icon: <Devices />,
      color: '#007cba'
    },
    {
      title: 'ออนไลน์',
      value: deviceStats.online,
      icon: <SignalWifi4Bar />,
      color: '#4caf50'
    },
    {
      title: 'แบตเตอรี่ต่ำ',
      value: deviceStats.lowBattery,
      icon: <BatteryAlert />,
      color: '#ff9800'
    }
  ];

  const handleMenuClick = (path, allowedRoles) => {
    if (allowedRoles.includes('admin') && !allowedRoles.includes('user') && !isAdmin()) {
      return; // Don't navigate if user doesn't have permission
    }
    navigate(path);
  };

  return (
    <Layout title="แดชบอร์ด - ระบบติดตามอุปกรณ์">
      <Box sx={{ flexGrow: 1 }}>
        {/* Welcome Section */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" gutterBottom>
            ยินดีต้อนรับ
          </Typography>
          <Typography variant="body1" color="textSecondary">
            ระบบติดตามอุปกรณ์โรงพยาบาล - ติดตามและจัดการรถเข็นและเตียงผู้ป่วย
          </Typography>
        </Box>

        {/* Statistics Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {statsCards.map((stat, index) => (
            <Grid item xs={12} sm={4} key={index}>
              <Card elevation={2}>
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="h4" sx={{ color: stat.color, fontWeight: 600 }}>
                        {stat.value}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        {stat.title}
                      </Typography>
                    </Box>
                    <Avatar sx={{ bgcolor: stat.color, width: 56, height: 56 }}>
                      {stat.icon}
                    </Avatar>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Last Update Info */}
        {deviceStats.lastUpdate && (
          <Alert 
            severity="info" 
            icon={<Update />} 
            sx={{ mb: 4 }}
          >
            อัปเดตล่าสุด: {deviceStats.lastUpdate.toLocaleString('th-TH')}
          </Alert>
        )}

        {/* Main Menu Cards */}
        <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
          เมนูหลัก
        </Typography>
        
        <Grid container spacing={3}>
          {menuItems.map((item, index) => {
            const hasPermission = item.allowedRoles.includes('admin') 
              ? isAdmin() || item.allowedRoles.includes('user')
              : true;
            
            return (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Card 
                  elevation={3}
                  sx={{ 
                    height: '100%',
                    opacity: hasPermission ? 1 : 0.5,
                    cursor: hasPermission ? 'pointer' : 'not-allowed'
                  }}
                >
                  <CardActionArea
                    sx={{ 
                      height: '100%', 
                      p: 3,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      minHeight: 200
                    }}
                    onClick={() => hasPermission && handleMenuClick(item.path, item.allowedRoles)}
                    disabled={!hasPermission}
                  >
                    <Avatar
                      sx={{
                        bgcolor: item.color,
                        width: 80,
                        height: 80,
                        mb: 2
                      }}
                    >
                      {item.icon}
                    </Avatar>
                    
                    <Typography variant="h6" gutterBottom textAlign="center">
                      {item.title}
                    </Typography>
                    
                    <Typography 
                      variant="body2" 
                      color="textSecondary" 
                      textAlign="center"
                      sx={{ px: 1 }}
                    >
                      {item.description}
                    </Typography>

                    {item.allowedRoles.includes('admin') && !item.allowedRoles.includes('user') && (
                      <Chip
                        label="Admin เท่านั้น"
                        size="small"
                        color="error"
                        sx={{ mt: 2 }}
                      />
                    )}
                  </CardActionArea>
                </Card>
              </Grid>
            );
          })}
        </Grid>

        {/* Help Section */}
        <Box sx={{ mt: 6, p: 3, bgcolor: 'background.paper', borderRadius: 2 }}>
          <Typography variant="h6" gutterBottom>
            วิธีการใช้งาน
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" paragraph>
                • <strong>ภาพรวมอุปกรณ์:</strong> ดูตำแหน่งอุปกรณ์บนแผนผังอาคาร
              </Typography>
              <Typography variant="body2" paragraph>
                • <strong>อุปกรณ์ทั้งหมด:</strong> ค้นหาและดูรายละเอียดอุปกรณ์
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" paragraph>
                • <strong>เพิ่มอุปกรณ์:</strong> แสกน QR Code บนอุปกรณ์เพื่อเพิ่มเข้าระบบ
              </Typography>
              <Typography variant="body2" paragraph>
                • <strong>ลบอุปกรณ์:</strong> จัดการและลบอุปกรณ์ (Admin เท่านั้น)
              </Typography>
            </Grid>
          </Grid>
        </Box>
      </Box>
    </Layout>
  );
};

export default DashboardPage;