/*
  Hospital Asset Tracking System - Gateway (ESP32)
  
  ฟังก์ชัน:
  - รับข้อมูลจาก Node ผ่าน LoRa
  - ส่งข้อมูลต่อไป Firebase ผ่าน WiFi
  - แสดงสถานะและสถิติบน OLED Display
  - Web interface สำหรับตั้งค่า WiFi และ Firebase
  
  Hardware: Heltec LoRa 32 V2
  Author: Hospital IT Team
*/

#include <WiFi.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>
#include <LoRa.h>
#include <SPI.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <ArduinoJson.h>

// Hardware pin definitions for Heltec LoRa 32 V2
#define SCK     5
#define MISO    19
#define MOSI    27
#define SS      18
#define RST     14
#define DIO0    26
#define BAND    915E6  // LoRa frequency (ปรับตาม region ของคุณ: 433E6, 868E6, 915E6)

// OLED display pins
#define OLED_SDA 4
#define OLED_SCL 15
#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_RESET 16
#define SCREEN_ADDRESS 0x3C

// Initialize display
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

// WiFi credentials - Change to your network
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Firebase configuration - Change to your project
String firebaseURL = "https://your-project-default-rtdb.firebasedatabase.app";
String firebaseAuth = "YOUR_FIREBASE_API_KEY";


// Gateway statistics
unsigned long totalPacketsReceived = 0;
unsigned long totalPacketsForwarded = 0;
unsigned long lastPacketTime = 0;
String lastDeviceMAC = "";
String lastDeviceName = "";

// Status tracking
bool wifiConnected = false;
bool loraInitialized = false;


void initializeOLED() {
  Serial.println("Initializing OLED display...");
  
  // Initialize I2C with explicit pins for Heltec LoRa 32 V2
  Wire.begin(OLED_SDA, OLED_SCL);
  delay(100);
  
  // Use your working OLED settings
  if(display.begin(SSD1306_SWITCHCAPVCC, SCREEN_ADDRESS)) {
    display.clearDisplay();
    display.setTextSize(1);
    display.setTextColor(WHITE);
    display.setCursor(0,0);
    display.println("Hospital Gateway");
    display.println("Starting...");
    display.println();
    display.printf("WiFi: %s\n", ssid);
    display.println("Initializing...");
    display.display();
    delay(2000);
    Serial.println("OLED initialized successfully at address 0x3C");
  } else {
    Serial.println("OLED initialization failed!");
    Serial.println("Check connections:");
    Serial.println("  SDA -> Pin 4");
    Serial.println("  SCL -> Pin 15"); 
    Serial.println("  RST -> Pin 16");
    Serial.println("  VCC -> 3.3V");
    Serial.println("  GND -> GND");
  }
}

void initializeLoRa() {
  Serial.println("Initializing LoRa...");
  
  SPI.begin(SCK, MISO, MOSI, SS);
  LoRa.setPins(SS, RST, DIO0);
  
  if (!LoRa.begin(BAND)) {
    Serial.println("Starting LoRa failed!");
    loraInitialized = false;
    return;
  }
  
  // Set LoRa parameters
  LoRa.setTxPower(20);
  LoRa.setSpreadingFactor(7);
  LoRa.setSignalBandwidth(125E3);
  LoRa.setCodingRate4(5);
  LoRa.enableCrc();
  
  Serial.println("LoRa initialized successfully");
  loraInitialized = true;
}

void connectToWiFi() {
  Serial.println("==================================");
  Serial.println("Connecting to WiFi...");
  Serial.println("SSID: " + String(ssid));
  Serial.println("Password length: " + String(strlen(password)));
  
  // Disconnect any previous connections
  WiFi.disconnect(true);
  delay(1000);
  
  // Set WiFi mode to station
  WiFi.mode(WIFI_STA);
  delay(1000);
  
  // Begin connection
  WiFi.begin(ssid, password);
  
  Serial.println("WiFi status codes:");
  Serial.println("0=WL_IDLE_STATUS, 1=WL_NO_SSID_AVAIL, 2=WL_SCAN_COMPLETED");
  Serial.println("3=WL_CONNECTED, 4=WL_CONNECT_FAILED, 5=WL_CONNECTION_LOST, 6=WL_DISCONNECTED");
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 30) {
    delay(1000);
    Serial.print("Attempt " + String(attempts + 1) + " - Status: " + String(WiFi.status()));
    
    // Show specific error messages
    switch(WiFi.status()) {
      case WL_NO_SSID_AVAIL:
        Serial.println(" (Network not found)");
        break;
      case WL_CONNECT_FAILED:
        Serial.println(" (Wrong password)");
        break;
      case WL_CONNECTION_LOST:
        Serial.println(" (Connection lost)");
        break;
      case WL_DISCONNECTED:
        Serial.println(" (Disconnected)");
        break;
      default:
        Serial.println(" (Connecting...)");
        break;
    }
    
    attempts++;
    
    // Try reconnecting every 10 attempts
    if (attempts % 10 == 0) {
      Serial.println("Retrying connection...");
      WiFi.disconnect();
      delay(1000);
      WiFi.begin(ssid, password);
    }
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("==================================");
    Serial.println("✅ WiFi connected successfully!");
    Serial.println("SSID: " + WiFi.SSID());
    Serial.println("IP address: " + WiFi.localIP().toString());
    Serial.println("Signal strength (RSSI): " + String(WiFi.RSSI()) + " dBm");
    Serial.println("Gateway MAC: " + WiFi.macAddress());
    Serial.println("==================================");
    wifiConnected = true;
  } else {
    Serial.println("==================================");
    Serial.println("❌ WiFi connection failed!");
    Serial.println("Final status: " + String(WiFi.status()));
    
    // Show reason for failure
    switch(WiFi.status()) {
      case WL_NO_SSID_AVAIL:
        Serial.println("Reason: Network 'BabyB' not found");
        Serial.println("Solution: Check if router is turned on and broadcasting");
        break;
      case WL_CONNECT_FAILED:
        Serial.println("Reason: Wrong password for 'BabyB'");
        Serial.println("Solution: Verify password is '88888888'");
        break;
      case WL_CONNECTION_LOST:
        Serial.println("Reason: Connection to 'BabyB' was lost");
        Serial.println("Solution: Check router stability");
        break;
      default:
        Serial.println("Reason: Unknown connection error");
        Serial.println("Solution: Check router settings and signal strength");
        break;
    }
    
    Serial.println("Available networks:");
    int n = WiFi.scanNetworks();
    bool targetFound = false;
    for (int i = 0; i < n; ++i) {
      Serial.println("  " + String(i + 1) + ": " + WiFi.SSID(i) + " (RSSI: " + WiFi.RSSI(i) + " dBm)");
      if (WiFi.SSID(i) == ssid) {
        Serial.println("    ✅ Target network 'BabyB' found!");
        targetFound = true;
      }
    }
    
    if (!targetFound) {
      Serial.println("❌ Target network 'BabyB' not found in scan");
    }
    
    Serial.println("==================================");
    wifiConnected = false;
  }
}


bool forwardToDatabase(String jsonData) {
  // Check WiFi status first and try to reconnect if needed
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi disconnected, trying to reconnect...");
    WiFi.reconnect();
    delay(5000);
    
    if (WiFi.status() != WL_CONNECTED) {
      Serial.println("WiFi reconnection failed, skipping Firebase upload");
      return false;
    }
    
    wifiConnected = true;
    Serial.println("✅ WiFi reconnected successfully");
  }
  
  Serial.println("=== FIREBASE DEBUG ===");
  Serial.println("Firebase URL: " + firebaseURL + "/locations.json");
  Serial.println("WiFi Status: " + String(WiFi.status()));
  Serial.println("WiFi RSSI: " + String(WiFi.RSSI()));
  
  // Parse incoming data with error handling
  StaticJsonDocument<300> incomingDoc;
  DeserializationError error = deserializeJson(incomingDoc, jsonData);
  
  if (error) {
    Serial.println("JSON parsing failed: " + String(error.c_str()));
    return false;
  }
  
  String deviceId = incomingDoc["deviceMAC"].as<String>();
  
  // Fix deviceMAC if it's 00:00:00:00:00:00
  if (deviceId == "00:00:00:00:00:00" || deviceId == "") {
    deviceId = incomingDoc["deviceName"].as<String>();
    Serial.println("⚠️  Fixed invalid deviceMAC, using deviceName: " + deviceId);
  } else {
    Serial.println("✅ Using real MAC address: " + deviceId);
  }
  
  // Create simplified Firebase payload
  StaticJsonDocument<300> firebaseDoc;
  firebaseDoc["deviceMAC"] = deviceId;
  firebaseDoc["deviceName"] = incomingDoc["deviceName"].as<String>();
  firebaseDoc["deviceType"] = incomingDoc["deviceType"].as<String>();
  firebaseDoc["batteryLevel"] = incomingDoc["batteryLevel"].as<int>();
  firebaseDoc["beaconMAC"] = incomingDoc["beaconMAC"].as<String>();
  firebaseDoc["rssi"] = incomingDoc["rssi"].as<int>();
  firebaseDoc["timestamp"] = millis();
  firebaseDoc["gatewayMAC"] = "8c:4f:00:d9:2d:54"; // Fixed Gateway MAC
  
  String firebasePayload;
  serializeJson(firebaseDoc, firebasePayload);
  
  Serial.println("Sending to Firebase: " + firebasePayload);
  
  // Use HTTPS for secure communication
  String fullURL = firebaseURL + "/locations.json?auth=" + firebaseAuth;
  Serial.println("Full URL: " + fullURL);
  
  // Add memory protection
  if (ESP.getFreeHeap() < 15000) {
    Serial.println("⚠️ Low memory (" + String(ESP.getFreeHeap()) + " bytes), skipping Firebase upload");
    return false;
  }
  
  // Use secure HTTPS client 
  HTTPClient http;
  WiFiClientSecure client;
  client.setInsecure(); // Skip certificate verification for Firebase compatibility
  http.begin(client, fullURL);
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(10000); // 10 second timeout
  
  // Use PUT to overwrite device location data
  int httpResponseCode = http.PUT(firebasePayload);
  
  Serial.println("Firebase HTTPS Response: " + String(httpResponseCode));
  Serial.println("Free heap: " + String(ESP.getFreeHeap()) + " bytes");
  
  // Accept both 200 and other success codes
  if (httpResponseCode >= 200 && httpResponseCode < 300) {
    String response = http.getString();
    Serial.println("✅ Firebase HTTPS response: " + response.substring(0, 100)); // Limit response
    Serial.println("✅ HTTPS connection successful!");
    
    // Cleanup
    http.end();
    return true;
  } else {
    Serial.println("❌ Firebase HTTPS error: " + String(httpResponseCode));
    
    if (httpResponseCode > 0 && httpResponseCode != -1) {
      String response = http.getString();
      if (response.length() > 0) {
        Serial.println("   Error details: " + response.substring(0, 150));
      }
    }
    
    // Enhanced error reporting for HTTPS
    switch(httpResponseCode) {
      case -1:
        Serial.println("   SSL connection timeout/refused");
        Serial.println("   Check: Internet connectivity, DNS resolution");
        break;
      case -11:
        Serial.println("   SSL handshake timeout");
        break;
      case 403:
        Serial.println("   Firebase access denied - check security rules");
        break;
      case 404:
        Serial.println("   Firebase endpoint not found");
        break;
      case 401:
        Serial.println("   Firebase authentication required");
        break;
      default:
        Serial.println("   HTTPS error: " + String(httpResponseCode));
        break;
    }
    
    // Cleanup
    http.end();
    return false;
  }
}

void sendAcknowledgment(String deviceMAC) {
  // Small delay to ensure Node has switched to receive mode
  delay(50);
  
  // Create simple ACK message
  StaticJsonDocument<100> ackDoc;
  ackDoc["type"] = "ACK";
  ackDoc["deviceMAC"] = deviceMAC;
  ackDoc["timestamp"] = millis();
  
  String ackPayload;
  serializeJson(ackDoc, ackPayload);
  
  // Send ACK via LoRa
  LoRa.beginPacket();
  LoRa.print(ackPayload);
  LoRa.endPacket();
  
  Serial.println("📡 ACK sent to " + deviceMAC + ": " + ackPayload);
}

void testInternetConnectivity() {
  Serial.println("=== TESTING INTERNET CONNECTIVITY ===");
  
  // Test 1: Basic HTTP connectivity
  HTTPClient http;
  http.begin("http://httpbin.org/get");
  http.setTimeout(5000);
  
  int httpCode = http.GET();
  Serial.println("HTTP test: " + String(httpCode));
  
  if (httpCode > 0) {
    Serial.println("✅ Internet connection: OK");
  } else {
    Serial.println("❌ Internet connection: FAILED");
    Serial.println("   - Check router internet connection");
    http.end();
    return;
  }
  http.end();
  
  // Test 2: Firebase HTTPS connectivity (safer approach)
  Serial.println("Testing Firebase HTTPS connectivity...");
  
  WiFiClientSecure *client = new WiFiClientSecure;
  if (!client) {
    Serial.println("❌ Failed to create secure client for test");
    return;
  }
  
  client->setInsecure(); // Skip certificate verification
  
  HTTPClient httpsTest;
  httpsTest.begin(*client, firebaseURL + "/.json");
  httpsTest.setTimeout(8000);
  
  int httpsCode = httpsTest.GET();
  Serial.println("Firebase HTTPS test: " + String(httpsCode));
  
  if (httpsCode == 200) {
    Serial.println("✅ Firebase HTTPS: OK");
    String response = httpsTest.getString();
    Serial.println("Firebase response: " + response.substring(0, 50) + "...");
  } else if (httpsCode > 0) {
    Serial.println("⚠️ Firebase HTTPS accessible but returned: " + String(httpsCode));
  } else {
    Serial.println("❌ Firebase HTTPS: FAILED (Code: " + String(httpsCode) + ")");
  }
  
  httpsTest.end();
  client->stop();
  delete client;
  
  Serial.println("=== CONNECTIVITY TEST COMPLETE ===");
}

void updateDisplay() {
  // Check if display is working before trying to use it
  static bool displayWorking = true;
  
  if (!displayWorking) {
    return; // Skip display updates if OLED is not working
  }
  
  // Test if display is still responsive
  display.clearDisplay();
  display.setCursor(0,0);
  display.setTextSize(1);
  
  // Title
  display.println("Hospital Gateway");
  display.println("================");
  
  // WiFi connection details
  if (wifiConnected) {
    display.printf("WiFi: Connected\n");
    display.printf("SSID: %s\n", ssid);
    display.printf("IP: %s\n", WiFi.localIP().toString().c_str());
    display.printf("RSSI: %d dBm\n", WiFi.RSSI());
  } else {
    display.printf("WiFi: Failed\n");
    display.printf("SSID: %s\n", ssid);
    display.printf("Status: %d\n", WiFi.status());
    display.println("Check BabyB network");
  }
  
  // LoRa status
  display.printf("LoRa: %s\n", loraInitialized ? "Ready" : "Failed");
  
  // Statistics (if space allows)
  if (wifiConnected) {
    display.printf("RX:%lu TX:%lu\n", totalPacketsReceived, totalPacketsForwarded);
  }
  
  display.display();
}

void setup() {
  Serial.begin(115200);
  delay(1000);
  
  Serial.println("==================================");
  Serial.println("Hospital Asset Tracking Gateway");
  Serial.println("==================================");
  Serial.println("Gateway MAC: " + WiFi.macAddress());
  
  // Initialize components
  initializeOLED();
  initializeLoRa();
  connectToWiFi();
  
  // Test internet connectivity
  if (wifiConnected) {
    testInternetConnectivity();
  }
  
  Serial.println("Setup complete!");
  Serial.println("==================================");
  updateDisplay();
}

void loop() {
  // Monitor WiFi connection and reconnect if needed
  static unsigned long lastWiFiCheck = 0;
  if (millis() - lastWiFiCheck > 30000) { // Check WiFi every 30 seconds
    if (WiFi.status() != WL_CONNECTED) {
      Serial.println("WiFi disconnected, attempting reconnect...");
      wifiConnected = false;
      connectToWiFi();
    }
    lastWiFiCheck = millis();
  }
  
  // Check for incoming LoRa packets
  if (loraInitialized) {
    int packetSize = LoRa.parsePacket();
    if (packetSize) {
      String receivedData = "";
      
      while (LoRa.available()) {
        receivedData += (char)LoRa.read();
      }
      
      Serial.println("==================================");
      Serial.println("Received LoRa packet: " + receivedData);
      Serial.println("RSSI: " + String(LoRa.packetRssi()));
      Serial.println("SNR: " + String(LoRa.packetSnr()));
      
      totalPacketsReceived++;
      lastPacketTime = millis();
      
      // Extract device info from received data
      StaticJsonDocument<200> doc;
      DeserializationError error = deserializeJson(doc, receivedData);
      if (!error) {
        lastDeviceMAC = doc["deviceMAC"].as<String>();
        lastDeviceName = doc["deviceName"].as<String>();
      }
      
      // Forward to database only if WiFi is connected
      if (WiFi.status() == WL_CONNECTED) {
        if (forwardToDatabase(receivedData)) {
          totalPacketsForwarded++;
          Serial.println("✅ Data forwarded to Firebase successfully");
          
          // Send ACK back to Node (simple acknowledgment)
          sendAcknowledgment(lastDeviceMAC);
        } else {
          Serial.println("❌ Failed to forward data to Firebase");
        }
      } else {
        Serial.println("⚠️ WiFi not connected, skipping Firebase upload");
      }
      
      Serial.println("==================================");
      updateDisplay();
    }
  }
  
  // Update display periodically
  static unsigned long lastDisplayUpdate = 0;
  if (millis() - lastDisplayUpdate > 10000) { // Every 10 seconds
    updateDisplay();
    lastDisplayUpdate = millis();
  }
  
  delay(10);
}