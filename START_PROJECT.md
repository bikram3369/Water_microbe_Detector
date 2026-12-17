# Start PathoWatch AI

This guide starts the frontend, FastAPI backend, and MongoDB database.

## Recommended: Docker Compose

Prerequisites:

- Docker Engine
- Docker Compose

From the repository root:

```bash
docker compose up --build
```

Wait until the MongoDB, backend, and frontend containers are running. Open:

- Frontend: http://localhost:3000
- API documentation: http://localhost:8000/docs
- API root: http://localhost:8000

To load the existing synthetic demo dataset into MongoDB (optional):

```bash
docker compose run --rm backend python scripts/import_demo_data.py
```

The importer is idempotent and loads 50,000 rows into the separate `synthetic_demo` collection. These are synthetic training/demo records, not real-world measurements or ESP32 telemetry.

Useful commands:

```bash
# Check container status
docker compose ps

# View logs
docker compose logs -f

# Stop and remove the containers
docker compose down

# Stop containers and remove the MongoDB volume
docker compose down -v
```

The Docker setup uses MongoDB and starts the backend on port `8000` and the frontend on port `3000`.

## Run Locally Without Docker

Prerequisites:

- Python 3.12+
- Node.js 18+
- MongoDB required for database-backed authentication, telemetry, and predictions; the backend may start without it but reports itself not ready

### 1. Configure the backend

From the repository root:

```bash
cp .env.example backend/.env
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
```

Start the backend:

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Keep this terminal running. Verify it at http://localhost:8000/docs.

### 2. Configure and start the frontend

Open a second terminal in the repository root:

```bash
cp frontend/.env.example frontend/.env
cd frontend
npm install --legacy-peer-deps
npm run dev
```

Open http://localhost:3000.

To use live backend sensor data instead of simulated data, set this in `frontend/.env`:

```env
VITE_SENSOR_MODE=live
VITE_API_URL=http://localhost:8000
VITE_ENABLE_SIMULATION=false
```

Restart the Vite server after changing environment variables.

## Verify the Services

Backend:

```bash
curl http://localhost:8000/
```

Expected response:

```json
{"message":"Welcome to the PathoWatch AI REST API","docs":"/docs"}
```

Frontend:

```bash
curl -I http://localhost:3000
```

Docker containers:

```bash
docker compose ps
```

## Common Problems

### Port 8000 is already in use

Stop the process using the port or run the backend on another port:

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8001 --reload
```

If a local frontend uses port `8001`, set `VITE_API_URL=http://localhost:8001` in `frontend/.env`.

### Port 3000 is already in use

Stop the process using port `3000`, or start Vite with a different port:

```bash
npm run dev -- --port 3001
```

### MongoDB connection warning

The backend is allowed to start when MongoDB is unavailable and reports a warning. For full database functionality:

```bash
docker compose up mongodb
```

For Docker Compose, MongoDB is available automatically at `mongodb://mongodb:27017`. For local backend execution, use `mongodb://localhost:27017`.

### Frontend is not using backend changes

Restart Vite after editing `frontend/.env`, and ensure the backend is available at `http://localhost:8000/docs`.
