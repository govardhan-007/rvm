import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRVM } from '../context/RVMContext';
import { rvmService } from '../services/rvmService';
import { APIHandler } from '../services/apiHandler';

function QRScanScreen() {
  const navigate = useNavigate();
  const { dispatch } = useRVM();
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const apiHandler = new APIHandler(3, 1000);

  useEffect(() => {
    let scanData = '';
    let lastKeyTime = 0;
    const scanThreshold = 50;

    const handleKeyDown = async (event) => {
      if (isProcessing) return; // Prevent multiple scans during processing
      
      const currentTime = new Date().getTime();
      if (currentTime - lastKeyTime > scanThreshold) {
        scanData = '';
      }
      scanData += event.key;
      lastKeyTime = currentTime;

      if (event.key === 'Enter') {
        const qrCode = scanData.replace('Enter', '');
        await handleQRScan(qrCode);
        scanData = '';
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isProcessing]);

  const handleQRScan = async (sessionCode) => {
    if (!sessionCode || sessionCode.length < 8) {
      setError('Invalid QR code format');
      return;
    }
    
    setIsProcessing(true);
    setIsScanning(true);
    setError(null);

    try {
      // Step 1: Validate QR Code with retry mechanism
      const validationResult = await apiHandler.executeWithRetry(
        () => rvmService.validateQR(sessionCode),
        'QR Code Validation'
      );

      if (!validationResult.success) {
        setError(validationResult.error);
        return;
      }

      const response = validationResult.data;
      
      if (response.success) {
        // Step 2: Set user in context
        dispatch({ 
          type: 'SET_USER', 
          payload: {
            userId: response.data.user_id,
            userType: response.data.user_type,
            sessionId: response.data.session_id
          }
        });

        // Step 3: Wait before navigation (ensure state is updated)
        await apiHandler.delay(500);
        
        // Step 4: Navigate based on user type
        if (response.data.user_type === 'member') {
          navigate('/member-items');
        } else {
          navigate('/guest-welcome');
        }
      } else {
        setError('Invalid QR code - Please try again');
      }
      
    } catch (error) {
      console.error('QR scan process failed:', error);
      setError('QR code authentication failed - Please try again');
    } finally {
      setIsScanning(false);
      setIsProcessing(false);
    }
  };

  const handleBack = () => {
    if (!isProcessing) {
      navigate('/');
    }
  };

  const handleTestQR = () => {
    if (!isProcessing) {
      handleQRScan('123456789012');
    }
  };

  return (
    <div style={{
      height: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '40px',
        maxWidth: '600px',
        width: '90%',
        textAlign: 'center',
        boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
        position: 'relative'
      }}>
        {/* Loading Overlay */}
        {isProcessing && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(255,255,255,0.9)',
            borderRadius: '20px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 10
          }}>
            <div style={{
              width: '50px',
              height: '50px',
              border: '4px solid #f3f3f3',
              borderTop: '4px solid #4CAF50',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              marginBottom: '20px'
            }}></div>
            <div style={{ fontSize: '18px', color: '#333' }}>
              Processing QR code...
            </div>
          </div>
        )}

        {/* Header */}
        <div style={{
          background: '#2c5aa0',
          color: 'white',
          padding: '15px',
          borderRadius: '10px',
          margin: '-40px -40px 30px -40px',
          fontSize: '18px',
          fontWeight: 'bold',
          lineHeight: '1.3'
        }}>
          Members, please scan your QR code<br/>
          for authentication
        </div>

        {/* Phone Icon */}
        <div style={{
          fontSize: '80px',
          marginBottom: '20px'
        }}>
          📱
        </div>

        {/* Instructions */}
        <div style={{
          fontSize: '16px',
          color: '#666',
          marginBottom: '30px',
          lineHeight: '1.4'
        }}>
          Please check the instructions on the collection box for<br/>
          the scanning location.
        </div>

        {/* Scanning Status */}
        {isScanning && !error && (
          <div style={{
            background: '#2c5aa0',
            color: 'white',
            padding: '15px',
            borderRadius: '10px',
            margin: '20px 0',
            fontSize: '16px'
          }}>
            ...Scanning in progress...
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div style={{
            background: '#f8d7da',
            color: '#721c24',
            padding: '15px',
            borderRadius: '10px',
            margin: '20px 0',
            fontSize: '16px',
            border: '1px solid #f5c6cb'
          }}>
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* Buttons */}
        <div style={{
          display: 'flex',
          gap: '20px',
          justifyContent: 'center',
          marginBottom: '40px'
        }}>
          <button 
            onClick={handleBack}
            disabled={isProcessing}
            style={{
              background: isProcessing ? '#ccc' : '#ddd',
              color: isProcessing ? '#888' : '#333',
              border: 'none',
              borderRadius: '15px',
              padding: '15px 30px',
              fontSize: '18px',
              cursor: isProcessing ? 'not-allowed' : 'pointer',
              minWidth: '100px'
            }}
          >
            Return
          </button>
          <button 
            onClick={handleTestQR}
            disabled={isProcessing}
            style={{
              background: isProcessing ? '#ccc' : '#4CAF50',
              color: 'white',
              border: 'none',
              borderRadius: '15px',
              padding: '15px 30px',
              fontSize: '18px',
              cursor: isProcessing ? 'not-allowed' : 'pointer',
              minWidth: '120px'
            }}
          >
            {isProcessing ? 'Processing...' : 'Authenticate'}
          </button>
        </div>

        {/* Bottom Logo Area */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '20px',
          marginTop: '30px'
        }}>
          <div style={{
            fontSize: '24px',
            fontWeight: 'bold',
            color: '#2c5aa0'
          }}>
            ReBit BOX
          </div>
          <div style={{
            width: '60px',
            height: '60px',
            background: 'linear-gradient(45deg, #4CAF50, #45a049)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '24px'
          }}>
            ♻️
          </div>
        </div>

        <div style={{
          fontSize: '14px',
          color: '#888',
          marginTop: '20px',
          lineHeight: '1.3'
        }}>
          Collect recyclable<br/>
          resources for recycling.<br/>
          Earn points.
        </div>

        {/* CSS Animation */}
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    </div>
  );
}

export default QRScanScreen;
