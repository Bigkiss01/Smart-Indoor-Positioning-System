import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stepper,
  Step,
  StepLabel,
  Paper,
  Divider,
  Chip
} from '@mui/material';
import {
  ArrowBack,
  QrCodeScanner,
  Add,
  CheckCircle,
  Warning,
  DeviceHub
} from '@mui/icons-material';
import Layout from '../components/Layout';
import QRScanner from '../components/QRScanner';
import { 
  createDevice, 
  checkDeviceExists 
} from '../services/api';
import { 
  parseDeviceQRData, 
  validateMACAddress, 
  formatMACAddress 
} from '../utils/qrUtils';

const AddDevicePage = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [scannedData, setScannedData] = useState(null);
  const [deviceForm, setDeviceForm] = useState({
    name: '',
    type: 'wheelchair',
    macAddress: '',
    status: 'ready'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [scanning, setScanning] = useState(false);
  const [deviceExists, setDeviceExists] = useState(false);

  const steps = ['แสกน QR Code', 'กรอกข้อมูลอุปกรณ์', 'เสร็จสิ้น'];

  const handleQRScan = async (data) => {
    try {
      setError('');
      setScanning(false);
      
      // Parse QR data
      const qrResult = parseDeviceQRData(data);
      
      if (!qrResult.isValid) {
        setError(qrResult.error || 'QR Code ไม่ถูกต้อง');
        return;
      }

      const macAddress = formatMACAddress(qrResult.macAddress);
      
      // Validate MAC address format
      if (!validateMACAddress(macAddress)) {
        setError('รูปแบบ MAC Address ไม่ถูกต้อง');
        return;
      }

      // Check if device already exists
      const exists = await checkDeviceExists(macAddress);
      if (exists) {
        setDeviceExists(true);
        setError('อุปกรณ์นี้มีอยู่ในระบบแล้ว กรุณาแสกน QR Code ของอุปกรณ์อื่น');
        return;
      }

      // Set scanned data
      setScannedData({
        macAddress: macAddress,
        timestamp: qrResult.timestamp
      });

      setDeviceForm(prev => ({
        ...prev,
        macAddress: macAddress,
        name: `อุปกรณ์ ${macAddress.substring(12)}` // Default name from last 4 digits
      }));

      setActiveStep(1);
      
    } catch (error) {
      console.error('QR scan error:', error);
      setError('เกิดข้อผิดพลาดในการแสกน QR Code');
    }
  };

  const handleScanError = (error) => {
    console.error('Scanner error:', error);
    setError('ไม่สามารถเข้าถึงกล้องได้ กรุณาตรวจสอบการอนุญาตการใช้งานกล้อง');
  };

  const startScanning = () => {
    setError('');
    setSuccess('');
    setDeviceExists(false);
    setScanning(true);
  };

  const handleFormChange = (field, value) => {
    setDeviceForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = () => {
    if (!deviceForm.name.trim()) {
      setError('กรุณากรอกชื่ออุปกรณ์');
      return false;
    }
    
    if (!deviceForm.macAddress) {
      setError('ไม่พบ MAC Address จากการแสกน');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Create device
      const newDevice = await createDevice({
        ...deviceForm,
        batteryLevel: 100, // Default battery level for new devices
        floor: 1 // Default floor
      });

      setSuccess(`เพิ่มอุปกรณ์ "${deviceForm.name}" เรียบร้อยแล้ว`);
      setActiveStep(2);
      
      console.log('Device created:', newDevice);
      
    } catch (error) {
      console.error('Create device error:', error);
      
      if (error.code === 'permission-denied') {
        setError('คุณไม่มีสิทธิ์ในการเพิ่มอุปกรณ์');
      } else {
        setError('ไม่สามารถเพิ่มอุปกรณ์ได้ กรุณาลองใหม่อีกครั้ง');
      }
    } finally {
      setLoading(false);
    }
  };

  const resetProcess = () => {
    setActiveStep(0);
    setScannedData(null);
    setDeviceForm({
      name: '',
      type: 'wheelchair',
      macAddress: '',
      status: 'ready'
    });
    setError('');
    setSuccess('');
    setDeviceExists(false);
    setScanning(false);
  };

  return (
    <Layout title="เพิ่มอุปกรณ์">
      <Box sx={{ width: '100%', maxWidth: 800, mx: 'auto' }}>
        {/* Header */}
        <Box display="flex" alignItems="center" gap={2} mb={3}>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => navigate('/dashboard')}
          >
            กลับ
          </Button>
          <Typography variant="h4">
            เพิ่มอุปกรณ์ใหม่
          </Typography>
        </Box>

        {/* Stepper */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Stepper activeStep={activeStep} alternativeLabel>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Paper>

        {error && (
          <Alert 
            severity="error" 
            sx={{ mb: 3 }}
            action={
              deviceExists && (
                <Button color="inherit" size="small" onClick={resetProcess}>
                  แสกนใหม่
                </Button>
              )
            }
          >
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 3 }}>
            {success}
          </Alert>
        )}

        {/* Step Content */}
        {activeStep === 0 && (
          <Card elevation={3}>
            <CardContent sx={{ p: 4, textAlign: 'center' }}>
              <QrCodeScanner sx={{ fontSize: 80, color: 'primary.main', mb: 2 }} />
              <Typography variant="h5" gutterBottom>
                แสกน QR Code อุปกรณ์
              </Typography>
              <Typography variant="body1" color="textSecondary" paragraph>
                แสกน QR Code ที่ติดอยู่บนอุปกรณ์ (Node ESP32) เพื่อดึง MAC Address
              </Typography>

              {!scanning ? (
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<QrCodeScanner />}
                  onClick={startScanning}
                  sx={{ mt: 2 }}
                >
                  เริ่มแสกน QR Code
                </Button>
              ) : (
                <Box>
                  <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
                    กำลังแสกน...
                  </Typography>
                  <QRScanner
                    onScan={handleQRScan}
                    onError={handleScanError}
                    isScanning={scanning}
                  />
                  <Button
                    variant="outlined"
                    onClick={() => setScanning(false)}
                    sx={{ mt: 2 }}
                  >
                    หยุดแสกน
                  </Button>
                </Box>
              )}

              <Divider sx={{ my: 3 }} />
              
              <Typography variant="body2" color="textSecondary">
                <strong>หมายเหตุ:</strong> QR Code ควรมี MAC Address ของอุปกรณ์
                <br />
                รูปแบบ: XX:XX:XX:XX:XX:XX
              </Typography>
            </CardContent>
          </Card>
        )}

        {activeStep === 1 && (
          <Card elevation={3}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h5" gutterBottom display="flex" alignItems="center" gap={1}>
                <DeviceHub />
                กรอกข้อมูลอุปกรณ์
              </Typography>

              {scannedData && (
                <Alert severity="info" sx={{ mb: 3 }}>
                  <Typography variant="body2">
                    <strong>MAC Address ที่แสกนได้:</strong> {scannedData.macAddress}
                  </Typography>
                  <Typography variant="caption" display="block">
                    แสกนเมื่อ: {new Date(scannedData.timestamp).toLocaleString('th-TH')}
                  </Typography>
                </Alert>
              )}

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 3 }}>
                <TextField
                  label="ชื่ออุปกรณ์"
                  fullWidth
                  required
                  value={deviceForm.name}
                  onChange={(e) => handleFormChange('name', e.target.value)}
                  placeholder="เช่น รถเข็นห้องฉุกเฉิน A1"
                  helperText="ชื่อที่จะแสดงในระบบ"
                />

                <FormControl fullWidth required>
                  <InputLabel>ประเภทอุปกรณ์</InputLabel>
                  <Select
                    value={deviceForm.type}
                    label="ประเภทอุปกรณ์"
                    onChange={(e) => handleFormChange('type', e.target.value)}
                  >
                    <MenuItem value="wheelchair">รถเข็นผู้ป่วย</MenuItem>
                    <MenuItem value="bed">เตียงผู้ป่วย</MenuItem>
                  </Select>
                </FormControl>

                <FormControl fullWidth>
                  <InputLabel>สถานะเริ่มต้น</InputLabel>
                  <Select
                    value={deviceForm.status}
                    label="สถานะเริ่มต้น"
                    onChange={(e) => handleFormChange('status', e.target.value)}
                  >
                    <MenuItem value="ready">พร้อมใช้งาน</MenuItem>
                    <MenuItem value="maintenance">ซ่อมบำรุง</MenuItem>
                    <MenuItem value="out_of_order">ชำรุด</MenuItem>
                  </Select>
                </FormControl>

                <TextField
                  label="MAC Address"
                  fullWidth
                  disabled
                  value={deviceForm.macAddress}
                  helperText="ข้อมูลจากการแสกน QR Code"
                />

                <Box display="flex" gap={2} justifyContent="flex-end" mt={2}>
                  <Button
                    variant="outlined"
                    onClick={resetProcess}
                    disabled={loading}
                  >
                    เริ่มใหม่
                  </Button>
                  <Button
                    variant="contained"
                    onClick={handleSubmit}
                    disabled={loading}
                    startIcon={loading ? null : <Add />}
                  >
                    {loading ? 'กำลังเพิ่มอุปกรณ์...' : 'เพิ่มอุปกรณ์'}
                  </Button>
                </Box>
              </Box>
            </CardContent>
          </Card>
        )}

        {activeStep === 2 && (
          <Card elevation={3}>
            <CardContent sx={{ p: 4, textAlign: 'center' }}>
              <CheckCircle sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
              <Typography variant="h5" gutterBottom>
                เพิ่มอุปกรณ์สำเร็จ!
              </Typography>
              
              <Alert severity="success" sx={{ mb: 3 }}>
                อุปกรณ์ "{deviceForm.name}" ได้ถูกเพิ่มเข้าระบบเรียบร้อยแล้ว
              </Alert>

              <Box sx={{ 
                bgcolor: 'background.paper', 
                border: 1, 
                borderColor: 'divider', 
                borderRadius: 1, 
                p: 2, 
                mb: 3 
              }}>
                <Typography variant="h6" gutterBottom>
                  รายละเอียดอุปกรณ์
                </Typography>
                <Box display="flex" flexDirection="column" gap={1} alignItems="flex-start">
                  <Typography variant="body2">
                    <strong>ชื่อ:</strong> {deviceForm.name}
                  </Typography>
                  <Typography variant="body2">
                    <strong>ประเภท:</strong> {deviceForm.type === 'wheelchair' ? 'รถเข็นผู้ป่วย' : 'เตียงผู้ป่วย'}
                  </Typography>
                  <Typography variant="body2">
                    <strong>MAC Address:</strong> {deviceForm.macAddress}
                  </Typography>
                  <Typography variant="body2">
                    <strong>สถานะ:</strong> 
                    <Chip 
                      label="พร้อมใช้งาน" 
                      color="success" 
                      size="small" 
                      sx={{ ml: 1 }}
                    />
                  </Typography>
                </Box>
              </Box>

              <Box display="flex" gap={2} justifyContent="center">
                <Button
                  variant="outlined"
                  onClick={resetProcess}
                >
                  เพิ่มอุปกรณ์อื่น
                </Button>
                <Button
                  variant="contained"
                  onClick={() => navigate('/all-devices')}
                >
                  ดูรายการอุปกรณ์
                </Button>
              </Box>
            </CardContent>
          </Card>
        )}

        {/* Help Section */}
        {activeStep === 0 && (
          <Card sx={{ mt: 3 }} variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                วิธีการใช้งาน
              </Typography>
              <Typography variant="body2" paragraph>
                1. หา QR Code ที่ติดอยู่บนอุปกรณ์ Node ESP32
              </Typography>
              <Typography variant="body2" paragraph>
                2. กดปุ่ม "เริ่มแสกน QR Code" และอนุญาตการเข้าถึงกล้อง
              </Typography>
              <Typography variant="body2" paragraph>
                3. วางตำแหน่ง QR Code ให้อยู่ในกรอบแสกน
              </Typography>
              <Typography variant="body2">
                4. ระบบจะแสกนและดึง MAC Address โดยอัตโนมัติ
              </Typography>
              
              <Alert severity="warning" sx={{ mt: 2 }}>
                <Typography variant="body2">
                  <strong>ข้อควรระวัง:</strong> แต่ละอุปกรณ์สามารถเพิ่มได้เพียงครั้งเดียว หากแสกนซ้ำจะไม่สามารถเพิ่มได้
                </Typography>
              </Alert>
            </CardContent>
          </Card>
        )}
      </Box>
    </Layout>
  );
};

export default AddDevicePage;