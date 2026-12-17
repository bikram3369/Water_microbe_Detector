# PathoWatch AI: Remaining Work for a Live Demo

Status reviewed: 2026-12-13

## Current state

- MongoDB persistence, API-backed login/registration, sensor routes, and prediction routes are implemented. The backend image builds, and a model-backed history-response smoke test passed.
- The existing CSV has 50,000 synthetic records: 10,000 in each of five classes. It has been imported into MongoDB's separate `synthetic_demo` collection and verified twice; both runs reported exactly 50,000 records, with the expected per-class counts.
- Synthetic data is explicitly marked and kept separate from ESP32 telemetry. It is generated/training data, not field measurements.
- The frontend TypeScript and production builds pass. Vite reports a large JavaScript chunk warning; it does not fail the build.
- Generated reports are saved in browser local storage. The backend reports endpoint currently reads persisted reports but does not create them; server-side report persistence remains to be implemented.
- Firmware still uses placeholder sensor conversions; physical sensor calibration, device upload, and field validation have not been verified.

## Work remaining

### 1. Seed synthetic demo readings into MongoDB

- [x] Confirm the source CSV exists at `ml/datasets/water_quality_dataset.csv` and contains 50,000 rows: 10,000 each labelled Excellent, Good, Moderate, Poor, and Dangerous.
- [x] Decision: load the existing CSV into MongoDB so the demo can display historical readings. The CSV remains the training/evaluation source; do not generate another copy.
- [x] Create an idempotent importer for the existing CSV.
- [x] Store imported samples separately in `synthetic_demo`, preserving labels and marking every record synthetic.
- [x] Add a synthetic sensor ID/timeline and verify 50,000 records with 10,000 per class. Never present these records as field measurements.

### 2. Connect telemetry routes to MongoDB

- [x] Use the database provider in `POST /api/v1/sensor/upload` to persist readings.
- [x] Implement latest-reading and paginated history queries against telemetry, filtered by sensor ID and ordered by timestamp.
- [x] Add sensor/timestamp and request-id indexes; history limits are validated.
- [ ] Verify real uploaded readings remain available after backend restarts.
- [x] Surface database failures and expose health/readiness checks; do not report an offline backend as connected.

### 3. Use one prediction contract end to end

- [x] Route prediction and history enrichment through the backend prediction service.
- [x] Return structured prediction/history fields and remove fabricated values from the live history path.
- [x] Keep offline simulation explicit and visibly marked as simulated.
- [ ] Add automated tests for validation, mapping, WQI output, and API response fields. A backend model-backed history smoke test has been run, but it is not a substitute for a test suite.

### 4. Complete authentication

- [x] Connect registration/login to MongoDB, enforce unique email addresses, and store password hashes.
- [x] Authenticate against stored users and issue/validate JWTs on protected routes.
- [x] Connect login/register forms to the API and use token-backed protected-route checks and logout.
- [x] Exercise register/login/logout and signed-out token rejection against the running API.
- [x] Remove the unsupported “Remember me” and “Forgot password?” controls until their backend flows exist.

### 5. Connect live device data to the UI

- [ ] Verify the ESP32 sends readings to the upload endpoint using the agreed schema and units.
- [x] Add live and synthetic-demo modes backed by the latest/history endpoints.
- [x] Surface live API failures in dashboard, sensor, history, analytics, alerts, prediction, and report flows; do not replace them with plausible-looking readings.
- [ ] Test with real probes and document calibration procedure, sensor IDs, units, and timestamp handling.

### 6. Verify and prepare the deployment

- [ ] Add automated tests for database persistence, authentication, and prediction API integration. The CSV import was executed twice and remained at 50,000 rows.
- [ ] Run an end-to-end check covering upload/read/predict, auth, and persistence after restart.
- [ ] Add server-side report generation/persistence; the current frontend report history is browser-local.
- [ ] Add production configuration for credentials, MongoDB authentication, restricted CORS, HTTPS, backups, and service health checks before exposing the service publicly.
- [x] Update setup documentation to distinguish synthetic training/demo data from measured real-world data and validation.
- [ ] Update the paper documentation with the same distinction and cite any real-world validation only after it has been performed.

## Completion criteria

- MongoDB is reachable and the API demonstrably writes and reads telemetry.
- Synthetic data, if seeded, is clearly marked and does not masquerade as real sensor data.
- Live predictions come from the backend's selected model/service and return the documented response without client-side fabricated values.
- Registration, login, token validation, logout, and protected routes work with persisted users.
- ESP32 readings are visible through the live UI, with sensor errors reported rather than hidden.
- Automated integration checks pass; any claims of real-world model performance are supported by separate measured-sample validation.

## Rough effort

For a local demonstration using MongoDB and synthetic data, budget roughly **3-6 focused development days**, depending on how much of the existing UI must be adapted. Real hardware calibration, field-data collection, deployment hardening, and real-world model validation are additional work and cannot be estimated reliably until the target hardware and deployment environment are confirmed.

## Relevant implementation files

- [Docker Compose](./docker-compose.yml)
- [Database providers](./backend/app/services/database/)
- [Sensor API](./backend/app/api/v1/sensor/endpoints.py)
- [Authentication API](./backend/app/api/v1/auth/endpoints.py)
- [Prediction API](./backend/app/api/v1/prediction/endpoints.py)
- [Prediction service](./backend/app/services/prediction/prediction_service.py)
- [Dataset generator](./ml/generate_dataset.py)
- [Model training pipeline](./ml/train_model.py)
- [Login page](./frontend/src/pages/Login.tsx)
- [Registration page](./frontend/src/pages/Register.tsx)
- [Protected route](./frontend/src/layout/ProtectedRoute.tsx)
