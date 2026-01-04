/*
  Hospital Asset Tracking System - Node 1 (ESP32)
  
  Device: Wheelchair_001
  MAC: 8c:4f:00:d7:a2:cc
  
  ฟังก์ชัน:
  - แสกนหา BLE Beacons (iBeacon format)
  - เลือก Beacon ที่ใกล้ที่สุด (RSSI สูงสุด)
  - ส่งข้อมูลผ่าน LoRa ไป Gateway
  - แสดงสถานะบน OLED Display
  
  Hardware: Heltec LoRa 32 V2
  Author: Hospital IT Team
*/

#include <WiFi.h>
#include <LoRa.h>
#include <SPI.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <ArduinoJson.h>
#include <BLEDevice.h>
#include <BLEAdvertisedDevice.h>
#include <BLEScan.h>

// Hardware pin definitions for Heltec LoRa 32 V2
#define SCK     5
#define MISO    19
#define MOSI    27
#define SS      18
#define RST     14
#define DIO0    26
#define BAND    915E6  // LoRa frequency

// OLED display pins
#define OLED_SDA 4
#define OLED_SCL 15
#define SCREEN_HEIGHT 64
#define OLED_RESET 16
#define SCREEN_ADDRESS 0x3C
#define SCREEN_WIDTH 128

// Battery monitoring
#define BATTERY_PIN 13
#define VBAT_PIN 37

// Initialize display
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

// BLE scanning variables
BLEScan* pBLEScan;
String closestBeaconMAC = "";
int closestRSSI = -100;
unsigned long lastScanTime = 0;
const unsigned long SCAN_INTERVAL = 5000; // Scan every 5 seconds

// LoRa transmission variables
unsigned long lastTransmissionTime = 0;
const unsigned long TRANSMISSION_INTERVAL = 10000; // Transmit every 10 seconds

// Device information - NODE 1 CONFIGURATION
String deviceName = "Wheelchair_001";     // Node 1: Wheelchair
String deviceType = "wheelchair";         
String deviceMAC = "8c:4f:00:d7:a2:cc";   // Node 1 MAC Address
int batteryLevel = 100;

// BLE Advertisement callback class
class MyAdvertisedDeviceCallbacks: public BLEAdvertisedDeviceCallbacks {
  void onResult(BLEAdvertisedDevice advertisedDevice) {
    String address = advertisedDevice.getAddress().toString().c_str();
    address.toLowerCase();
    int rssi = advertisedDevice.getRSSI();
    
    // Debug: แสดงทุก device ที่สแกนได้
    Serial.printf("DEBUG: Found device %s, RSSI: %d", address.c_str(), rssi);
    if (advertisedDevice.haveName()) {
      Serial.printf(", Name: %s", advertisedDevice.getName().c_str());
    }
    Serial.println();
    
    // Check for our specific beacon MAC addresses first
    if (address == "45:c6:6a:f1:72:00" || address == "45:c6:6a:f1:71:61" || 
        address == "45:c6:6a:f1:63:54" || address == "45:c6:6a:f1:70:97" || 
        address == "45:c6:6a:f1:70:36") {
      
      if (rssi > -95 && rssi > closestRSSI) {
        closestRSSI = rssi;
        closestBeaconMAC = address;
        
        Serial.printf("✅ FOUND TARGET BEACON: %s, RSSI: %d\n", 
                    address.c_str(), rssi);
      } else {
        Serial.printf("❌ Target beacon too weak: %s, RSSI: %d (need > %d)\n", 
                    address.c_str(), rssi, closestRSSI);
      }
    }
    
    // Check for iBeacon format (backup)
    if (advertisedDevice.haveManufacturerData()) {
      String manufacturerData = advertisedDevice.getManufacturerData().c_str();
      
      if (manufacturerData.length() >= 25 && 
          (uint8_t)manufacturerData[0] == 0x4c && (uint8_t)manufacturerData[1] == 0x00 && 
          (uint8_t)manufacturerData[2] == 0x02 && (uint8_t)manufacturerData[3] == 0x15) {
        
        String uuid = "";
        for (int i = 4; i < 20; i++) {
          char hex[3];
          sprintf(hex, "%02x", (uint8_t)manufacturerData[i]);
          uuid += hex;
          if (i == 7 || i == 9 || i == 11 || i == 13) uuid += "-";
        }
        
        Serial.printf("DEBUG: Found iBeacon %s, UUID: %s, RSSI: %d\n", 
                    address.c_str(), uuid.c_str(), rssi);
        
        if (uuid == "550e8400-e29b-41d4-a716-446655440000") {
          uint16_t major = ((uint8_t)manufacturerData[20] << 8) | (uint8_t)manufacturerData[21];
          uint16_t minor = ((uint8_t)manufacturerData[22] << 8) | (uint8_t)manufacturerData[23];
          
          if (rssi > -95 && rssi > closestRSSI) {
            closestRSSI = rssi;
            closestBeaconMAC = address;
            
            Serial.printf("✅ FOUND iBeacon: %s, Major: %d, Minor: %d, RSSI: %d\n", 
                        address.c_str(), major, minor, rssi);
          }
        }
      }
    }
  }
};

void initializeOLED() {
  Serial.println("Initializing OLED display...");
  
  Wire.begin(OLED_SDA, OLED_SCL);
  delay(100);
  
  if(display.begin(SSD1306_SWITCHCAPVCC, SCREEN_ADDRESS)) {
    display.clearDisplay();
    display.setTextSize(1);
    display.setTextColor(WHITE);
    display.setCursor(0,0);
    display.println("Node 1 - Wheelchair");
    display.println("Starting...");
    display.println();
    display.printf("MAC: %s\n", deviceMAC.substring(9).c_str());
    display.println("Initializing...");
    display.display();
    delay(2000);
    Serial.println("OLED initialized successfully");
  } else {
    Serial.println("OLED initialization failed!");
  }
}

void initializeBLE() {
  Serial.println("Initializing BLE...");
  
  BLEDevice::init("Node1_Wheelchair");
  pBLEScan = BLEDevice::getScan();
  pBLEScan->setAdvertisedDeviceCallbacks(new MyAdvertisedDeviceCallbacks());
  pBLEScan->setActiveScan(true);
  pBLEScan->setInterval(80);
  pBLEScan->setWindow(60);
  
  Serial.println("BLE initialized with improved sensitivity");
}

void initializeLoRa() {
  Serial.println("Initializing LoRa...");
  
  SPI.begin(SCK, MISO, MOSI, SS);
  LoRa.setPins(SS, RST, DIO0);
  
  if (!LoRa.begin(BAND)) {
    Serial.println("Starting LoRa failed!");
    display.clearDisplay();
    display.setCursor(0,0);
    display.println("LoRa FAILED!");
    display.display();
    while (1);
  }
  
  LoRa.setTxPower(20);
  LoRa.setSpreadingFactor(7);
  LoRa.setSignalBandwidth(125E3);
  LoRa.setCodingRate4(5);
  LoRa.enableCrc();
  
  Serial.println("LoRa initialized");
}

int readBatteryLevel() {
  uint16_t v = analogRead(VBAT_PIN);
  float battery_voltage = ((float)v / 4095.0) * 2.0 * 3.3 * (1100.0 / 1000.0);
  int percentage = map(battery_voltage * 100, 330, 420, 0, 100);
  percentage = constrain(percentage, 0, 100);
  return percentage;
}

void scanForBeacons() {
  if (millis() - lastScanTime > SCAN_INTERVAL) {
    Serial.println("=== STARTING BLE SCAN ===");
    
    closestBeaconMAC = "";
    closestRSSI = -100;
    
    BLEScanResults* results = pBLEScan->start(5, false);
    
    Serial.printf("=== SCAN COMPLETE: Found %d devices ===\n", results->getCount());
    
    if (closestBeaconMAC != "") {
      Serial.printf("🎯 SELECTED BEACON: %s, RSSI: %d\n", closestBeaconMAC.c_str(), closestRSSI);
    } else {
      Serial.println("❌ NO TARGET BEACONS FOUND");
    }
    
    pBLEScan->clearResults();
    lastScanTime = millis();
    updateDisplay();
  }
}

void transmitLocationData() {
  if (millis() - lastTransmissionTime > TRANSMISSION_INTERVAL) {
    batteryLevel = readBatteryLevel();
    
    StaticJsonDocument<200> doc;
    doc["deviceMAC"] = deviceMAC;          // Use predefined MAC
    doc["deviceName"] = deviceName;
    doc["deviceType"] = deviceType;
    doc["batteryLevel"] = batteryLevel;
    doc["timestamp"] = millis();
    
    if (closestBeaconMAC != "") {
      doc["beaconMAC"] = closestBeaconMAC;
      doc["rssi"] = closestRSSI;
    } else {
      doc["beaconMAC"] = nullptr;
      doc["rssi"] = 0;
    }
    
    String payload;
    serializeJson(doc, payload);
    
    // Anti-collision: Random delay before transmission (1-3 seconds)
    unsigned long randomDelay = random(1000, 3000);
    Serial.println("Anti-collision delay: " + String(randomDelay) + "ms");
    delay(randomDelay);
    
    // Transmission with retry mechanism
    bool transmissionSuccess = false;
    int retryCount = 0;
    const int MAX_RETRIES = 3;
    
    while (!transmissionSuccess && retryCount < MAX_RETRIES) {
      LoRa.beginPacket();
      LoRa.print(payload);
      LoRa.endPacket();
      
      Serial.println("Transmission attempt " + String(retryCount + 1) + ": " + payload);
      
      // Wait for potential ACK response
      delay(200); // Wait for transmission to complete
      
      // Check for ACK response from Gateway
      unsigned long ackStartTime = millis();
      bool ackReceived = false;
      
      while (millis() - ackStartTime < 1000) { // Wait 1 second for ACK
        int packetSize = LoRa.parsePacket();
        if (packetSize) {
          String ackMessage = "";
          while (LoRa.available()) {
            ackMessage += (char)LoRa.read();
          }
          
          // Parse ACK message
          StaticJsonDocument<100> ackDoc;
          if (deserializeJson(ackDoc, ackMessage) == DeserializationError::Ok) {
            if (ackDoc["type"] == "ACK" && ackDoc["deviceMAC"] == deviceMAC) {
              Serial.println("✅ ACK received from Gateway");
              ackReceived = true;
              transmissionSuccess = true;
              break;
            }
          }
        }
        delay(10);
      }
      
      if (!ackReceived) {
        Serial.println("⚠️ No ACK received for attempt " + String(retryCount + 1));
      }
      
      retryCount++;
      
      if (!transmissionSuccess && retryCount < MAX_RETRIES) {
        Serial.println("Retrying transmission in 500ms...");
        delay(500); // Wait before retry
      }
    }
    
    if (transmissionSuccess) {
      Serial.println("✅ Transmission successful after " + String(retryCount) + " attempts");
    } else {
      Serial.println("❌ Transmission failed after " + String(MAX_RETRIES) + " attempts");
    }
    
    lastTransmissionTime = millis();
  }
}

void updateDisplay() {
  display.clearDisplay();
  display.setCursor(0,0);
  
  display.setTextSize(1);
  display.printf("Node 1: %s\n", deviceName.c_str());
  display.printf("MAC: %s\n", deviceMAC.substring(9).c_str());
  display.printf("Type: %s\n", deviceType.c_str());
  display.printf("Battery: %d%%\n", batteryLevel);
  display.println();
  
  if (closestBeaconMAC != "") {
    display.println("Nearest Beacon:");
    display.printf("MAC: %s\n", closestBeaconMAC.substring(9).c_str());
    display.printf("RSSI: %d dBm\n", closestRSSI);
  } else {
    display.println("No beacon found");
  }
  
  display.setCursor(0, 56);
  display.printf("TX: %ds ago", (millis() - lastTransmissionTime) / 1000);
  
  display.display();
}

void setup() {
  Serial.begin(115200);
  delay(1000);
  
  // Initialize random seed for anti-collision
  randomSeed(ESP.getEfuseMac());
  
  Serial.println("==================================");
  Serial.println("Hospital Node 1 - Wheelchair");
  Serial.println("==================================");
  Serial.println("Device MAC: " + deviceMAC);
  Serial.println("Device Name: " + deviceName);
  Serial.println("Device Type: " + deviceType);
  
  initializeOLED();
  initializeBLE();
  initializeLoRa();
  
  Serial.println("Setup complete!");
  Serial.println("==================================");
  
  updateDisplay();
}

void loop() {
  scanForBeacons();
  transmitLocationData();
  delay(100);
}