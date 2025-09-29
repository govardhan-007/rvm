export class APIHandler {
  constructor(maxRetries = 3, retryDelay = 1000) {
    this.maxRetries = maxRetries;
    this.retryDelay = retryDelay;
  }

  async executeWithRetry(apiCall, operationName = 'API Call') {
    let lastError;
    
    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        console.log(`${operationName} - Attempt ${attempt}/${this.maxRetries}`);
        const result = await apiCall();
        console.log(`${operationName} - Success on attempt ${attempt}`);
        return { success: true, data: result };
      } catch (error) {
        lastError = error;
        console.error(`${operationName} - Failed on attempt ${attempt}:`, error.message);
        
        if (attempt < this.maxRetries) {
          const delay = this.retryDelay * attempt; // Exponential backoff
          console.log(`Retrying in ${delay}ms...`);
          await this.delay(delay);
        }
      }
    }
    
    return { 
      success: false, 
      error: this.formatError(lastError, operationName),
      retryCount: this.maxRetries
    };
  }

  formatError(error, operationName) {
    if (error.code === 'ECONNABORTED') {
      return `${operationName} timeout - Please check connection`;
    } else if (error.response) {
      return `${operationName} failed - Server error (${error.response.status})`;
    } else if (error.request) {
      return `${operationName} failed - Network connection error`;
    } else {
      return `${operationName} failed - ${error.message}`;
    }
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}