/**
 * Configuration de l'API
 */
const getApiBaseUrl = (): string => {
  if (__DEV__) {
    // Pour émulateur Android
    // return 'http://10.0.2.2:8000';
    
    // Pour émulateur iOS ou appareil physique sur le même réseau
    return 'http://192.168.1.130:8000';
    
    // Pour localhost avec adb reverse
    // return 'http://localhost:8000';
  } else {
    return 'https://your-api-url.com';
  }
};

export const API_BASE_URL = getApiBaseUrl();
export const API_TIMEOUT = 15000; // Augmentez le timeout à 15 secondes