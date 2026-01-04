# BLE Beacon Integration - อัปเดตสำหรับ Beacon จริงของคุณ

## ✅ ข้อมูล BLE Beacons ที่อัปเดตแล้ว

### 🏢 **Layout จริงของคุณ:**

#### **ชั้น 1 (3 ห้อง):**
```
┌─────────────────────────────────────────────────────┐
│  [F1R1]     [F1R2]     [F1R3]                     │
│  45:C6:6A   45:C6:6A   45:C6:6A                   │
│  :F1:72:00  :F1:71:61  :F1:63:54                  │
│  Major=1    Major=1    Major=1                     │
│  Minor=1    Minor=2    Minor=3                     │
└─────────────────────────────────────────────────────┘
```

#### **ชั้น 2 (2 ห้อง):**
```
┌─────────────────────────────────────────────────────┐
│    [F2R1]         [F2R2]                           │
│    45:C6:6A       45:C6:6A                         │
│    :F1:70:97      :F1:70:36                        │
│    Major=2        Major=2                          │
│    Minor=4        Minor=5                          │
└─────────────────────────────────────────────────────┘
```

## 📋 **สิ่งที่อัปเดตแล้ว:**

### 1. **Database Schema** (web-app/src/services/api.js)
```javascript
const defaultBeacons = [
  // Floor 1 - 3 Beacons
  { 
    macAddress: '45:C6:6A:F1:72:00', 
    name: 'ห้อง F1R1', 
    floor: 1, 
    zone: 'Floor 1', 
    room: 'R1',
    uuid: '550e8400-e29b-41d4-a716-446655440000',
    major: 1, minor: 1
  },
  { 
    macAddress: '45:C6:6A:F1:71:61', 
    name: 'ห้อง F1R2', 
    floor: 1, 
    zone: 'Floor 1', 
    room: 'R2',
    uuid: '550e8400-e29b-41d4-a716-446655440000',
    major: 1, minor: 2
  },
  { 
    macAddress: '45:C6:6A:F1:63:54', 
    name: 'ห้อง F1R3', 
    floor: 1, 
    zone: 'Floor 1', 
    room: 'R3',
    uuid: '550e8400-e29b-41d4-a716-446655440000',
    major: 1, minor: 3
  },
  
  // Floor 2 - 2 Beacons
  { 
    macAddress: '45:C6:6A:F1:70:97', 
    name: 'ห้อง F2R1', 
    floor: 2, 
    zone: 'Floor 2', 
    room: 'R1',
    uuid: '550e8400-e29b-41d4-a716-446655440000',
    major: 2, minor: 4
  },
  { 
    macAddress: '45:C6:6A:F1:70:36', 
    name: 'ห้อง F2R2', 
    floor: 2, 
    zone: 'Floor 2', 
    room: 'R2',
    uuid: '550e8400-e29b-41d4-a716-446655440000',
    major: 2, minor: 5
  }
];
```

### 2. **Floor Maps** (web-app/src/components/FloorMap.js)
- **ชั้น 1**: แสดง 3 ห้อง (F1R1, F1R2, F1R3) ตามตำแหน่งจริง
- **ชั้น 2**: แสดง 2 ห้อง (F2R1, F2R2) ขนาดใหญ่กว่า
- Beacon positions ตามพิกัดที่ตั้งค่าไว้
- Device markers ขนาดใหญ่กว่าเดิม (18px radius)

### 3. **ESP32 Node Code** (hardware/node/src/main.cpp)
#### อัปเดต BLE scanning ให้รองรับ:
- **iBeacon detection** ด้วย UUID ที่ถูกต้อง
- **MAC address filtering** สำหรับ beacon ของคุณ
- **Major/Minor parsing** จาก iBeacon data
- **Improved RSSI filtering** (-85 dBm threshold)

```cpp
// ตรวจจับ iBeacon ด้วย UUID: 550e8400-e29b-41d4-a716-446655440000
// และ MAC addresses: 45:C6:6A:F1:xx:xx
```

## 🎯 **การทำงานของระบบ:**

### **Flow การทำงาน:**
1. **BLE Beacons** broadcast iBeacon signals (300ms interval)
2. **ESP32 Node** แสกนหา beacons ด้วย UUID และ MAC ที่กำหนด
3. **เลือก beacon ใกล้ที่สุด** จาก RSSI value
4. **ส่งข้อมูลผ่าน LoRa** ไป Gateway
5. **Gateway** ส่งต่อไป Firebase
6. **Web App** แสดงตำแหน่งแบบ real-time บน floor maps

### **การแสดงผลใน Web App:**
- **ชั้น 1**: 3 ห้องสี่เหลี่ยม สีต่างกัน (น้ำเงิน, เขียว, ส้ม)
- **ชั้น 2**: 2 ห้องขนาดใหญ่ (ฟ้า, ม่วง)
- **Beacon markers**: จุดสีน้ำเงิน พร้อมไอคอน 📍
- **Device markers**: วงกลมสีตามประเภท พร้อมสัญลักษณ์ ♿ 🛏

## 🔧 **การทดสอบระบบ:**

### **1. ทดสอบ BLE Detection:**
```bash
cd hardware/node
pio run --target upload
pio device monitor
```

ดู Serial output ควรเห็น:
```
Found iBeacon: 45:c6:6a:f1:72:00, UUID: 550e8400-e29b-41d4-a716-446655440000, Major: 1, Minor: 1, RSSI: -45
Found known beacon: 45:c6:6a:f1:71:61, RSSI: -67
```

### **2. ทดสอบ Web App:**
```bash
cd web-app
npm start
```

- เข้า **Device Overview** เลือกชั้น 1 หรือ 2
- ควรเห็น beacon markers บนแผนผัง
- เมื่อมีข้อมูลจาก Node จะเห็น device markers

### **3. ทดสอบ End-to-End:**
1. เดิน Node ไปใกล้ beacon F1R1 (45:C6:6A:F1:72:00)
2. ดู Serial Monitor ว่ามีการตรวจจับ
3. ดู Web App ว่าตำแหน่ง device อัปเดต
4. ทดสอบกับ beacon อื่นๆ

## 📊 **Expected Performance:**

### **Detection Range:**
- **Optimal**: 1-5 เมตร (-30 to -60 dBm)
- **Good**: 5-10 เมตร (-60 to -75 dBm)
- **Minimum**: 10-15 เมตร (-75 to -85 dBm)

### **Update Frequency:**
- **BLE Scan**: ทุก 5 วินาที
- **LoRa Transmission**: ทุก 10 วินาที
- **Web App Update**: Real-time via Firebase

### **Battery Life Estimation:**
- **ESP32 Node**: 2-5 วัน (ขึ้นกับการใช้งาน)
- **BLE Beacons**: 1-2 ปี (TX Power = 0 dBm, 300ms interval)

## 🚨 **การแก้ปัญหา:**

### **ไม่เจอ Beacon:**
1. ตรวจสอบ beacon ยัง advertise อยู่ไหม (ใช้ nRF Connect)
2. ตรวจสอบ UUID และ MAC address ถูกต้องไหม
3. ลองเพิ่ม RSSI threshold (เปลี่ยนจาก -85 เป็น -90)

### **Web App ไม่แสดงตำแหน่ง:**
1. ตรวจสอบ Firebase Realtime Database มีข้อมูล locations ไหม
2. ตรวจสอบ beacon records ใน Firestore
3. ดู browser console หา error messages

### **ESP32 ไม่ส่งข้อมูล:**
1. ตรวจสอบ LoRa connection ระหว่าง Node และ Gateway
2. ตรวจสอบ Gateway เชื่อมต่อ WiFi และ Firebase
3. ดู Serial Monitor ทั้ง Node และ Gateway

## ✅ **ระบบพร้อมใช้งาน!**

ทุกการตั้งค่าได้รับการอัปเดตให้ตรงกับ BLE beacons จริงของคุณแล้ว:

- ✅ **5 Beacons** (3 ชั้น 1, 2 ชั้น 2)
- ✅ **Correct MAC addresses** 
- ✅ **iBeacon UUID/Major/Minor** detection
- ✅ **Floor maps** ตาม layout จริง
- ✅ **Firebase schema** updated
- ✅ **ESP32 code** optimized สำหรับ beacons ของคุณ

เริ่มทดสอบได้เลยครับ! 🎉