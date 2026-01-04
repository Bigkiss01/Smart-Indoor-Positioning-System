# คู่มือการติดตั้ง Hospital Asset Tracking System

## ภาพรวมการติดตั้ง

การติดตั้งระบบประกอบด้วย 4 ส่วนหลัก:
1. **Firebase Database Setup**
2. **Hardware Programming (ESP32)**
3. **BLE Beacons Configuration** 
4. **Web Application Deployment**

---

## 1. Firebase Database Setup

### 1.1 สร้าง Firebase Project
1. ไปที่ https://console.firebase.google.com
2. คลิก "Create a project" หรือ "Add project"
3. ใส่ชื่อโปรเจค เช่น "hospital-asset-tracker"
4. เลือกการตั้งค่าตามต้องการ
5. รอให้ Firebase สร้างโปรเจค

### 1.2 เปิดใช้งาน Services
#### Firestore Database:
1. ไปที่ "Firestore Database" ในเมนูซ้าย
2. คลิก "Create database"
3. เลือก "Start in test mode" (จะตั้งค่า Security Rules ภายหลัง)
4. เลือก location ให้ใกล้ที่สุด (asia-southeast1 สำหรับประเทศไทย)

#### Realtime Database:
1. ไปที่ "Realtime Database" ในเมนูซ้าย
2. คลิก "Create Database"  
3. เลือก location เดียวกับ Firestore
4. เลือก "Start in test mode"

#### Authentication:
1. ไปที่ "Authentication" ในเมนูซ้าย
2. คลิกแท็บ "Sign-in method"
3. เปิดใช้งาน "Email/Password"
4. Save การตั้งค่า

### 1.3 ตั้งค่า Security Rules
#### Firestore Rules:
1. ไปที่ Firestore Database > Rules
2. แทนที่ rules ด้วยเนื้อหาจากไฟล์ `firebase-rules.txt` (ส่วน Firestore)
3. Publish rules

#### Realtime Database Rules:
1. ไปที่ Realtime Database > Rules  
2. แทนที่ rules ด้วยเนื้อหาจากไฟล์ `firebase-rules.txt` (ส่วน Realtime Database)
3. Publish rules

### 1.4 รับ Firebase Configuration
1. ไปที่ Project Settings (เฟืองซี่)
2. เลื่อนลงไปส่วน "Your apps"
3. คลิก "Add app" และเลือก Web (</> icon)
4. ตั้งชื่อ app เช่น "hospital-web-app"
5. คัดลอก Firebase config object

---

## 2. Hardware Programming

### 2.1 ติดตั้ง PlatformIO
```bash
# ติดตั้งผ่าน VSCode Extension
# หรือติดตั้งผ่าน command line:
pip install platformio
```

### 2.2 Programming ESP32 Nodes
```bash
cd hardware/node

# แก้ไขไฟล์ src/main.cpp หากจำเป็น:
# - เปลี่ยน BAND frequency ตาม region ของคุณ
# - ปรับ deviceName และ deviceType ตามต้องการ

# อัปโหลดโค้ด
pio run --target upload

# Monitor serial output
pio device monitor
```

### 2.3 Programming ESP32 Gateway  
```bash
cd hardware/gateway

# แก้ไขไฟล์ src/main.cpp:
# - ใส่ WiFi credentials
# - ใส่ Firebase URL และ Auth token
# - เปลี่ยน BAND frequency ให้ตรงกับ Nodes

# อัปโหลดโค้ด
pio run --target upload

# Monitor การทำงาน
pio device monitor
```

### 2.4 การตั้งค่า Gateway ผ่าน Web Interface
หาก Gateway ไม่เชื่อมต่อ WiFi:
1. Gateway จะสร้าง Access Point ชื่อ "HospitalGateway-Config" 
2. เชื่อมต่อด้วยรหัส "12345678"
3. เปิดเบราว์เซอร์ไปที่ IP ที่แสดงใน Serial Monitor
4. กรอก WiFi credentials และ Firebase config
5. บันทึกและ Gateway จะรีสตาร์ท

---

## 3. BLE Beacons Configuration

### 3.1 เตรียม BLE Beacons
1. ใช้แอป "nRF Connect" บนมือถือ
2. หรือใช้แอป "BeaconScope" 
3. หรือใช้แอปของ Holyiot (หากมี)

### 3.2 ตั้งค่าแต่ละ Beacon
ตั้งค่าตาม layout ใน `BLE-Beacons-Configuration-Guide.md`:

**Floor 1 Example:**
```
Beacon 1 (Emergency Room A):
- UUID: 550e8400-e29b-41d4-a716-446655440000
- Major: 0001 (Floor 1)
- Minor: 0001 (Room identifier)
- TX Power: 0 dBm
- Advertisement Interval: 300ms
```

### 3.3 ติดตั้ง Beacons จริง
1. ติดตั้งบนผนังห้องต่างๆ ตามแผนผัง
2. ความสูง 2-3 เมตร
3. หลีกเลี่ยงสิ่งกีดขวางโลหะ
4. ทดสอบ signal strength ด้วยแอป nRF Connect

---

## 4. Web Application Deployment

### 4.1 ติดตั้ง Dependencies
```bash
cd web-app
npm install
```

### 4.2 ตั้งค่า Firebase Configuration
แก้ไขไฟล์ `src/services/firebase.js`:
```javascript
const firebaseConfig = {
  apiKey: "AIza...", // จาก Firebase Console
  authDomain: "hospital-tracker.firebaseapp.com",
  databaseURL: "https://hospital-tracker-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "hospital-tracker", 
  storageBucket: "hospital-tracker.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

### 4.3 ทดสอบการทำงาน
```bash
npm start
# เปิดเบราว์เซอร์ไปที่ http://localhost:3000
```

### 4.4 Build สำหรับ Production
```bash
npm run build
# ไฟล์ที่ build เสร็จจะอยู่ในโฟลเดอร์ build/
```

### 4.5 Deploy ไป Firebase Hosting
```bash
# ติดตั้ง Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# เริ่มต้น Hosting
firebase init hosting
# เลือก project ที่สร้างไว้
# เลือก build/ เป็น public directory  
# เลือก Yes สำหรับ single-page app

# Deploy
firebase deploy --only hosting
```

### 4.6 Custom Domain (Optional)
1. ไปที่ Firebase Console > Hosting
2. คลิก "Add custom domain"
3. ใส่ domain name ที่ต้องการ
4. ตั้งค่า DNS records ตามคำแนะนำ

---

## 5. การทดสอบระบบ

### 5.1 ทดสอบ Hardware
1. **Gateway**: ตรวจสอบ WiFi connection และ Firebase connection
2. **Nodes**: ตรวจสอบการแสกน BLE และการส่ง LoRa
3. **BLE Beacons**: ใช้แอป nRF Connect ตรวจสอบ advertisement

### 5.2 ทดสอบ Web App
1. **Authentication**: ทดสอบสมัครสมาชิกและเข้าสู่ระบบ
2. **QR Scanner**: ทดสอบการเพิ่มอุปกรณ์
3. **Real-time Updates**: ตรวจสอบข้อมูลอัปเดตแบบ real-time
4. **Mobile Responsive**: ทดสอบบนมือถือและแท็บเลต

### 5.3 ทดสอบ End-to-End
1. เดิน Node ไปใกล้ BLE Beacon ต่างๆ
2. ตรวจสอบว่า Web App อัปเดตตำแหน่งถูกต้อง
3. ตรวจสอบประวัติการเคลื่อนย้าย
4. ทดสอบ Battery monitoring

---

## 6. การแก้ปัญหาเบื้องต้น

### 6.1 Hardware Issues
**Gateway ไม่เชื่อมต่อ WiFi:**
- ตรวจสอบ SSID และ password
- ใช้ web interface สำหรับตั้งค่า
- ตรวจสอบ signal strength

**Node ไม่ส่งข้อมูล:**  
- ตรวจสอบแบตเตอรี่
- ตรวจสอบการตั้งค่า LoRa frequency
- ตรวจสอบระยะห่างจาก Gateway

### 6.2 Firebase Issues
**Permission Denied:**
- ตรวจสอบ Security Rules
- ตรวจสอบ Authentication
- ตรวจสอบ User roles

**Data ไม่อัปเดต:**
- ตรวจสอบ Firebase Quotas
- ตรวจสอบ Internet connection
- ตรวจสอบ browser console สำหรับ errors

### 6.3 Web App Issues
**QR Scanner ไม่ทำงาน:**
- ตรวจสอบ HTTPS (required for camera)
- อนุญาตการเข้าถึงกล้อง
- ทดสอบบนเบราว์เซอร์อื่น

**Mobile Performance:**
- ตรวจสอบ network speed
- Clear browser cache
- ทดสอบในโหมด incognito

---

## 7. การบำรุงรักษา

### 7.1 รายสัปดาห์
- ตรวจสอบระดับแบตเตอรี่ทุกอุปกรณ์
- ตรวจสอบ Firebase usage และ costs
- Monitor system performance

### 7.2 รายเดือน  
- ทำความสะอาดข้อมูลเก่าที่ไม่จำเป็น
- ตรวจสอบและอัปเดต Security Rules
- Backup ข้อมูลสำคัญ

### 7.3 รายปี
- เปลี่ยนแบตเตอรี่ BLE Beacons
- อัปเดต firmware ESP32
- Review และปรับปรุงระบบ

---

## 8. การสนับสนุน

หากพบปัญหาในการติดตั้ง:
1. ตรวจสอบ error messages ใน console/logs
2. ดูคู่มือแก้ปัญหาในส่วนต่างๆ
3. ตรวจสอบ Firebase Console สำหรับ usage และ errors
4. Monitor ผ่าน Serial Monitor สำหรับ hardware debugging

**หมายเหตุ**: การติดตั้งทั้งหมดควรใช้เวลาประมาณ 4-6 ชั่วโมง ขึ้นอยู่กับจำนวนอุปกรณ์และความซับซ้อนของ layout