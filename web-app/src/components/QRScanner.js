import React, { useState, useRef, useEffect } from 'react';
import { Box, Typography, Button, Alert } from '@mui/material';
import { CameraAlt, FlashOn, FlashOff, Refresh } from '@mui/icons-material';
import jsQR from 'jsqr';

const QRScanner = ({ onScan, onError, isScanning = true }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [hasCamera, setHasCamera] = useState(true);
  const [isFlashOn, setIsFlashOn] = useState(false);
  const [error, setError] = useState('');
  const scanIntervalRef = useRef(null);
  const abortControllerRef = useRef(null);

  useEffect(() => {
    if (isScanning) {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isScanning]);

  const startCamera = async () => {
    try {
      setError('');
      
      // Cancel any previous request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      abortControllerRef.current = new AbortController();
      
      // Check if camera is available
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(device => device.kind === 'videoinput');
      
      if (videoDevices.length === 0) {
        setHasCamera(false);
        setError('ไม่พบกล้องในอุปกรณ์นี้');
        return;
      }

      // Try to get back camera first (for mobile)
      let constraints = {
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 640 },
          height: { ideal: 480 }
        }
      };

      let videoStream;
      try {
        videoStream = await navigator.mediaDevices.getUserMedia(constraints);
      } catch (err) {
        // Fallback to any available camera
        constraints = {
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 }
          }
        };
        videoStream = await navigator.mediaDevices.getUserMedia(constraints);
      }

      setStream(videoStream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = videoStream;
        
        // Handle video events
        videoRef.current.onloadedmetadata = () => {
          startScanning();
        };
        
        videoRef.current.onerror = (e) => {
          console.error('Video error:', e);
          setError('เกิดข้อผิดพลาดในการเปิดกล้อง');
        };
        
        // Play video with error handling
        try {
          await videoRef.current.play();
        } catch (playError) {
          console.error('Video play error:', playError);
          if (playError.name === 'AbortError') {
            setError('การเปิดกล้องถูกยกเลิก กรุณาลองใหม่อีกครั้ง');
          } else if (playError.name === 'NotSupportedError') {
            setError('เบราว์เซอร์ไม่รองรับการเปิดกล้อง');
          } else {
            setError('ไม่สามารถเปิดกล้องได้ กรุณาลองใหม่อีกครั้ง');
          }
        }
      }

    } catch (err) {
      console.error('Camera access error:', err);
      
      // Don't show error if request was aborted
      if (err.name === 'AbortError' || abortControllerRef.current?.signal.aborted) {
        return;
      }
      
      setHasCamera(false);
      
      if (err.name === 'NotAllowedError') {
        setError('กรุณาอนุญาตการเข้าถึงกล้องเพื่อแสกน QR Code');
      } else if (err.name === 'NotFoundError') {
        setError('ไม่พบกล้องในอุปกรณ์นี้');
      } else if (err.name === 'NotReadableError') {
        setError('กล้องถูกใช้งานโดยแอปอื่น กรุณาปิดแอปอื่นแล้วลองใหม่');
      } else {
        setError('ไม่สามารถเข้าถึงกล้องได้ กรุณาลองใหม่อีกครั้ง');
      }
      
      if (onError) {
        onError(err);
      }
    }
  };

  const stopCamera = () => {
    // Cancel any ongoing camera request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
      scanIntervalRef.current = null;
    }

    if (stream) {
      stream.getTracks().forEach(track => {
        track.stop();
      });
      setStream(null);
    }

    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
      videoRef.current.onloadedmetadata = null;
      videoRef.current.onerror = null;
    }
  };

  const startScanning = () => {
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
    }

    scanIntervalRef.current = setInterval(() => {
      scanForQR();
    }, 500); // Scan every 500ms
  };

  const scanForQR = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    if (!video || !canvas || video.readyState !== video.HAVE_ENOUGH_DATA) {
      return;
    }

    const context = canvas.getContext('2d');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(imageData.data, imageData.width, imageData.height);
    
    if (code && code.data) {
      // QR code found
      if (onScan) {
        onScan(code.data);
      }
    }
  };

  const toggleFlash = async () => {
    if (stream) {
      const track = stream.getVideoTracks()[0];
      const capabilities = track.getCapabilities();
      
      if (capabilities.torch) {
        try {
          await track.applyConstraints({
            advanced: [{ torch: !isFlashOn }]
          });
          setIsFlashOn(!isFlashOn);
        } catch (err) {
          console.error('Flash control error:', err);
        }
      }
    }
  };

  const hasFlashSupport = () => {
    if (!stream) return false;
    const track = stream.getVideoTracks()[0];
    const capabilities = track.getCapabilities();
    return capabilities && capabilities.torch;
  };

  if (!hasCamera && error) {
    return (
      <Box 
        sx={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          gap: 2, 
          p: 3,
          textAlign: 'center'
        }}
      >
        <Alert severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={() => {
            setError('');
            setHasCamera(true);
            startCamera();
          }}
        >
          ลองใหม่อีกครั้ง
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%', maxWidth: 500, mx: 'auto' }}>
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          aspectRatio: '4/3',
          borderRadius: 2,
          overflow: 'hidden',
          bgcolor: '#000'
        }}
      >
        {/* Video Element */}
        <video
          ref={videoRef}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover'
          }}
          playsInline
          muted
        />
        
        {/* Hidden Canvas for QR Processing */}
        <canvas
          ref={canvasRef}
          style={{ display: 'none' }}
        />
        
        {/* Scanning Overlay */}
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none'
          }}
        >
          {/* Scanning Frame */}
          <Box
            sx={{
              width: 250,
              height: 250,
              border: '3px solid #007cba',
              borderRadius: 2,
              position: 'relative',
              background: 'linear-gradient(45deg, transparent 40%, rgba(0, 124, 186, 0.1) 50%, transparent 60%)',
              animation: 'pulse 2s infinite'
            }}
          >
            {/* Corner Indicators */}
            <Box
              sx={{
                position: 'absolute',
                top: -3,
                left: -3,
                width: 30,
                height: 30,
                borderTop: '6px solid #007cba',
                borderLeft: '6px solid #007cba',
                borderTopLeftRadius: 8
              }}
            />
            <Box
              sx={{
                position: 'absolute',
                top: -3,
                right: -3,
                width: 30,
                height: 30,
                borderTop: '6px solid #007cba',
                borderRight: '6px solid #007cba',
                borderTopRightRadius: 8
              }}
            />
            <Box
              sx={{
                position: 'absolute',
                bottom: -3,
                left: -3,
                width: 30,
                height: 30,
                borderBottom: '6px solid #007cba',
                borderLeft: '6px solid #007cba',
                borderBottomLeftRadius: 8
              }}
            />
            <Box
              sx={{
                position: 'absolute',
                bottom: -3,
                right: -3,
                width: 30,
                height: 30,
                borderBottom: '6px solid #007cba',
                borderRight: '6px solid #007cba',
                borderBottomRightRadius: 8
              }}
            />
          </Box>
        </Box>
        
        {/* Flash Button */}
        {hasFlashSupport() && (
          <Button
            sx={{
              position: 'absolute',
              top: 16,
              right: 16,
              minWidth: 40,
              width: 40,
              height: 40,
              borderRadius: '50%',
              bgcolor: 'rgba(0, 0, 0, 0.7)',
              color: 'white',
              '&:hover': {
                bgcolor: 'rgba(0, 0, 0, 0.8)'
              }
            }}
            onClick={toggleFlash}
          >
            {isFlashOn ? <FlashOff /> : <FlashOn />}
          </Button>
        )}
      </Box>

      {/* Instructions */}
      <Box sx={{ textAlign: 'center', mt: 2 }}>
        <Typography variant="body2" color="textSecondary">
          วางตำแหน่ง QR Code ให้อยู่ในกรอบสี่เหลี่ยม
        </Typography>
        <Typography variant="caption" color="textSecondary" display="block" sx={{ mt: 1 }}>
          QR Code จะถูกแสกนอัตโนมัติเมื่อระบบตรวจพบ
        </Typography>
      </Box>

      {/* CSS Animation */}
      <style>
        {`
          @keyframes pulse {
            0% { box-shadow: 0 0 0 0 rgba(0, 124, 186, 0.4); }
            70% { box-shadow: 0 0 0 10px rgba(0, 124, 186, 0); }
            100% { box-shadow: 0 0 0 0 rgba(0, 124, 186, 0); }
          }
        `}
      </style>
    </Box>
  );
};

export default QRScanner;