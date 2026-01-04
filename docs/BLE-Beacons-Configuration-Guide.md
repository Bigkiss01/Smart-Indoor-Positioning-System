# BLE Beacons Configuration Guide
## Holyiot Nrf52805 Configuration

### Overview
This guide covers the configuration of Holyiot Nrf52805 BLE beacons for the hospital asset tracking system. These beacons will serve as location markers throughout the hospital.

### Required Equipment
- Holyiot Nrf52805 BLE Beacons
- Android/iOS smartphone with BLE support
- Holyiot mobile app or compatible BLE configuration app

### Step-by-Step Configuration

#### 1. Download the Configuration App
**For Holyiot beacons, use one of these apps:**
- **nRF Connect** (Nordic Semiconductor) - Universal BLE app
- **Holyiot** official app (if available)
- **BeaconScope** - Generic beacon configuration tool

#### 2. Basic Beacon Settings

**Advertisement Interval:**
- Set to **100ms - 500ms** for good detection without draining battery
- Recommended: **300ms** for balanced performance

**Transmission Power:**
- Set to **0 dBm** for medium range (~10-15 meters)
- Adjust based on room size:
  - Small rooms: -8 dBm to -4 dBm
  - Medium rooms: 0 dBm
  - Large areas: +4 dBm

**Advertisement Type:**
- Use **iBeacon** format for iOS compatibility
- Alternative: **Eddystone-UID** for Android optimization

#### 3. iBeacon Configuration

For each beacon, configure the following parameters:

```
UUID: 550e8400-e29b-41d4-a716-446655440000
(Use the same UUID for all beacons in your system)

Major: [Floor Number]
- Floor 1: Major = 0001
- Floor 2: Major = 0002

Minor: [Zone/Room Identifier]
- F1 R1 (Emergency Room A): Minor = 0001
- F1 R2 (Emergency Room B): Minor = 0002
- F1 R3 (Reception): Minor = 0003
- F2 R1 (ICU Room 1): Minor = 0004
- F2 R2 (General Ward): Minor = 0005
```

#### 4. Default Hospital Layout Configuration

**Floor 1 Beacons:**
```
Beacon 1 (F1 R1):
- MAC: 45:C6:6A:F1:72:00
- Name: "F1 R1"
- Major: 0001, Minor: 0001
- Location: Emergency Room A

Beacon 2 (F1 R2):
- MAC: 45:C6:6A:F1:71:61
- Name: "F1 R2"
- Major: 0001, Minor: 0002
- Location: Emergency Room B

Beacon 3 (F1 R3):
- MAC: 45:C6:6A:F1:63:54
- Name: "F1 R3"
- Major: 0001, Minor: 0003
- Location: Reception
```

**Floor 2 Beacons:**
```
Beacon 4 (F2 R1):
- MAC: 45:C6:6A:F1:70:97
- Name: "F2 R1"
- Major: 0002, Minor: 0004
- Location: ICU Room 1

Beacon 5 (F2 R2):
- MAC: 45:C6:6A:F1:70:36
- Name: "F2 R2"
- Major: 0002, Minor: 0005
- Location: General Ward
```

#### 5. Configuration Process Using nRF Connect

1. **Install and Open nRF Connect**
   - Download from Google Play Store or Apple App Store
   - Enable Bluetooth on your phone

2. **Scan for Beacons**
   - Tap "SCAN" in nRF Connect
   - Look for devices with names like "HolyIOT" or your beacon identifier

3. **Connect to Beacon**
   - Tap "CONNECT" next to your beacon
   - You may need to enter a PIN (default: 000000 or 123456)

4. **Configure Services**
   - Look for "Configuration Service" or "Custom Service"
   - Find characteristics for:
     - UUID setting
     - Major/Minor values
     - Advertisement interval
     - TX power

5. **Write Configuration Values**
   - Set UUID: `550e8400-e29b-41d4-a716-446655440000`
   - Set Major value based on floor
   - Set Minor value based on room/zone
   - Set advertisement interval to 300ms
   - Set TX power to 0 dBm

6. **Verify Settings**
   - Disconnect and scan again
   - Verify the beacon is advertising with correct parameters

#### 6. Advanced Configuration (Optional)

**Battery Optimization:**
- Increase advertisement interval to 1000ms for longer battery life
- Reduce TX power to -4 dBm if sufficient for your needs

**Security Settings:**
- Enable encryption if supported
- Change default PIN from 000000

**Device Information:**
- Set device name to match physical location
- Update firmware if newer version is available

#### 7. Physical Installation

**Placement Guidelines:**
- Mount at height of 2-3 meters on walls
- Avoid metal objects that may interfere with signal
- Ensure clear line of sight to expected device locations
- Test signal strength from various positions in the room

**Mounting:**
- Use provided adhesive backing or screws
- Ensure beacon is oriented correctly (antenna facing outward)
- Consider environmental factors (moisture, temperature)

#### 8. Testing and Validation

**Signal Strength Testing:**
1. Use a BLE scanner app to measure RSSI values
2. Walk around the room and note signal strength variations
3. Ensure RSSI is above -70 dBm in target areas
4. Adjust TX power if needed

**Range Testing:**
1. Test detection range from various angles
2. Verify no dead zones in critical areas
3. Check for interference from other devices

**Battery Monitoring:**
1. Note initial battery voltage
2. Set reminder to check battery levels monthly
3. Plan replacement schedule (typically 1-2 years)

#### 9. Documentation

For each beacon, record:
- MAC Address
- Physical Location
- Major/Minor values
- Installation Date
- Battery replacement date
- Signal strength readings

### Troubleshooting Common Issues

**Beacon Not Detected:**
- Check battery level
- Verify beacon is powered on
- Check if beacon is in pairing mode
- Move closer to beacon during configuration

**Weak Signal:**
- Increase TX power
- Relocate beacon to better position
- Check for interference sources

**Configuration Not Saving:**
- Ensure proper authentication (correct PIN)
- Try different configuration app
- Reset beacon to factory defaults and reconfigure

**Inconsistent Detection:**
- Check advertisement interval settings
- Verify beacon firmware is up to date
- Monitor for RF interference

### Maintenance Schedule

**Weekly:**
- Check beacon status on mobile app
- Verify beacons are still advertising

**Monthly:**
- Test signal strength in each area
- Check battery levels via app

**Quarterly:**
- Physical inspection of beacon mounts
- Clean beacon surfaces if needed

**Annually:**
- Full system testing and calibration
- Battery replacement planning
- Firmware updates if available

---

**Note:** Always refer to the official Holyiot documentation for your specific beacon model, as features and configuration methods may vary between different hardware versions.