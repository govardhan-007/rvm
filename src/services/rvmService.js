import axios from 'axios';
import { config } from '../config/config';

class RVMService {
  constructor() {
    this.websocket = null;
    this.dispatch = null;
    this.isConnected = false;
  }

  // WebSocket Connection Management
  connect(dispatch) {
    this.dispatch = dispatch;
    try {
      this.websocket = new WebSocket(config.websocketUrl);
      
      this.websocket.onopen = () => {
        console.log('WebSocket connected to RVM hardware');
        this.isConnected = true;
        dispatch({ type: 'SET_WEBSOCKET_STATUS', payload: true });
      };

      this.websocket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleWebSocketMessage(data);
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };

      this.websocket.onclose = () => {
        console.log('WebSocket disconnected');
        this.isConnected = false;
        dispatch({ type: 'SET_WEBSOCKET_STATUS', payload: false });
        
        // Auto-reconnect after 5 seconds
        setTimeout(() => {
          if (!this.isConnected) {
            this.connect(dispatch);
          }
        }, 5000);
      };

      this.websocket.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.isConnected = false;
        dispatch({ type: 'SET_WEBSOCKET_STATUS', payload: false });
      };
    } catch (error) {
      console.error('Failed to connect WebSocket:', error);
    }
  }

  disconnect() {
    if (this.websocket) {
      this.websocket.close();
      this.websocket = null;
      this.isConnected = false;
    }
  }

  handleWebSocketMessage(data) {
    const { function: eventType, data: eventData } = data;
    
    console.log('WebSocket event received:', eventType, eventData);
    
    switch (eventType) {
      case 'qrcode':
        console.log('QR Code scanned:', eventData);
        // Handle QR code data if needed
        break;
        
      case '06': // Weight measurement
        console.log('Weight measurement received:', eventData);
        // Handle weight data
        break;
        
      case 'aiPhoto': // AI detection result
        console.log('AI detection result:', eventData);
        // Handle AI analysis result
        break;
        
      case '03': // Device error/status
        console.log('Device status/error:', eventData);
        if (this.dispatch) {
          this.dispatch({ type: 'SET_SYSTEM_STATUS', payload: 'error' });
        }
        break;
        
      case 'deviceStatus': // Bin status
        console.log('Bin status update:', eventData);
        break;
        
      default:
        console.log('Unknown WebSocket event:', eventType, eventData);
    }
  }

  // Backend API Calls
async validateQR(sessionCode) {
  try {
    const response = await axios.post(`${config.backendUrl}/api/rvm/validate-qr`, {
      sessionCode
    }, {
      timeout: config.apiTimeout,
      headers: {
        'Content-Type': 'application/json',
        'X-Machine-ID': config.machineId
      }
    });
    
    // Return the data directly - backend already sends the right structure
    return {
      valid: response.data.valid,
      userType: response.data.user_type,
      userId: response.data.user_id,
      sessionId: response.data.session_id
    };
  } catch (error) {
    console.error('QR validation failed:', error);
    throw this.handleApiError(error);
  }
}

  async recordTransaction(transactionData) {
    try {
      const response = await axios.post(`${config.backendUrl}/api/transactions/create`, {
        ...transactionData,
        machineId: config.machineId,
        timestamp: new Date().toISOString()
      }, {
        timeout: config.apiTimeout,
        headers: {
          'Content-Type': 'application/json',
          'X-Machine-ID': config.machineId
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Transaction recording failed:', error);
      throw this.handleApiError(error);
    }
  }

  async generateGuestQR(sessionData) {
    try {
      const response = await axios.post(`${config.backendUrl}/api/rvm/generate-guest-qr`, {
        machineId: config.machineId,
        pointsEarned: sessionData.totalPoints,
        itemsSummary: sessionData.items,
        timestamp: new Date().toISOString()
      }, {
        timeout: config.apiTimeout,
        headers: {
          'Content-Type': 'application/json',
          'X-Machine-ID': config.machineId
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Guest QR generation failed:', error);
      throw this.handleApiError(error);
    }
  }

  // RVM Hardware API Calls
  async openGate() {
    return this.makeHardwareCall('/system/serial/motorSelect', {
      moduleId: "05",
      motorId: "01", 
      type: "03",
      deviceType: 1
    });
  }

  async closeGate() {
    return this.makeHardwareCall('/system/serial/motorSelect', {
      moduleId: "05",
      motorId: "01",
      type: "00",
      deviceType: 1
    });
  }

  async moveToDetection() {
    return this.makeHardwareCall('/system/serial/motorSelect', {
      moduleId: "05",
      motorId: "02",
      type: "02", 
      deviceType: 1
    });
  }

  async moveToCollectionBin() {
    return this.makeHardwareCall('/system/serial/motorSelect', {
      moduleId: "05",
      motorId: "03",
      type: "03",
      deviceType: 1
    });
  }

  async getWeight() {
    return this.makeHardwareCall('/system/serial/getWeight', {
      moduleId: "06",
      type: "00"
    });
  }

  async takePhoto() {
    return this.makeHardwareCall('/system/camera/process', {});
  }

  async positionStepper(materialType) {
    const positions = {
      plastic: "03",
      metal: "02", 
      aluminum: "02",
      init: "00"
    };
    
    return this.makeHardwareCall('/system/serial/stepMotorSelect', {
      moduleId: "0F",
      type: positions[materialType] || "00",
      deviceType: 1
    });
  }

  async startCompactor() {
    return this.makeHardwareCall('/system/serial/motorSelect', {
      moduleId: "05",
      motorId: "04",
      type: "01",
      deviceType: 1
    });
  }

  async stopCompactor() {
    return this.makeHardwareCall('/system/serial/motorSelect', {
      moduleId: "05",
      motorId: "04", 
      type: "00",
      deviceType: 1
    });
  }

  async resetMotors() {
    return this.makeHardwareCall('/system/serial/motorSelect', {
      moduleId: "05",
      motorId: "02",
      type: "00",
      deviceType: 1
    });
  }

  async getModuleAddress() {
    return this.makeHardwareCall('/system/serial/getModuleId', {});
  }

  // Generic hardware API call method
  async makeHardwareCall(endpoint, data) {
    try {
      const response = await axios.post(`${config.hardwareUrl}${endpoint}`, data, {
        timeout: config.apiTimeout,
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      console.log(`Hardware API call successful: ${endpoint}`, response.data);
      return response.data;
    } catch (error) {
      console.error(`Hardware API call failed: ${endpoint}`, error);
      throw this.handleApiError(error);
    }
  }

  // Error handling
  handleApiError(error) {
    if (error.code === 'ECONNABORTED') {
      return new Error('Request timeout - please try again');
    } else if (error.response) {
      return new Error(`Server error: ${error.response.status}`);
    } else if (error.request) {
      return new Error('Network error - please check connection');
    } else {
      return new Error('Request failed - please try again');
    }
  }

  // Utility methods
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  calculatePoints(materialType, weight) {
    const rates = {
      plastic: 0.5,
      metal: 0.8,
      aluminum: 0.8,
      steel: 0.7,
      bottles: 0.5
    };
    
    const rate = rates[materialType] || 0.5;
    return Math.max(1, Math.round(weight * rate));
  }

  // Complete item processing workflow (simplified for testing)
  async processItemSimulated(materialType = 'plastic') {
    try {
      if (this.dispatch) {
        this.dispatch({ type: 'SET_PROCESSING', payload: true });
      }

      // Simulate processing steps with delays
      console.log('Starting item processing simulation...');
      
      await this.delay(1000);
      console.log('Opening gate...');
      
      await this.delay(2000);
      console.log('Waiting for item insertion...');
      
      await this.delay(1000);
      console.log('Closing gate...');
      
      await this.delay(2000);
      console.log('Moving to detection...');
      
      const weight = Math.floor(Math.random() * 50) + 10;
      console.log('Weight measured:', weight);
      
      await this.delay(2000);
      console.log('Taking photo...');
      
      await this.delay(3000);
      console.log('AI analysis complete:', materialType);
      
      await this.delay(2000);
      console.log('Positioning stepper...');
      
      await this.delay(2000);
      console.log('Moving to collection...');
      
      await this.delay(2000);
      console.log('Compacting...');
      
      const points = this.calculatePoints(materialType, weight);
      
      if (this.dispatch) {
        this.dispatch({ type: 'SET_PROCESSING', payload: false });
      }
      
      return { 
        success: true, 
        materialType, 
        weight, 
        points,
        aiConfidence: Math.floor(Math.random() * 20) + 80
      };
      
    } catch (error) {
      if (this.dispatch) {
        this.dispatch({ type: 'SET_PROCESSING', payload: false });
      }
      throw error;
    }
  }
}

// Create and export singleton instance
export const rvmService = new RVMService();