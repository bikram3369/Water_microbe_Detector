# **PathoWatch AI - Smart Water Quality Monitoring System**
### **Comprehensive Architecture & System Documentation**

---

## **1. Executive Summary & Project Goals**
**PathoWatch AI** is an IoT and machine-learning prototype for monitoring water parameters and classifying quality. The application supports a simulated mode and MongoDB-backed API flows; deployment and hardware validation remain separate work.

Traditional telemetry solutions depend on static thresholds that fail to account for non-linear, compound environmental hazards. PathoWatch AI resolves this by deploying physical sensor nodes on the edge and fitting multivariate decision boundaries in the cloud using a **Random Forest Classifier**.

### **Core Deliverables:**
1. **IoT Edge Nodes**: C++ firmware on ESP32 to capture physical telemetry (pH, TDS, Temperature, and Turbidity).
2. **Machine Learning Core**: Synthetic dataset generator and trained classifier. The reported 100% holdout accuracy is measured on synthetic data and does not establish real-world performance.
3. **High-Performance Backend**: FastAPI microservice hosting predictions, WQI index math, treatment rules, and exposure risks.
4. **Reactive Frontend**: React 19 single-page application incorporating real-time telemetry updates, animated gauges, live charts, and dark/light UI modes.
5. **Jupyter Notebook**: Fully documented, presentation-ready Google Colab notebook for research and project reviews.

---

## **2. System Directory Structure**
```
final Year work/
├── backend/                  # FastAPI Application Services
│   ├── app/
│   │   ├── api/v1/           # API Routers (auth, sensor, prediction, alerts, etc.)
│   │   ├── config/           # Pydantic Settings & Env Parsers
│   │   ├── schemas/          # Input/Output Request Validations
│   │   ├── security/         # JWT and Passwords Hash Tools
│   │   └── services/         # Prediction Engine & Db Adapters
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/                 # React 19 + TypeScript Client
│   ├── src/
│   │   ├── components/       # Reusable UI widgets (Gauge, Cards, Charts, Analytics, History)
│   │   ├── contexts/         # Theme toggles, Sensor provider contexts
│   │   ├── layout/           # Sidebar, Navbar, Page Wrapper
│   │   ├── pages/            # Home, Dashboard, Analytics, History, Alerts, Reports, Settings, Admin
│   │   ├── providers/        # Sensor, Prediction, Alerts, and System provider implementations
│   │   └── services/         # Analytics, History, Alerts, and ESP32 Status services
│   ├── package.json
│   └── tsconfig.json
├── hardware/                 # Microcontroller Firmware
│   └── firmware/
│       └── firmware.ino      # ESP32 C++ Sketch
├── ml/                       # Data Science & ML pipeline
│   ├── datasets/             # Generated CSV datasets
│   ├── saved_models/         # Serialized Joblib assets
│   ├── evaluation/           # Output metric reports and charts
│   ├── generate_dataset.py   # Dataset simulator script
│   ├── train_model.py        # Model training pipeline script
│   └── Train_Model.ipynb     # Google Colab Research Notebook
├── docker-compose.yml        # Orchestration Config
└── README.md                 # System overview
```

---

## **3. Architecture Diagram (ASCII)**

```
+--------------------------------------------------------------------------+
|                            IoT Edge Layer                                |
|   +------------------------------------------------------------------+   |
|   |                       ESP32 Microcontroller                      |   |
|   |  - Probes: pH (Analog), TDS (Analog), Turb (Analog), Temp (1-W)  |   |
|   |  - Actions: Calibration, Wi-Fi connectivity, JSON HTTP POST      |   |
|   +-------------------------------+----------------------------------+   |
+-----------------------------------|--------------------------------------+
                                    | HTTP POST /api/v1/sensor/upload
                                    v
+--------------------------------------------------------------------------+
|                           Backend API Layer                              |
|   +------------------------------------------------------------------+   |
|   |                   FastAPI Microservice (Port 8000)               |   |
|   |  - /api/v1/sensor/latest    : Retrieves latest sensor values     |   |
|   |  - /api/v1/sensor/history   : Retrieves historical lists         |   |
|   |  - /api/v1/prediction/      : Submits reading to ML engine       |   |
|   |  - /api/v1/alerts/          : Evaluates active warning alerts    |   |
|   +-------------------------------+------------------+---------------+   |
|                                   |                  |                   |
|                                   v                  v                   |
|                      +------------+----+    +--------+------------+      |
|                      |  Random Forest  |    |  Database Interface |      |
|                      |  ML Model Core  |    | (MongoDB/Firebase)  |      |
|                      +-----------------+    +---------------------+      |
+-----------------------------------|------------------|-------------------+
                                    |                  |
                                    +--------+---------+
                                             | REST API / Event Polling
                                             v
+--------------------------------------------------------------------------+
|                            Web Frontend Layer                            |
|   +------------------------------------------------------------------+   |
|   |                      React 19 SPA (Port 3000)                    |   |
|   |  - SensorContextProvider: Swaps Simulation and Live Modes        |   |
|   |  - Dashboard      : Real-time telemetry widgets & WQI gauges     |   |
|   |  - Analytics      : Trend charts (Chart.js) and Pearson coeffs   |   |
|   |  - History        : Filterable telemetry data table & timeline   |   |
|   |  - Admin          : Calibration, system specs, logs terminal     |   |
|   +------------------------------------------------------------------+   |
+--------------------------------------------------------------------------+
```

---

## **4. Technology Stack**

- **Frontend**: React 19, TypeScript, Vite, TailwindCSS (for base layout), Framer Motion (micro-animations), Chart.js (data visualization), Axios.
- **Backend**: FastAPI (Python), Uvicorn, Pydantic, Joblib, Scikit-Learn.
- **Database**: MongoDB (Active Database Engine) / Firebase integration ready.
- **IoT Firmware**: C++, ESP32 Core libraries, Wi-Fi Client, DS18B20 1-Wire library.
- **Machine Learning**: Scikit-Learn Random Forest Classifier (reported 100% synthetic holdout accuracy; not real-world validation).

---

## **5. Setup and Execution**

For complete Docker and local-development instructions, troubleshooting, and verification steps, see [START_PROJECT.md](START_PROJECT.md).

### **Pre-requisites**
- Python 3.12+
- Node.js 18+ (npm)
- MongoDB for database-backed auth, telemetry, predictions, and demo data. Simulation mode can run without a database.

### **Backend Installation & Execution**
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Copy environment configuration:
   ```bash
   cp ../.env.example .env
   ```
4. Start the FastAPI development server:
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```
   *The Swagger interactive documentation is accessible at `http://localhost:8000/docs`.*

### **Frontend Installation & Execution**
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install Node modules:
   ```bash
   npm install --legacy-peer-deps
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   *The web client opens automatically at `http://localhost:3000`.*

---

## **6. Machine Learning Pipeline & Google Colab**

To train the Random Forest model locally:
1. Navigate to the ML directory:
   ```bash
   cd ml
   ```
2. Run the dataset generator to create a synthetic, balanced dataset of 50,000 samples:
   ```bash
   python generate_dataset.py
   ```
3. Run the training script to evaluate the classifier and save the serialized model assets:
   ```bash
   python train_model.py
   ```
4. For cloud training, explore the interactive **Google Colab Notebook** located at `ml/Train_Model.ipynb`.

---

## **7. Simulation vs. Live ESP32 Mode**

### **Simulation Mode (Default)**
By default, the application runs in **Simulation Mode** (which requires zero physical hardware).
- An event-based background simulator (`sensorSimulator.ts`) generates realistic chemical drift and noise.
- The simulator automatically cycles through environmental events (e.g., Heavy Rain, Pipe Corrosion, Tank Cleaning) to show dynamic dashboard fluctuations.

### **Switching to Live ESP32 Mode**
To switch the application to connect to the physical ESP32 edge nodes, perform the following:
1. Modify the environment variables in `frontend/.env` (or root `.env`):
   ```env
   VITE_SENSOR_MODE=live
   VITE_API_URL=http://localhost:8000
   ```
2. Save and reload the web application.
3. The React Provider layer (`SensorContextProvider`) will use `ApiSensorProvider`. Live mode requires a running backend and actual telemetry; failures are reported rather than replaced with plausible-looking readings.

The 50,000-row CSV can be imported for a UI demonstration with `docker compose run --rm backend python scripts/import_demo_data.py`. Imported records are synthetic, are stored separately from live telemetry, and must not be described as field measurements.

---

## **8. Physical ESP32 Hardware Integration Steps**

Physical ESP32 operation is not yet validated. The current firmware includes placeholder analog conversions and a constant temperature value; do not treat its values as calibrated measurements. Before field use, select and document compatible probe models, implement their datasheet-based conversion/calibration, configure Wi-Fi and the backend address, secure device uploads with `SENSOR_API_KEY`, then verify readings against reference instruments. The repository does not currently establish that the Admin page can calibrate physical probes.

---

## **9. Future Work**
- **Hardware Calibration Over-the-Air (OTA)**: Persist offsets and slope settings from the Admin Terminal back to the ESP32 EEPROM storage.
- **Replay Playback Engine**: Implement historical scrubbers in the History Center using raw index bounds.
- **Push Notification Integrations**: Complete the SMS and Push notification web-hooks via Twilio and Firebase Cloud Messaging.

---

## **10. User Interface Mockups & Screenshots**
*(Screenshots of the following pages will be captured during physical field deployments)*
- **Real-Time Telemetry Dashboard**: Circular WQI dial, alert banner, and parameter gauges.
- **Analytics Center**: Parameter trends selector and correlation scatter plots.
- **History Center**: Full-screen log search table, advanced filters, and modal view.
- **Admin Center**: Interactive calibration panel and live logs terminal window.
