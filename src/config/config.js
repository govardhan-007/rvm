export const config = {
  machineId: process.env.REACT_APP_MACHINE_ID || 'RVM_JAPAN_001',
  backendUrl: process.env.REACT_APP_BACKEND_URL || 'https://your-backend.com',
  hardwareUrl: process.env.REACT_APP_HARDWARE_URL || 'http://localhost:8081',
  websocketUrl: process.env.REACT_APP_WEBSOCKET_URL || 'ws://localhost:8081/websocket/qazwsx1234',
  language: process.env.REACT_APP_LANGUAGE || 'ja',
  apiTimeout: 10000,
  retryAttempts: 3
};