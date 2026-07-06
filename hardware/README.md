# PathoWatch AI - IoT Hardware

This directory manages the ESP32 IoT microcontrollers, schematic designs, external sensor libraries, calibration parameters, and Arduino/C++ firmware scripts.

## Directory Structure

```
hardware/
├── README.md                 # This file
│
├── esp32/                    # ESP32 specific code and configs
│
├── arduino/                  # Arduino board firmware stubs (optional fallback)
│
├── schematics/               # Circuit diagram source files and PDF/PNG exports
│
├── libraries/                # Arduino/ESP32 dependencies (OneWire, DallasTemperature, etc.)
│
├── firmware/                 # C++ firmware source file (ESP32 telemetry logger)
│   └── firmware.ino          # Arduino IDE / PlatformIO compatible firmware script
│
└── sensor_calibration/       # Documentation & scripts to calibrate pH and TDS probes
```

## Hardware Components

1.  **ESP32 Development Board**: Wi-Fi enabled MCU for querying sensors and uploading logs.
2.  **Analog pH Sensor**: Operates on analog input pins with 2-point buffer calibration.
3.  **TDS (Total Dissolved Solids) Sensor**: Measures electrical conductivity to estimate solute concentration.
4.  **DS18B20 Temperature Sensor**: 1-Wire digital temperature probe.
5.  **Turbidity Sensor**: Optoelectronic sensor to measure suspended particles.

## Connection Matrix

| Sensor | Sensor Type | ESP32 GPIO | Pin Type |
| :--- | :--- | :--- | :--- |
| pH Probe | Analog | GPIO 34 (ADC1_CH6) | Input |
| TDS Probe | Analog | GPIO 35 (ADC1_CH7) | Input |
| Turbidity Sensor | Analog | GPIO 32 (ADC1_CH4) | Input |
| Temperature DS18B20 | Digital | GPIO 4 | Input (pullup) |
