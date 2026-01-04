// QR Code utilities
export const generateDeviceQRData = (macAddress) => {
  // Generate QR data with device MAC address
  return JSON.stringify({
    type: 'hospital_device',
    macAddress: macAddress,
    timestamp: Date.now()
  });
};

export const parseDeviceQRData = (qrData) => {
  try {
    const data = JSON.parse(qrData);
    
    // Validate QR code format
    if (data.type === 'hospital_device' && data.macAddress) {
      return {
        isValid: true,
        macAddress: data.macAddress,
        timestamp: data.timestamp
      };
    }
    
    // Handle simple MAC address format (backwards compatibility)
    if (typeof qrData === 'string' && qrData.match(/^([0-9A-F]{2}[:-]){5}([0-9A-F]{2})$/i)) {
      return {
        isValid: true,
        macAddress: qrData.toUpperCase(),
        timestamp: Date.now()
      };
    }
    
    return {
      isValid: false,
      error: 'Invalid QR code format'
    };
  } catch (error) {
    // Try to parse as plain MAC address
    if (typeof qrData === 'string' && qrData.match(/^([0-9A-F]{2}[:-]){5}([0-9A-F]{2})$/i)) {
      return {
        isValid: true,
        macAddress: qrData.toUpperCase(),
        timestamp: Date.now()
      };
    }
    
    return {
      isValid: false,
      error: 'Invalid QR code data'
    };
  }
};

export const formatMACAddress = (macAddress) => {
  // Ensure MAC address is in the correct format (XX:XX:XX:XX:XX:XX)
  return macAddress
    .replace(/[-]/g, ':')
    .toUpperCase()
    .match(/.{1,2}/g)
    .join(':');
};

export const validateMACAddress = (macAddress) => {
  const macRegex = /^([0-9A-F]{2}[:-]){5}([0-9A-F]{2})$/i;
  return macRegex.test(macAddress);
};