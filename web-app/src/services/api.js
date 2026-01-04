// API Services for Firebase operations
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  getDocs, 
  getDoc,
  query, 
  where, 
  orderBy,
  limit,
  onSnapshot,
  Timestamp 
} from 'firebase/firestore';
import { ref, set, onValue, off } from 'firebase/database';
import { db, realtimeDb } from './firebase';

// ========== DEVICE OPERATIONS ==========

export const createDevice = async (deviceData) => {
  const device = {
    name: deviceData.name,
    type: deviceData.type,
    macAddress: deviceData.macAddress,
    batteryLevel: deviceData.batteryLevel || 100,
    status: deviceData.status || 'ready',
    floor: deviceData.floor || 1,
    lastUpdate: Timestamp.now(),
    location: {
      beaconId: null,
      zone: null,
      room: null,
      coordinates: { x: 0, y: 0 }
    },
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now()
  };
  
  const docRef = await addDoc(collection(db, 'devices'), device);
  return { id: docRef.id, ...device };
};

export const getAllDevices = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'devices'));
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error fetching devices:', error);
    throw error;
  }
};

export const getDeviceById = async (deviceId) => {
  try {
    const docRef = doc(db, 'devices', deviceId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  } catch (error) {
    console.error('Error fetching device:', error);
    throw error;
  }
};

export const updateDevice = async (deviceId, updateData) => {
  try {
    const deviceRef = doc(db, 'devices', deviceId);
    const updates = {
      ...updateData,
      updatedAt: Timestamp.now()
    };
    
    await updateDoc(deviceRef, updates);
    return updates;
  } catch (error) {
    console.error('Error updating device:', error);
    throw error;
  }
};

export const deleteDevice = async (deviceId) => {
  try {
    await deleteDoc(doc(db, 'devices', deviceId));
  } catch (error) {
    console.error('Error deleting device:', error);
    throw error;
  }
};

export const deleteMultipleDevices = async (deviceIds) => {
  try {
    const deletePromises = deviceIds.map(id => deleteDevice(id));
    await Promise.all(deletePromises);
  } catch (error) {
    console.error('Error deleting multiple devices:', error);
    throw error;
  }
};

export const checkDeviceExists = async (macAddress) => {
  try {
    const q = query(collection(db, 'devices'), where('macAddress', '==', macAddress));
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
  } catch (error) {
    console.error('Error checking device existence:', error);
    throw error;
  }
};

// ========== BEACON OPERATIONS ==========

export const getAllBeacons = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'beacons'));
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error fetching beacons:', error);
    throw error;
  }
};

export const getBeaconsByFloor = async (floor) => {
  try {
    const q = query(collection(db, 'beacons'), where('floor', '==', floor));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error fetching beacons by floor:', error);
    throw error;
  }
};

// ========== REAL-TIME LOCATION TRACKING ==========

export const subscribeToDeviceLocations = (callback) => {
  const locationsRef = ref(realtimeDb, 'locations');
  
  // Handle connection errors gracefully
  const handleValue = (snapshot) => {
    try {
      callback(snapshot);
    } catch (error) {
      console.warn('Error processing location data:', error);
    }
  };
  
  const handleError = (error) => {
    console.warn('Firebase connection error:', error);
    // Continue without real-time updates
  };
  
  onValue(locationsRef, handleValue, handleError);
  
  return () => off(locationsRef, 'value', handleValue);
};

export const subscribeToDevices = (callback) => {
  return onSnapshot(collection(db, 'devices'), (querySnapshot) => {
    const devices = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    callback(devices);
  });
};

// ========== LOCATION HISTORY ==========

export const getDeviceHistory = async (deviceId, limitCount = 50) => {
  try {
    const historyRef = collection(db, `location_history/${deviceId}/history`);
    const q = query(historyRef, orderBy('timestamp', 'desc'), limit(limitCount));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error fetching device history:', error);
    throw error;
  }
};

// ========== INITIALIZATION ==========

export const initializeDefaultBeacons = async () => {
  // Updated with your actual BLE beacon configuration
  const defaultBeacons = [
    // Floor 1 - 3 Beacons
    { 
      macAddress: '45:C6:6A:F1:72:00', 
      name: 'ห้อง F1R1', 
      floor: 1, 
      zone: 'Floor 1', 
      room: 'R1', 
      coordinates: { x: 80, y: 80 },
      uuid: '550e8400-e29b-41d4-a716-446655440000',
      major: 1,
      minor: 1
    },
    { 
      macAddress: '45:C6:6A:F1:71:61', 
      name: 'ห้อง F1R2', 
      floor: 1, 
      zone: 'Floor 1', 
      room: 'R2', 
      coordinates: { x: 180, y: 80 },
      uuid: '550e8400-e29b-41d4-a716-446655440000',
      major: 1,
      minor: 2
    },
    { 
      macAddress: '45:C6:6A:F1:63:54', 
      name: 'ห้อง F1R3', 
      floor: 1, 
      zone: 'Floor 1', 
      room: 'R3', 
      coordinates: { x: 280, y: 80 },
      uuid: '550e8400-e29b-41d4-a716-446655440000',
      major: 1,
      minor: 3
    },
    
    // Floor 2 - 2 Beacons
    { 
      macAddress: '45:C6:6A:F1:70:97', 
      name: 'ห้อง F2R1', 
      floor: 2, 
      zone: 'Floor 2', 
      room: 'R1', 
      coordinates: { x: 100, y: 100 },
      uuid: '550e8400-e29b-41d4-a716-446655440000',
      major: 2,
      minor: 4
    },
    { 
      macAddress: '45:C6:6A:F1:70:36', 
      name: 'ห้อง F2R2', 
      floor: 2, 
      zone: 'Floor 2', 
      room: 'R2', 
      coordinates: { x: 200, y: 100 },
      uuid: '550e8400-e29b-41d4-a716-446655440000',
      major: 2,
      minor: 5
    }
  ];
  
  try {
    for (const beacon of defaultBeacons) {
      // Check if beacon already exists
      const q = query(collection(db, 'beacons'), where('macAddress', '==', beacon.macAddress));
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        const beaconWithTimestamp = {
          ...beacon,
          createdAt: Timestamp.now()
        };
        await addDoc(collection(db, 'beacons'), beaconWithTimestamp);
        console.log(`Created beacon: ${beacon.name}`);
      }
    }
  } catch (error) {
    console.error('Error initializing default beacons:', error);
    throw error;
  }
};