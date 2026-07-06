# PathoWatch AI - FastAPI Backend

This directory houses the Python-based API server that parses sensor telemetry, calculates quality indicators, processes authentication and user administration, and exposes hooks for ML inferences.

## Backend Directory Structure

```
backend/
├── requirements.txt            # Python dependencies (FastAPI, PyJWT, SQLAlchemy, etc.)
├── Dockerfile                  # Container definition file
├── README.md                   # This documentation file
│
└── app/                        # Application core
    ├── main.py                 # FastAPI application root & CORS initialization
    │
    ├── api/                    # Versioned REST APIs
    │   └── v1/                 # API Version 1
    │       ├── auth/           # Login, registration, token refresh
    │       ├── sensor/         # IoT upload and telemetry query
    │       ├── prediction/     # ML pipeline inference endpoint
    │       ├── reports/        # Analytics export summaries
    │       ├── alerts/         # Anomaly alerts
    │       ├── history/        # Historical sensor queries
    │       └── users/          # Profile retrieval and role check
    │
    ├── services/               # Database wrapper classes & clients
    │   ├── database/           # Abstract database provider class
    │   ├── firebase/           # Firestore implementations
    │   └── mongodb/            # MongoDB driver connection
    │
    ├── models/                 # Database schema models (Pydantic / SQLAlchemy)
    ├── schemas/                # API Request / Response schemas (Pydantic models)
    ├── middleware/             # Request interceptors, exception handlers, loggers
    ├── security/               # JWT token generation, passwords hashing (PassLib / bcrypt)
    ├── config/                 # Pydantic BaseSettings loading system env
    ├── utils/                  # Utility helpers and log configuration
    └── core/                   # Security parameters, environment bindings
```

## Setup & Running

### 1. Setup Virtual Environment
```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### 2. Configure Environment Variables
Copy the parent `.env.example` to `app/core/.env` or root `.env`, and modify variables.

### 3. Run FastAPI Developer Server
```bash
uvicorn app.main:app --reload
```

The API endpoints will be visible in the Swagger console: `http://localhost:8000/docs`.
