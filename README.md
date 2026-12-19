# 🎨 RoboDraw – SCARA 2D Drawing Robot Control

![RoboDraw Banner](https://raw.githubusercontent.com/Nishantsarathe/RoboDraw/main/robodraw-web/robodraw-web/icon.svg#gh-light-mode-only)
![RoboDraw Banner Dark](https://raw.githubusercontent.com/Nishantsarathe/RoboDraw/main/robodraw-web/robodraw-web/icon.svg#gh-dark-mode-only)

A web-based interface to control a **SCARA 2D Drawing Robot** via Bluetooth. Transform your words and images into precise pen-plotter movements using an Arduino-powered SCARA robot arm.

![RoboDraw Screenshot](https://raw.githubusercontent.com/Nishantsarathe/RoboDraw/main/robodraw-web/robodraw-web/index.html?width=800&height=600&mode=max)

## 🌟 Features

### 🖊️ Text Mode
- Type letters, names, or short messages (up to 12 characters)
- Real-time preview of single-line pen-stroke lettering
- Adjustable text size (Small/Medium/Large)
- Download stroke data as JSON for robot processing

### 🎨 Picture Mode
- **6 Built-in pictures**: Cat, Butterfly, Rocket, Flower, Star, Fish
- **Upload your own images**: PNG, JPG, or SVG files
- Browser-based edge detection converts color images to monochrome pen-style line art
- Adjustable preview size for different drawing scales

### 🔄 Mode Switching
- Seamless toggle between **Draw a Picture** and **Type Something** modes
- Responsive design works on tablets, laptops, and desktop computers

### 📥 Data Export
- Download generated stroke data as JSON format
- Format: `robodraw-strokes-v1` with font-grid coordinates
- Ready for transfer to Arduino/SCARA controller

## 🤖 How It Works

### 1. **Create** → Enter text or upload an image
### 2. **Preview** → See how it will look as pen strokes
### 3. **Download** → Save stroke data as JSON
### 4. **Transfer** → Upload to Arduino via Bluetooth or USB
### 5. **Draw** → SCARA robot executes the movements

## 📱 Project Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    USER INTERFACE                           │
│  ┌─────────────┐  ┌─────────────────┐  ┌──────────────┐ │
│  │  Text Input │ │  Image Upload   │ │  Picture     │ │
│  │  (A-Z, 0-9) │ │  (PNG/JPG/SVG)  │ │  Categories  │ │
│  └─────────────┘  └─────────────────┘  └──────────────┘ │
│           │                    │                    │
│           └────────────►──────►────────────►───────────┘
│                         STROKE DATA (JSON)              │
└─────────────────────────────────────────────────────────────┘
                       │
                       ▼
                ┌─────────────────────┐
                │    ARDUINO /        │
                │    SCARA CONTROLLER │
                │  (HC-05 Bluetooth)  │
                └─────────────────────┘
                       │
                       ▼
                ┌─────────────────────┐
                │    PEN-PLOTTER      │
                │   2D Drawing Area   │
                └─────────────────────┘
```

## 🛠️ Local Development

### Prerequisites
- Python 3.x installed
- Local web server (Python built-in server)

### Run Locally

```powershell
# 1. Navigate to the project folder
cd d:\PNT_Robotics\robodraw-web\robodraw-web

# 2. Start the HTTP server
py -m http.server 8000

# 3. Open in browser
# Visit: http://localhost:8000
# Recommended: Chrome or Edge for best compatibility
```

## 📡 Bluetooth & Arduino Integration

### Hardware Requirements
- **Arduino Board** (Uno, Mega, or similar)
- **HC-05 Bluetooth Module** (for wireless communication)
- **SCARA 2D Drawing Robot** setup with stepper motors
- **Pen holder** mechanism
- **Power supply** for motors

### HC-05 Connection
| Arduino Pin | HC-05 Pin | Description |
|-------------|-----------|-------------|
| D2 (RX) | VCC | Power (3.3V or 5V) |
| D3 (TX) | GND | Ground |
| D4 | RXD | Bluetooth module RX |
| D5 | TXD | Bluetooth module TX |

*Note: Use a voltage divider or level shifter if needed, as HC-05 operates at 3.3V*

### Arduino Firmware
The Arduino needs to:
1. Accept JSON stroke data via Bluetooth
2. Parse the `robodraw-strokes-v1` format
3. Convert font-grid coordinates to motor steps
4. Control stepper motors to move the pen plotter
5. Lower/raise the pen at appropriate times

### Sample Arduino Code Structure
```cpp
#include <BluetoothSerial.h>
BluetoothSerial SerialBT;

void setup() {
  SerialBT.begin("RoboDraw"); // Device name
}

void loop() {
  if (SerialBT.available()) {
    String data = SerialBT.readString();
    // Parse JSON and control motors
    executeStrokeData(data);
  }
}
```

## ⚠️ Important Notes

### ❌ Current Limitations
- **This is a UI/preview prototype** — stroke data needs Arduino processing
- **Not calibrated for robot motion** — font-grid coordinates ≠ millimeters or robot workspace
- **No robot movement enabled** until SCARA dimensions, servo positions, and workspace are measured
- **Edge conversion is visual only** — not cleaned vector paths

### ✅ What Works
- ✅ Text-to-stroke conversion with real-time preview
- ✅ Image-to-line-art edge detection preview
- ✅ Downloadable JSON stroke data
- ✅ Six built-in pictures with line art rendering
- ✅ Responsive design for multiple devices
- ✅ Mode switching between text and picture input

### 🔧 Calibration Required
Before robot movement works, you must:
1. **Measure SCARA link dimensions** (arm lengths)
2. **Calibrate servo zero positions**
3. **Define workspace boundaries**
4. **Convert picture contours to ordered robot paths**
5. **Test safe motion limits** to avoid collisions

### 📱 Bluetooth Classic (HC-05)
- Pair with device name "RoboDraw" from your phone/computer
- Use a laptop-side serial bridge (e.g., Python `pyserial` or `screen` command)
- Tablet can access the web app over Wi-Fi while laptop handles Bluetooth connection

## 📦 What's Included

| File | Purpose |
|------|---------|
| `index.html` | Main web application shell |
| `app.js` | Text/picture processing logic |
| `styles.css` | Responsive styling and theming |
| `manifest.json` | Progressive Web App config |
| `sw.js` | Service worker for offline caching |
| `icon.svg` | App icon (scalable vector) |
| `README.md` | This documentation |

## 🚀 Future Enhancements

- [ ] Arduino firmware with Bluetooth JSON parsing
- [ ] SCARA kinematics conversion (font-grid → motor steps)
- [ ] Real-time servo control with position feedback
- [ ] Multi-language support for characters
- [ ] Image optimization for better edge detection
- [ ] Saved drawing history
- [ ] Wi-Fi control alternative to Bluetooth
- [ ] Mobile app companion

## 🛡️ Safety Warnings

- **Always supervise** the robot during initial operation
- **Test in open area** without obstacles first
- **Secure pen holder** to prevent falling
- **Monitor motor temperatures** during extended use
- **Keep fingers clear** of moving parts
- **Use appropriate power** for your motor setup

## 👥 Built With

- **HTML5** — Structural markup
- **CSS3** — Styling with CSS variables and responsive design
- **Vanilla JavaScript** — No framework dependencies
- **SVG** — Scalable vector graphics for line art
- **Service Workers** — PWA caching and offline support

## 📜 License

This project is open source and available under the [MIT License](LICENSE).

---

**🤖 Made with ❤️ for the RoboDraw Community**

*Transform your creativity into precise pen movements, one stroke at a time.*
