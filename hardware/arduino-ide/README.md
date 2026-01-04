# Arduino IDE Setup สำหรับ Hospital Asset Tracking System

## 📋 การติดตั้ง Arduino IDE

### 1. ดาวน์โหลด Arduino IDE
- ไปที่ https://www.arduino.cc/en/software
- ดาวน์โหลด Arduino IDE เวอร์ชันล่าสุด (2.x แนะนำ)

### 2. ติดตั้ง ESP32 Board Package
1. เปิด Arduino IDE
2. ไปที่ **File** > **Preferences**
3. ใน **Additional Boards Manager URLs** ใส่:
   ```
   https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
   ```
4. ไปที่ **Tools** > **Board** > **Boards Manager**
5. ค้นหา **"esp32"** 
6. ติดตั้ง **"ESP32 by Espressif Systems"**

### 3. ติดตั้ง Libraries ที่จำเป็น

ไปที่ **Tools** > **Manage Libraries** และติดตั้ง:

#### สำหรับ Node:
- **ESP32_BLE_Arduino** by Neil Kolban
- **ArduinoJson** by Benoit Blanchon
- **Adafruit SSD1306** by Adafruit
- **Adafruit GFX Library** by Adafruit

#### สำหรับ Gateway:
- **ArduinoJson** by Benoit Blanchon  
- **Adafruit SSD1306** by Adafruit
- **Adafruit GFX Library** by Adafruit

### 4. เลือก Board Settings

#### สำหรับ Heltec LoRa 32 V2:
- **Board**: "Heltec WiFi LoRa 32(V2)"
- **Upload Speed**: 921600
- **CPU Frequency**: 240MHz (WiFi/BT)
- **Flash Frequency**: 80MHz
- **Flash Mode**: QIO
- **Flash Size**: 8MB (64Mb)
- **Partition Scheme**: "Default 4MB with spiffs"
- **Core Debug Level**: "None"

## 📁 โครงสร้างไฟล์

```
arduino-ide/
├── Node_ESP32_Hospital/
│   └── Node_ESP32_Hospital.ino
├── Gateway_ESP32_Hospital/
│   └── Gateway_ESP32_Hospital.ino
└── README.md
```

## 🚀 วิธีการใช้งาน

### สำหรับ Node:
1. เปิด `Node_ESP32_Hospital.ino`
2. แก้ไข `deviceName` และ `deviceType` ตามต้องการ
3. เลือก Board: **Heltec WiFi LoRa 32(V2)**
4. เลือก Port ที่ถูกต้อง
5. กด **Upload**

### สำหรับ Gateway:
1. เปิด `Gateway_ESP32_Hospital.ino`
2. แก้ไข WiFi credentials และ Firebase config
3. เลือก Board: **Heltec WiFi LoRa 32(V2)**
4. เลือก Port ที่ถูกต้อง
5. กด **Upload**

## 🔧 การแก้ปัญหา

### หาก Library ไม่พบ:
1. ตรวจสอบชื่อ Library ใน Library Manager
2. ลองค้นหาด้วยชื่อผู้เขียน
3. อาจต้องติดตั้งแบบ Manual

### หาก Upload ไม่ได้:
1. ตรวจสอบ USB Cable และ Port
2. กดปุ่ม Reset บน ESP32 ขณะ Upload
3. ลองเปลี่ยน Upload Speed เป็น 115200

### หาก Compile Error:
1. ตรวจสอบ Board ที่เลือก
2. ตรวจสอบ Library versions
3. ดู Error messages ใน Console