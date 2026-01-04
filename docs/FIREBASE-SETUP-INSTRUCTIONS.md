# Firebase Setup Instructions สำหรับ Hospital Asset Tracking System

## 📋 Firebase Configuration ที่ต้องใช้

```javascript
const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  databaseURL: "https://your-project-default-rtdb.firebasedatabase.app",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
  measurementId: "YOUR_MEASUREMENT_ID"
};
```

## ✅ สิ่งที่ต้องทำใน Firebase Console

### 1. เปิดใช้งาน Authentication
1. ไปที่ **Authentication** ในเมนูซ้าย
2. คลิกแท็บ **"Sign-in method"**
3. เปิดใช้งาน **"Email/Password"**
4. คลิก **Save**

### 2. สร้าง Firestore Database
1. ไปที่ **Firestore Database** ในเมนูซ้าย
2. คลิก **"Create database"**
3. เลือก **"Start in test mode"** (จะตั้งค่า security rules ภายหลัง)
4. เลือก location: **asia-southeast1** (Singapore - ใกล้ไทยที่สุด)
5. คลิก **Done**

### 3. สร้าง Realtime Database  
1. ไปที่ **Realtime Database** ในเมนูซ้าย
2. คลิก **"Create Database"**
3. เลือก location: **asia-southeast1**
4. เลือก **"Start in test mode"**
5. คลิก **Enable**

### 4. ตั้งค่า Security Rules

#### Firestore Rules:
1. ไปที่ **Firestore Database** > **Rules**
2. แทนที่ rules เดิมด้วย:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read their own profile and admins can read all
    match /users/{userId} {
      allow read, write: if request.auth != null && 
        (request.auth.uid == userId || 
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
    }
    
    // Devices - users can read, admins can write
    match /devices/{deviceId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Beacons - users can read, admins can write
    match /beacons/{beaconId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Location history - users can read, system can write
    match /location_history/{deviceId}/{timestamp} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
```

3. คลิก **Publish**

#### Realtime Database Rules:
1. ไปที่ **Realtime Database** > **Rules** 
2. แทนที่ rules เดิมด้วย:

```json
{
  "rules": {
    "locations": {
      ".read": "auth != null",
      "$deviceId": {
        ".write": "auth != null"
      }
    }
  }
}
```

3. คลิก **Publish**

## 🚀 ทดสอบการเชื่อมต่อ

### ทดสอบ Web Application:
```bash
cd web-app
npm install
npm start
```

เปิดเบราว์เซอร์ไปที่ `http://localhost:3000`

### ทดสอบการสมัครสมาชิก:
1. ไปหน้า **Register**
2. กรอกข้อมูล:
   - **Email**: admin@hospital.com
   - **Password**: admin123
   - **ชื่อ-นามสกุล**: Administrator
   - **แผนก**: แผนก IT
   - **Role**: ผู้ดูแลระบบ
3. กด **สมัครสมาชิก**

### ตั้งค่า Admin แรก:
1. หลังจากสมัครสมาชิกสำเร็จ
2. ไปที่ **Firebase Console** > **Firestore Database**
3. หา collection **users**
4. เปิด document ของ user ที่สมัครใหม่
5. แก้ไข field **role** จาก **"user"** เป็น **"admin"**
6. **Save** การเปลี่ยนแปลง

## 📱 ทดสอบ Hardware Connection

### ESP32 Gateway Configuration:
Gateway จะใช้ URL และ API Key นี้:
- **Firebase URL**: `https://your-project-default-rtdb.firebasedatabase.app`
- **API Key**: `YOUR_FIREBASE_API_KEY`

### ทดสอบการส่งข้อมูล:
1. Flash โค้ด Gateway ลง ESP32
2. เชื่อมต่อ WiFi ผ่าน web interface
3. ดูใน Firebase Console > Realtime Database
4. ควรเห็นข้อมูล locations เข้ามา

## 🔧 Initialize Default Data

เมื่อ Web App รันครั้งแรก จะสร้างข้อมูล BLE Beacons เริ่มต้นให้อัตโนมัติ:

### Default Beacons ชั้น 1:
- Emergency Room A: `AA:BB:CC:DD:EE:01`
- Emergency Room B: `AA:BB:CC:DD:EE:02` 
- Reception: `AA:BB:CC:DD:EE:03`
- Waiting Area: `AA:BB:CC:DD:EE:04`

### Default Beacons ชั้น 2:
- ICU Room 1: `AA:BB:CC:DD:EE:05`
- ICU Room 2: `AA:BB:CC:DD:EE:06`
- General Ward A: `AA:BB:CC:DD:EE:07`
- General Ward B: `AA:BB:CC:DD:EE:08`

## 🎯 การทดสอบ End-to-End

1. **Web App**: สมัครสมาชิก และ login สำเร็จ
2. **Add Device**: แสกน QR Code เพิ่มอุปกรณ์ (ใช้ MAC Address จำลอง)
3. **Real-time Data**: ดูข้อมูลอัปเดตใน Dashboard
4. **Floor Maps**: ดูตำแหน่งอุปกรณ์บนแผนผัง
5. **Device Management**: แก้ไข/ลบอุปกรณ์ (Admin เท่านั้น)

## ⚠️ สิ่งที่ต้องระวัง

### Security:
- ตอนนี้ database เปิดใน **test mode** เพื่อให้ทดสอบง่าย
- ในการใช้งานจริง ควรตั้งค่า security rules ที่เข้มงวดกว่านี้

### Quotas:
- **Spark Plan (ฟรี)**: มี quota จำกัด
- ดู usage ใน Firebase Console เป็นประจำ

### HTTPS:
- QR Scanner ต้องใช้ HTTPS ในการใช้งานจริง
- Firebase Hosting รองรับ HTTPS อัตโนมัติ

## 🚀 พร้อมใช้งาน!

ระบบพร้อมใช้งานแล้ว! เริ่มจาก:
1. ทดสอบ Web App
2. Flash Hardware 
3. ตั้งค่า BLE Beacons
4. เพิ่มอุปกรณ์แรกในระบบ

Firebase configuration ทั้งหมดได้ถูกอัปเดตเรียบร้อยแล้ว ✅