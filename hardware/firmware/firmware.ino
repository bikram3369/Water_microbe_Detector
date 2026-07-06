/**
 * PathoWatch AI - ESP32 Telemetry Firmware (Placeholder)
 * Connects to local Wi-Fi, samples pH, TDS, Temperature, and Turbidity,
 * and sends data over HTTP POST in JSON format.
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// Wi-Fi Credentials
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Server API Endpoint
const char* serverEndpoint = "http://your-backend-ip:8000/api/v1/sensor/upload";

// Pin Configurations
const int PH_PIN = 34;
const int TDS_PIN = 35;
const int TURBIDITY_PIN = 32;
const int TEMP_PIN = 4;

// Sampling Interval (e.g., every 10 seconds)
const unsigned long interval = 10000;
unsigned long lastExecutionTime = 0;

void setup() {
  Serial.begin(115200);
  
  // Connect to Wi-Fi
  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("");
  Serial.println("WiFi connected!");
  Serial.print("IP Address: ");
  Serial.println(WiFi.localIP());
}

void loop() {
  unsigned long currentTime = millis();
  
  if (currentTime - lastExecutionTime >= interval) {
    lastExecutionTime = currentTime;
    
    if (WiFi.status() == WL_CONNECTED) {
      // 1. Read Sensor Values (Simulated raw reading & translation)
      float rawPh = analogRead(PH_PIN);
      float ph = (rawPh / 4095.0) * 14.0; // Simplistic voltage to pH conversion
      
      float rawTds = analogRead(TDS_PIN);
      float tds = (rawTds / 4095.0) * 1000.0; // TDS approximation
      
      float rawTurbidity = analogRead(TURBIDITY_PIN);
      float turbidity = (rawTurbidity / 4095.0) * 10.0; // Turbidity index
      
      // Temperature (typically DS18B20 reading)
      float temperature = 25.0; // Placeholder constant
      
      Serial.printf("Telemetry sampled - pH: %.2f, TDS: %.2f ppm, Temp: %.2f C, Turbidity: %.2f NTU\n", 
                    ph, tds, temperature, turbidity);

      // 2. Prepare HTTP Client & JSON Payload
      HTTPClient http;
      http.begin(serverEndpoint);
      http.addHeader("Content-Type", "application/json");

      // Dynamic JSON allocation
      StaticJsonDocument<200> doc;
      doc["ph"] = ph;
      doc["tds"] = tds;
      doc["temperature"] = temperature;
      doc["turbidity"] = turbidity;
      doc["sensor_id"] = "esp32_device_001";

      String requestBody;
      serializeJson(doc, requestBody);

      // 3. Post to Server
      int httpResponseCode = http.POST(requestBody);
      
      if (httpResponseCode > 0) {
        String response = http.getString();
        Serial.print("HTTP Response code: ");
        Serial.println(httpResponseCode);
        Serial.print("Response: ");
        Serial.println(response);
      } else {
        Serial.print("Error sending POST: ");
        Serial.println(httpResponseCode);
      }
      
      http.end();
    } else {
      Serial.println("WiFi Disconnected. Reconnecting...");
      WiFi.disconnect();
      WiFi.reconnect();
    }
  }
}
