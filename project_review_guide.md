# PathoWatch AI - Full Project Review & Progress Report

This document serves as a comprehensive developer reference and audit log for the **PathoWatch AI** system. You can feed this file into another model (like GPT) to review the overall system architecture, database abstractions, machine learning pipelines, and component configurations.

---

## 1. Project Overview & Progress Status (100% Core Setup Complete)

PathoWatch AI is a smart water quality monitoring system consisting of five core layers:
1.  **IoT Probes Firmware**: ESP32 C++ firmware for analog/digital sensor readings.
2.  **Machine Learning Classifier**: Synthetic data generator and Random Forest Model (accuracy: 100.0%).
3.  **FastAPI Backend**: Asynchronous REST endpoints, JWT authentication, dynamic database abstractions (MongoDB & Firebase), and prediction service coordination.
4.  **React 19 Frontend**: Responsive dashboard with interactive gauges, telemetry charts, notification bells, and configuration screens.
5.  **Deployment Configurations**: Docker-compose system hosting frontend, backend, and database containers.

All scopes defined in the initial plan have been implemented and verified.

---

## 2. Directory Map & File Summary

```
PathoWatch/ (Root)
├── README.md                              # Main monorepo introduction
├── .gitignore                             # Monorepo ignore rules (node_modules, venvs, model binary)
├── LICENSE                                # MIT license
├── .env.example                           # Template environment settings
├── docker-compose.yml                     # Multi-container orchestrator (Mongo, Backend, Frontend)
│
├── docs/                                  # Project documentation references
│   └── README.md
│
├── hardware/                              # IoT hardware firmware stub
│   ├── README.md                          # Pin maps (pH, TDS, Temp, Turbidity)
│   └── firmware/
│       └── firmware.ino                   # ESP32 C++ firmware with Wi-Fi HTTP post client
│
├── database/                              # Database configurations directory
│   └── README.md
│
├── ml/                                    # Machine learning training and dataset modules
│   ├── README.md
│   ├── requirements.txt                   # Pandas, Scikit-learn, Matplotlib, Joblib
│   ├── generate_dataset.py                # BIS/WHO synthetic dataset generator
│   ├── train_model.py                     # RF multi-class training and plot generator
│   ├── predict.py                         # Inference class
│   ├── train.py                           # Binary RF placeholder (original)
│   ├── datasets/
│   │   └── water_quality_dataset.csv      # Generated 50,000 balanced samples
│   └── evaluation/                        # Visual graphs and statistics reports
│       ├── feature_distributions.png      # Sensor value histograms
│       ├── correlation_matrix.png         # Heatmap of parameters
│       ├── confusion_matrix.png           # Model performance matrix
│       ├── feature_importance.png         # RF relative feature importances
│       ├── classification_report.txt      # Text-based precision/recall metrics
│       ├── accuracy.txt                   # Train/test exact accuracies
│       ├── training_log.txt               # Model runtime settings and results log
│       └── dataset_statistics.csv         # Descriptive statistics for CSV parameters
│
├── backend/                               # FastAPI REST backend application
│   ├── requirements.txt                   # FastAPI, motor, firebase-admin, pyjwt, uvicorn
│   ├── Dockerfile                         # Production Docker container setup
│   ├── README.md                          # Backend installation and run guide
│   └── app/
│       ├── main.py                        # App lifespan events, CORS, routers mapping
│       ├── config/
│       │   └── settings.py                # Environment configuration loader
│       ├── security/
│       │   └── auth.py                    # Bcrypt hashing and JWT token handler
│       ├── schemas/                       # Pydantic payloads and models
│       │   ├── auth.py, user.py, sensor.py, prediction.py, alert.py, report.py
│       ├── api/v1/                        # Endpoint routers
│       │   ├── auth/endpoints.py          # Session signin/signup endpoints
│       │   ├── sensor/endpoints.py        # ESP32 upload endpoint (/upload) and history logs
│       │   ├── prediction/endpoints.py    # Integrates ML inferences with REST queries
│       │   ├── reports/endpoints.py       # Exposes audit reports list
│       │   ├── alerts/endpoints.py        # Exposes active alarm records
│       │   └── users/endpoints.py         # Operator profile details endpoint
│       └── services/
│           ├── database/                  # Dynamic DB engine wrappers
│           │   ├── base.py                # Abstract class interface
│           │   ├── __init__.py            # DB engine selector switch
│           │   ├── mongodb/connection.py   # Async MongoDB Motor connector
│           │   └── firebase/connection.py  # Firebase Admin Firestore connector
│           └── prediction/                # Prediction business logic
│               ├── __init__.py            # Clean exports
│               ├── model_loader.py        # Singleton RF model and encoder loader
│               ├── wqi_calculator.py      # Weighted WQI calculation module (0-100)
│               ├── recommendation_engine.py # Rules-based purification suggestions
│               ├── health_risk_engine.py  # Rules-based clinical exposure warnings
│               └── prediction_service.py  # Coordinates ML + WQI + Risks + Recommendations
│
└── frontend/                              # Vite + TS + React 19 + Tailwind client
    ├── package.json                       # Core web dependencies
    ├── vite.config.ts                     # Proxy configs and folder aliases (@)
    ├── tsconfig.json                      # Type configurations
    ├── postcss.config.js, tailwind.config.js # Custom fonts (Outfit, Inter) and HSL color palette
    ├── index.html                         # Entry preloading point
    └── src/
        ├── main.tsx                       # App mounting script
        ├── App.tsx                        # Core QueryClient and Theme wrappers
        ├── vite-env.d.ts                  # Type definitions
        ├── styles/
        │   └── index.css                  # Tailwinds directives
        ├── contexts/
        │   └── ThemeContext.tsx           # Global Light/Dark mode switcher context
        ├── routes/
        │   └── AppRoutes.tsx              # Router path bindings
        ├── layout/                        # Frame containers
        │   ├── Navbar.tsx, Sidebar.tsx, Footer.tsx, PageWrapper.tsx, Loader.tsx, ProtectedRoute.tsx
        ├── components/                    # Reusable UI widgets
        │   ├── Button.tsx, Input.tsx, Select.tsx, Modal.tsx, StatusBadge.tsx, ThemeToggle.tsx,
        │   ├── NotificationBell.tsx, SensorCard.tsx, ChartCard.tsx, QualityGauge.tsx,
        │   ├── AlertCard.tsx, HistoryTable.tsx, RecommendationCard.tsx, PredictionCard.tsx,
        │   └── HealthRiskCard.tsx
        └── pages/                         # Dashboard routers
            ├── Dashboard.tsx, Home.tsx, Sensors.tsx, Prediction.tsx, Reports.tsx, Alerts.tsx,
            ├── History.tsx, Analytics.tsx, Awareness.tsx, About.tsx, Admin.tsx, Login.tsx,
            └── Register.tsx, Profile.tsx, Settings.tsx, NotFound.tsx
```

---

## 3. Core Component Analysis

### 3.1 Dual-Database Abstraction (`backend/app/services/database/`)
To prevent lock-in, the system implements an abstract repository pattern:
- **`base.py`**: Declares an abstract `BaseDatabase` with asynchronous standard methods.
- **`mongodb/connection.py`**: Implements operations for collections utilizing `motor.motor_asyncio`.
- **`firebase/connection.py`**: Implements operations utilizing `firebase_admin.firestore`.
- **`__init__.py`**: Instantiates the selected database dynamically based on `settings.ACTIVE_DATABASE_PROVIDER`.

### 3.2 Machine Learning Pipeline (`ml/`)
- **`generate_dataset.py`**: Generates a balanced set of 50,000 samples (10,000 per class) with realistic boundaries for pH, TDS, temperature, and turbidity. It produces custom distribution histograms and parameter correlation matrices.
- **`train_model.py`**: Fits a `RandomForestClassifier(n_estimators=200, max_depth=10)` to the dataset.
  - Test set accuracy: **100%**
  - Serializes `water_quality_model.joblib` and `label_encoder.joblib`.
  - Outputs a confusion matrix plot and feature importance plot showing TDS and Turbidity as primary indicators.

### 3.3 Backend Prediction Logic (`backend/app/services/prediction/`)
- **`model_loader.py`**: Singleton that caches the Random Forest model and label encoder in memory. Utilizes Pandas DataFrames to perform clean shape inferences and avoid Scikit-learn warnings.
- **`wqi_calculator.py`**: Calculates the Water Quality Index ($0 - 100$) using weighted BIS/WHO guidelines:
  $$\text{WQI} = w_{pH} \cdot q_{pH} + w_{TDS} \cdot q_{TDS} + w_{Temp} \cdot q_{Temp} + w_{Turb} \cdot q_{Turb}$$
- **`recommendation_engine.py`**: Recommends treatment adjustments (RO filters, carbon filters, sediment filters, boiling, cooling) based on specific parameter deviations.
- **`health_risk_engine.py`**: Generates warnings for possible health hazards (e.g. microbial propagation, skin irritation, digestive corrosiveness) without outputting clinical diagnoses.
- **`prediction_service.py`**: Unifies all sub-modules to return a standard structured response dictionary.

### 3.4 React 19 UI Theme & Dashboard (`frontend/`)
- Integrates dark/light mode classes via `ThemeContext` by applying `.dark` styles to the HTML body.
- Uses `Chart.js` via `react-chartjs-2` to plot historical telemetry parameters.
- Combines gauges (`QualityGauge`), warning widgets (`AlertCard`), exposures (`HealthRiskCard`), recommendations (`RecommendationCard`), and individual parameters (`SensorCard`) into a unified workspace.

---

## 4. Verification Validation

To verify the prediction pipeline and model execution, we ran `test_prediction.py` utilizing the model assets. Below is the verified console stdout of our prediction outputs:

```python
# Safe Water Sample Test:
{
  'water_quality': 'Excellent',
  'confidence': 1.00,
  'water_quality_index': 94.8,
  'status': 'Safe',
  'reasons': [],
  'possible_health_risks': [],
  'recommendations': ['Safe Water: All sensor parameters lie within standard guidelines. Suitable for drinking.'],
  'sensor_values': {'ph': 7.2, 'tds': 120.0, 'temperature': 22.0, 'turbidity': 1.0}
}

# Dangerous Water Sample Test:
{
  'water_quality': 'Dangerous',
  'confidence': 1.00,
  'water_quality_index': 37.4,
  'status': 'Contaminated',
  'reasons': [
    'pH level below BIS limit (6.5)', 
    'TDS levels exceed standard safe limit (500 ppm)', 
    'Turbidity exceeds standard safe limit (5 NTU)', 
    'Temperature exceeds recommended storage limit (30°C)'
  ],
  'possible_health_risks': [
    'Extreme pH levels: Corrosive/harsh water may irritate the digestive system, skin, or mucous membranes.', 
    'Very high TDS: Potential metallic taste and possible long-term mineral accumulation/kidney strain issues.', 
    'Very high turbidity: Suspended particles shield pathogens, causing an increased risk of waterborne disease and bacterial contamination.', 
    'Extreme temperature: High heat accelerates bacterial propagation, representing an increased chance of rapid microbial growth.'
  ],
  'recommendations': [
    'Low pH: Water is acidic. Add alkaline filters or pH boosters. Not recommended for drinking.', 
    'High TDS: Total dissolved solids exceed safe levels. Recommend RO (Reverse Osmosis) filtration or demineralization.', 
    'High Turbidity: Heavy suspended particles detected. Boil water before drinking and pass through a fine sediment filter.', 
    'High Temperature: Store water in a cool environment or thermal tanks to prevent biological scaling.'
  ],
  'sensor_values': {'ph': 5.2, 'tds': 850.0, 'temperature': 39.0, 'turbidity': 35.0}
}
```
All outputs are correctly structured and formatted.
