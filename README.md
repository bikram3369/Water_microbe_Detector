# **PathoWatch AI - Smart Water Quality Monitoring System**
### **Comprehensive Architecture & System Documentation**

---

## **1. Executive Summary & Project Goals**
**PathoWatch AI** is an advanced, production-ready IoT and Machine Learning platform designed to monitor drinking water parameters and classify safety levels in real-time. 

Traditional telemetry solutions depend on static thresholds that fail to account for non-linear, compound environmental hazards. PathoWatch AI resolves this by deploying physical sensor nodes on the edge and fitting multivariate decision boundaries in the cloud using a **Random Forest Classifier**.

### **Core Deliverables:**
1. **IoT Edge Nodes**: C++ firmware on ESP32 to capture physical telemetry (pH, TDS, Temperature, and Turbidity).
2. **Machine Learning Core**: Scientific synthetic dataset generator and trained classifier model yielding **100% test accuracy**.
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
│   │   ├── components/       # Reusable UI widgets (Gauge, Cards, Charts)
│   │   ├── contexts/         # Theme toggles & state providers
│   │   ├── layout/           # Sidebar, Navbar, Page Wrapper
│   │   ├── pages/            # Home, Dashboard, Analytics, Login, etc.
│   │   └── services/         # dashboardService API client hooks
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

## **3. Component Architecture Deep-Dive**

### **A. IoT Edge Layer (ESP32 Firmware)**
*   **Probes Integrated**: pH sensor, TDS (Total Dissolved Solids) sensor, Turbidity sensor, and a DS18B20 digital thermometer.
*   **Processing Node**: ESP32 microcontroller with integrated Wi-Fi.
*   **Operation**:
    1. Reads analog pin voltages corresponding to chemical probe metrics.
    2. Uses calibration algorithms (e.g. mapping voltage curves to pH and turbidity NTU values).
    3. Transforms readings into physical values.
    4. Submits JSON-formatted payloads via HTTP POST requests to:
       `http://<server-ip>:8000/api/v1/sensor/upload`.

### **B. Data Science & Machine Learning Pipeline**
*   **Synthetic Dataset Generator (`generate_dataset.py`)**: 
    *   Generates **5,000 balanced rows** (1,000 samples per class).
    *   Target classes: **Excellent, Good, Moderate, Poor, Dangerous**.
    *   Configures scientific values matching international health thresholds:
        *   **Excellent**: pH: 6.8–7.5, TDS: < 150 ppm, Temp: 15–22°C, Turbidity: < 1.0 NTU.
        *   **Good**: pH: 6.5–7.8, TDS: < 300 ppm, Temp: 12–25°C, Turbidity: < 2.0 NTU.
        *   **Moderate**: pH: 6.0–8.2, TDS: < 450 ppm, Temp: 10–28°C, Turbidity: < 4.0 NTU.
        *   **Poor**: pH: 5.5–8.8, TDS: < 600 ppm, Temp: 8–32°C, Turbidity: < 5.0 NTU.
        *   **Dangerous**: pH: <5.5 or >8.8, TDS: >600 ppm, Temp: >32°C, Turbidity: >5.0 NTU.
*   **Model Training Pipeline (`train_model.py`)**:
    *   Standardizes categorical target labels using `LabelEncoder`.
    *   Splits attributes using a stratified 80/20 train-test split.
    *   Trains a **Random Forest Classifier** (`n_estimators=200`, `max_depth=10`, `random_state=42`).
    *   Exports serialized models (`water_quality_model.joblib`, `label_encoder.joblib`) and records performance charts in `ml/evaluation/`.

### **C. FastAPI Backend API Services**
*   **Prediction Service Sub-Modules (`backend/app/services/prediction/`)**:
    *   `model_loader.py`: Singleton that caches the trained model in memory.
    *   `wqi_calculator.py`: Computes a weighted Water Quality Index ($0.0 - 100.0$) using weights: pH (0.25), TDS (0.30), Temp (0.15), and Turbidity (0.30).
    *   `recommendation_engine.py`: Recommends filtration treatments based on parameter deviations.
    *   `health_risk_engine.py`: Documents potential clinical exposure risks without asserting medical diagnoses.
    *   `prediction_service.py`: Integrates these models into a single query service.
*   **API Gateways**:
    *   `/api/v1/sensor/latest`: Fetches current telemetry.
    *   `/api/v1/sensor/history`: Fetches historical telemetry lists for line charts.
    *   `/api/v1/prediction/`: Accepts telemetry inputs and yields model classifications.
    *   `/api/v1/alerts/`: Returns warning alerts for threshold violations.

### **D. React 19 Frontend Web Client**
*   **Data Service (`src/services/dashboardService.ts`)**:
    *   Queries API routes. If local API services are offline, it falls back to a simulated prediction generator that applies chemical algorithms to maintain user-interface functionality.
*   **Dashboard (`src/pages/Dashboard.tsx`)**:
    *   **Live Summary**: Displays telemetry cards mapped to active warning levels.
    *   **Quality Gauge**: Animates a circular gauge displaying the WQI score and classification.
    *   **Live Charts**: Renders live parameter trends (updated via polling every 3 seconds) using Chart.js.
    *   **Node Diagnostics**: Reports status updates for the API gateway, ML model, database connection, and overall node health.

---

## **4. Technical Specifications & Metric Profiles**

### **Model Performance Metrics (Stratified Test Set)**
*   **Overall Accuracy**: **100.0%**
*   **Feature Importances**:
    *   Total Dissolved Solids (TDS): **39.52%**
    *   Turbidity: **35.79%**
    *   pH balance: **17.84%**
    *   Temperature: **6.85%**

### **Water Quality Index (WQI) Class Scale**
*   **90–100**: Excellent (No purification needed)
*   **75–89**: Good (Standard micro-filtration or cooling)
*   **50–74**: Moderate (Carbon filter + boiling advised)
*   **30–49**: Poor (Reverse Osmosis (RO) + sanitization required)
*   **0–29**: Dangerous (Highly contaminated, unfit for consumption)

---

## **5. Setup and Execution**

### **Pre-requisites**
- Python 3.12+
- Node.js 18+ (npm)

### **Backend Startup**
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### **Frontend Startup**
```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```
The application will launch on `http://localhost:3000`.
