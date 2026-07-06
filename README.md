# PathoWatch AI: Smart Water Quality Monitoring System

PathoWatch AI is a production-ready, modular, and enterprise-grade Smart Water Quality Monitoring System. It integrates IoT hardware (ESP32) for sensor telemetry, a FastAPI Python backend with dual support for MongoDB and Firebase, a Scikit-Learn Machine Learning pipeline for water safety prediction, and a React 19 Frontend with modern aesthetics.

## Repository Structure

```
PathoWatch/ (Root)
├── README.md                 # This file
├── .gitignore                # Global git ignore configuration
├── LICENSE                   # Project license (MIT)
├── .env.example              # Sample environment configuration
├── docker-compose.yml        # Docker infrastructure compose configuration
│
├── docs/                     # Project documentation
│   ├── Architecture/
│   ├── Flowcharts/
│   ├── ER Diagram/
│   └── ... (see docs/README.md)
│
├── frontend/                 # React 19 + Vite + TS + Tailwind CSS Frontend
│
├── backend/                  # FastAPI + Pydantic + SQLAlchemy Backend
│
├── ml/                       # Machine Learning Training & Predictions
│
├── hardware/                 # ESP32 Schematics and Firmware
│
├── database/                 # Database configuration schemas and migrations
│
├── scripts/                  # DevOps, deployment, and seeding scripts
└── assets/                   # Static branding assets
```

## Getting Started

Refer to individual README files within each subdirectory for detailed component setups:
*   Frontend: [frontend/README.md](frontend/README.md)
*   Backend: [backend/README.md](backend/README.md)
*   ML: [ml/README.md](ml/README.md)
*   Hardware: [hardware/README.md](hardware/README.md)
