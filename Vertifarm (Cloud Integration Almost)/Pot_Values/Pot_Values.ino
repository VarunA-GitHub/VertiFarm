#include <WiFi.h>
#include <FirebaseESP32.h>

// WiFi credentials
#define WIFI_SSID "OPPO A54"
#define WIFI_PASSWORD "bambambole"

// Firebase credentials
#define FIREBASE_HOST "vertifarm-rvce-default-rtdb.asia-southeast1.firebasedatabase.app"
#define FIREBASE_AUTH "PJxijg7nysYRDfJEdTXqi2rWHBpZqMkgy8lJluTST"

FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig config;

int minThresholds[4] = {30, 30, 30, 30}; // Default values
int maxThresholds[4] = {70, 70, 70, 70}; // Default values

void setup() {
  Serial.begin(115200);

  // Connect to WiFi
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println(" connected!");

  // Set Firebase config
  config.host = FIREBASE_HOST;
  config.signer.tokens.legacy_token = FIREBASE_AUTH;

  // Connect to Firebase
  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);
}

void readThresholdsFromFirebase() {
  // Read min thresholds
  for (int i = 0; i < 4; i++) {
    String path = "/towers/tower_01/thresholds/min/" + String(i);
    if (Firebase.getInt(fbdo, path.c_str())) {
      minThresholds[i] = fbdo.intData();
    }
  }
  // Read max thresholds
  for (int i = 0; i < 4; i++) {
    String path = "/towers/tower_01/thresholds/max/" + String(i);
    if (Firebase.getInt(fbdo, path.c_str())) {
      maxThresholds[i] = fbdo.intData();
    }
  }
}

void loop() {
  // Read thresholds from Firebase
  readThresholdsFromFirebase();

  // Simulate sensor values
  int humidity = random(30, 90); // 30-90%
  int light = random(100, 1000); // 100-1000 lux
  int ph = random(5, 9);         // pH 5-8
  int temp = random(15, 35);     // 15-35°C
  int moisture[4];
  for (int i = 0; i < 4; i++) {
    moisture[i] = random(0, 101); // 0-100%
  }

  // Print thresholds and sensor values
  for (int i = 0; i < 4; i++) {
    Serial.print("Pot ");
    Serial.print(i + 1);
    Serial.print(" | Min: ");
    Serial.print(minThresholds[i]);
    Serial.print(" | Max: ");
    Serial.print(maxThresholds[i]);
    Serial.print(" | Moisture: ");
    Serial.println(moisture[i]);
  }
  Serial.print("Humidity: "); Serial.println(humidity);
  Serial.print("Light: "); Serial.println(light);
  Serial.print("pH: "); Serial.println(ph);
  Serial.print("Temp: "); Serial.println(temp);

  // Write sensor values to Firebase
  Firebase.setInt(fbdo, "/towers/tower_01/sensors/humidity", humidity);
  Firebase.setInt(fbdo, "/towers/tower_01/sensors/light", light);
  Firebase.setInt(fbdo, "/towers/tower_01/sensors/ph", ph);
  Firebase.setInt(fbdo, "/towers/tower_01/sensors/temp", temp);
  for (int i = 0; i < 4; i++) {
    String path = "/towers/tower_01/sensors/moisture/" + String(i);
    Firebase.setInt(fbdo, path.c_str(), moisture[i]);
  }

  Serial.println("Random sensor values and thresholds sent to Firebase!");
  Serial.println("-----------------------------");
  delay(5000); // Update every 5 seconds
} 