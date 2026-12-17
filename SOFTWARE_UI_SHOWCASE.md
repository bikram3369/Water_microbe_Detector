# PathoWatch AI — Software and UI Showcase

## Project overview

PathoWatch AI is a browser-based water-quality monitoring and analysis prototype. Its interface displays water-sensor measurements, water-quality classifications, a Water Quality Index (WQI), alerts, trend analysis, and reports. The intended hardware workflow uses an ESP32 to collect probe readings and send JSON data to a backend over Wi-Fi using HTTP.

This document describes the current codebase for a software/UI showcase. It is a technical summary, not a patentability opinion or a claim that every described integration is production-ready.

## Technology and architecture

### Languages and application frameworks

- **TypeScript and JavaScript** for the browser-based frontend.
- **React 19** for the single-page user interface and **React Router** for navigation.
- **Python 3.12** for the backend API and machine-learning utilities.
- **FastAPI** for the backend REST API; **Uvicorn** runs the ASGI application.
- **C++ with the Arduino ESP32 framework** for the microcontroller firmware.

### Frontend packages and tools

- **Build and styling:** Vite, Tailwind CSS, PostCSS, and Autoprefixer.
- **Data visualizations:** Chart.js and react-chartjs-2.
- **API and query state:** Axios and TanStack React Query.
- **Routing and forms:** React Router DOM and React Hook Form.
- **Motion and icons:** Framer Motion, Lucide React, Heroicons, and React Icons.
- **Utilities:** clsx and tailwind-merge.
- **Development and validation:** TypeScript, ESLint, typescript-eslint, the Vite React plugin, and React Hooks / React Refresh ESLint plugins.

### Backend and machine-learning packages

- **API and validation:** FastAPI, Uvicorn, Pydantic, pydantic-settings, email-validator, and python-multipart.
- **Database/connectors:** Motor for asynchronous MongoDB access; Firebase Admin SDK/Firestore adapter code is also present. MongoDB 6 is the database configured in Docker Compose. SQLAlchemy is listed as a dependency but is not the active database engine in the current sensor API workflow.
- **Security utilities:** PyJWT and Passlib with bcrypt are included in backend code/dependencies. The frontend demo login is not connected to this backend authentication flow.
- **Machine learning and data processing:** scikit-learn (including Random Forest), NumPy, pandas, Joblib, and Matplotlib.
- **Other backend utilities:** HTTPX and python-dotenv.

### Hardware, communications, and data

- **Target board:** ESP32 using Arduino-style C++ firmware.
- **Firmware libraries:** `WiFi.h`, `HTTPClient.h`, and ArduinoJson.
- **Target sensor inputs:** analog pH, TDS, and turbidity channels, plus a temperature channel intended for a DS18B20 sensor.
- **Device-to-server transport:** Wi-Fi followed by HTTP POST with a JSON payload to the FastAPI REST API. The firmware sample interval is configured as 10 seconds.
- **Data fields:** pH, TDS (ppm), temperature (°C), turbidity (NTU), sensor ID, and timestamp.
- **Model input:** pH, TDS, temperature, and turbidity; a trained scikit-learn model is loaded from Joblib files when available, with a rule-based fallback path in the inference code.

### Build and deployment

- **Docker Compose** defines the MongoDB, FastAPI backend, and frontend services.
- **Backend container:** Python 3.12 slim image.
- **Frontend container:** Node.js 20 Alpine build stage and Nginx Alpine static web server.
- **Browser storage and exports:** localStorage is used for some demo settings and reports; browser Blob/download and print APIs support CSV/JSON exports and printing.

The repository does **not** use Flutter, Blynk, or MQTT. Firebase-related configuration and adapter code are present, but Firebase is not the database selected by the supplied Docker Compose setup. Some listed packages and backend services are integration-ready rather than fully connected to every screen.

### Hardware implementation status

The firmware file is marked as a placeholder: it currently uses simplified analog-to-value conversions, and temperature is a fixed example value rather than a live DS18B20 reading. Connect and test the intended probes and temperature sensor before presenting these as validated physical measurements.

## Data flow and analysis

The intended end-to-end flow is:

1. The sensor node measures pH, total dissolved solids (TDS), temperature, and turbidity.
2. ESP32 firmware formats readings as JSON and sends them to a FastAPI HTTP endpoint.
3. The application evaluates the measurements using a water-quality classifier and WQI logic, and can display anomaly reasons, health-risk information, and treatment recommendations.
4. The web interface presents the values, classifications, charts, alert information, and history/report views to an operator.

The frontend supports **Simulation** and **Live ESP32** input modes. Simulation is the default and generates changing sample telemetry in the browser, allowing the interface to be demonstrated without a connected sensor. The Settings page offers a live mode that checks the backend before switching.

## Main screens and visible functions

### Home

- Introduces the monitoring system and links to the dashboard.
- Shows sample water parameters and system-feature summaries.
- The displayed home-page readings are explicitly simulated.

### Water Quality Dashboard

- Shows pH, TDS, temperature, and turbidity cards with status indicators and last-update time.
- Provides time-series charts and parameter selection.
- Displays a WQI gauge and classification, prediction confidence, system diagnostics, active threshold notices, activity timeline, potential health-risk information, and recommendations.
- Includes a manual refresh/sync control.

### Sensors Telemetry

- Shows sensor overview and detail panels, reading history, threshold reference, and sensor/system status.
- Includes a calibration area and telemetry timeline.
- The current calibration controls are demonstrator controls; they do not remotely change physical ESP32 calibration.

### AI Predictions

- Accepts manually entered pH, TDS, temperature, and turbidity values.
- Displays the resulting classification, confidence, recommendations, and risk information.
- Keeps a short prediction history for the current page session.

### Alerts Center

- Displays live alert feed, summary statistics, alert details, and alert history.
- Provides acknowledge, resolve, reopen, and delete actions in the interface.
- Includes notification preference controls. The presence of these controls does not mean email, SMS, or push delivery is integrated.

### Telemetry History

- Displays readings in a sortable, searchable, filterable table or a timeline.
- Supports date, status, water-quality, and WQI filtering, pagination, and a reading-details panel.
- Exports the filtered records to CSV or JSON and provides a print action.

### Analytics Center

- Presents overview statistics, trends, prediction distribution, sensor correlation, timelines, environmental-event views, performance information, and generated insights.
- Supports CSV, JSON, and print actions.

### Reports & Audits

- Generates and previews reports containing sensor readings, prediction output, summary statistics, and system status.
- Lists saved reports with search, filters, sorting, pagination, preview, deletion, and CSV export.

### Admin Terminal

- Displays hardware and system diagnostic cards, calibration fields, and a log-stream interface with source filters and pause/clear controls.
- The ESP32 values and generated logs can be simulated; they should not be represented as verified device telemetry unless a physical device has been connected and tested.

### Settings

- Offers light/dark/system appearance settings, simulation/live input mode, threshold fields, and simulation options.
- Replay mode is shown as disabled.

### Login and registration

- Login and registration screens are present as interface prototypes.
- In the current code, login creates a demonstration token in browser storage, registration does not submit account details to the API, and route protection is bypassed for the prototype. These screens should **not** be described as production authentication or access control.

## Current prototype limitations to disclose

The repository contains working UI flows and API/model components, but some integrations remain demonstrative:

- Simulation mode is the default and uses generated readings.
- The FastAPI sensor `/latest` and `/history` handlers currently return sample data. The `/upload` handler currently returns a placeholder ID and does not persist the submitted reading.
- MongoDB is included in the Docker setup, but the current sensor endpoints do not store telemetry in it.
- The login/register UI is not connected to backend account authentication.
- Calibration values are saved in browser local storage; the “Sync” control does not send calibration settings to the ESP32.
- Alert notification preference controls do not establish external email, SMS, or push notification delivery.
- There is no “Clean Sensor” action or hardware-cleaning actuator control in the current UI.
- Replay mode is disabled and does not provide playback.

Before describing these functions as implemented product capabilities in a patent application, verify the final system with the actual sensor hardware and replace or complete the stubbed API, persistence, authentication, and device-control paths as needed.

## Suggested screenshots for the showcase

Capture screenshots from the running application with identifying information and any sensitive values removed:

1. Home page overview.
2. Dashboard showing the four sensor cards, WQI/classification, and charts.
3. AI Predictions screen with a representative input and output.
4. Alerts Center showing an example alert and its details.
5. Telemetry History showing filters and CSV/JSON export controls.
6. Analytics or Reports screen showing a chart/report preview.
7. Sensors or Settings screen showing the selected simulation/live mode.

Label screenshots as **simulation/demo** when the values are generated. Do not use a screenshot of a simulated screen to imply that a physical ESP32 was connected or that a real sensor cleaning operation occurred.
