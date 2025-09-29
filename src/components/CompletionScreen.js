import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useRVM } from '../context/RVMContext';
import { rvmService } from '../services/rvmService';

function CompletionScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const { state, dispatch } = useRVM();
  const [qrCode, setQrCode] = useState(null);
  const [isGeneratingQR, setIsGeneratingQR] = useState(false);
  const [error, setError] = useState(null);

  const { materialType, weight, points, aiConfidence, userType } = location.state || {};

  useEffect(() => {
    if (userType === 'guest') {
      generateGuestQR();
    }
  }, [userType]);

  const generateGuestQR = async () => {
    setIsGeneratingQR(true);
    setError(null);
    
    try {
      const response = await rvmService.generateGuestQR(state.sessionData);
      setQrCode(response.data.qrCodeImage);
    } catch (error) {
      console.error('Failed to generate guest QR:', error);
      setError('QR code generation failed');
    } finally {
      setIsGeneratingQR(false);
    }
  };

  const handleContinue = () => {
    if (userType === 'member') {
      navigate('/member-items');
    } else {
      navigate('/');
    }
  };

  const handleFinish = () => {
    dispatch({ type: 'RESET_SESSION' });
    navigate('/');
  };

  const handleBack = () => {
    if (userType === 'member') {
      navigate('/member-items');
    } else {
      navigate('/guest-welcome');
    }
  };

  const getMaterialIcon = (type) => {
    const icons = {
      plastic: '🍶',
      metal: '🥤',
      aluminum: '🥤', 
      steel: '🥫',
      bottles: '🍶'
    };
    return icons[type] || '♻️';
  };

  const getMaterialName = (type) => {
    const names = {
      plastic: 'PET Bottle',
      metal: 'Aluminum can',
      aluminum: 'Aluminum can',
      steel: 'Steel can', 
      bottles: 'PET Bottle'
    };
    return names[type] || 'Recyclable item';
  };

  // Member completion screen
  if (userType === 'member') {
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
          boxShadow: '0 20px 60px rgba(0,0,0,0.2)'
        }}>
          <div style={{
            background: '#2c5aa0',
            color: 'white',
            padding: '15px',
            borderRadius: '10px',
            margin: '-40px -40px 30px -40px',
            fontSize: '20px',
            fontWeight: 'bold'
          }}>
            Points have been successfully awarded.<br/>
            Thank you for your patronage.
          </div>
          
          {/* Points Section */}
          <div style={{
            background: '#2c5aa0',
            color: 'white',
            padding: '10px 20px',
            borderRadius: '20px',
            fontSize: '16px',
            fontWeight: 'bold',
            marginBottom: '20px',
            display: 'inline-block'
          }}>
            Number of Points
          </div>

          <div style={{
            fontSize: '72px',
            fontWeight: 'bold',
            color: '#2c5aa0',
            marginBottom: '30px'
          }}>
            {points} <span style={{ fontSize: '36px' }}>pt</span>
          </div>

          {/* Service Animation Area */}
          <div style={{
            border: '2px dashed #ddd',
            padding: '40px',
            margin: '30px 0',
            borderRadius: '15px',
            background: '#f9f9f9'
          }}>
            <div style={{ fontSize: '16px', color: '#888' }}>
              (Service Introduction Animation)<br/>
              → Developed from concept through<br/>
              planning at BM Inc.
            </div>
          </div>
          
          {/* Action Buttons */}
          <div style={{
            display: 'flex',
            gap: '15px',
            justifyContent: 'center',
            flexWrap: 'wrap'
          }}>
            <button 
              onClick={handleContinue}
              style={{
                background: '#4CAF50',
                color: 'white',
                border: 'none',
                borderRadius: '25px',
                padding: '15px 30px',
                fontSize: '18px',
                cursor: 'pointer',
                fontWeight: 'bold',
                minWidth: '120px'
              }}
            >
              Done
            </button>
            
            <button 
              onClick={handleBack}
              style={{
                background: '#ddd',
                color: '#333',
                border: 'none',
                borderRadius: '25px',
                padding: '15px 30px',
                fontSize: '18px',
                cursor: 'pointer',
                fontWeight: 'bold',
                minWidth: '100px'
              }}
            >
              Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Guest completion screen with QR code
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
        boxShadow: '0 20px 60px rgba(0,0,0,0.2)'
      }}>
        <div style={{
          background: '#2c5aa0',
          color: 'white',
          padding: '15px',
          borderRadius: '10px',
          margin: '-40px -40px 30px -40px',
          fontSize: '18px',
          fontWeight: 'bold'
        }}>
          Please scan the QR code below<br/>
          to earn your reward points for this collection.
        </div>

        {/* QR Code Display */}
        <div style={{
          background: '#f9f9f9',
          padding: '30px',
          borderRadius: '15px',
          margin: '30px 0'
        }}>
          {isGeneratingQR ? (
            <div>
              <div style={{ fontSize: '18px', color: '#666', marginBottom: '20px' }}>
                Generating QR code...
              </div>
              <div style={{ 
                width: '40px', 
                height: '40px', 
                border: '4px solid #f3f3f3',
                borderTop: '4px solid #4CAF50',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite',
                margin: '0 auto'
              }}></div>
            </div>
          ) : error ? (
            <div>
              <div style={{ color: '#f44336', marginBottom: '20px' }}>
                {error}
              </div>
              <button 
                onClick={generateGuestQR}
                style={{
                  background: '#4CAF50',
                  color: 'white',
                  border: 'none',
                  borderRadius: '15px',
                  padding: '10px 20px',
                  fontSize: '16px',
                  cursor: 'pointer'
                }}
              >
                Try Again
              </button>
            </div>
          ) : qrCode ? (
            <div>
              <img 
                src={qrCode} 
                alt="Points QR Code" 
                style={{ 
                  maxWidth: '200px', 
                  height: 'auto',
                  border: '2px solid #ddd',
                  borderRadius: '10px'
                }}
              />
              <div style={{ fontSize: '14px', color: '#666', marginTop: '15px' }}>
                Scan with your mobile app
              </div>
            </div>
          ) : (
            <div style={{ fontSize: '18px', color: '#666' }}>
              Preparing QR code...
            </div>
          )}
        </div>

        {/* Points Section */}
        <div style={{
          background: '#2c5aa0',
          color: 'white',
          padding: '10px 20px',
          borderRadius: '20px',
          fontSize: '16px',
          fontWeight: 'bold',
          marginBottom: '10px',
          display: 'inline-block'
        }}>
          Number of points
        </div>

        <div style={{
          fontSize: '48px',
          fontWeight: 'bold',
          color: '#2c5aa0',
          marginBottom: '30px'
        }}>
          {state.sessionData.totalPoints} <span style={{ fontSize: '24px' }}>pt</span>
        </div>

        {/* Service Animation Area */}
        <div style={{
          border: '2px dashed #ddd',
          padding: '30px',
          margin: '20px 0',
          borderRadius: '15px',
          background: '#f9f9f9'
        }}>
          <div style={{ fontSize: '14px', color: '#888' }}>
            (Service Introduction Animation)<br/>
            → Developed from concept through<br/>
            planning at BM Inc.
          </div>
        </div>
        
        {/* Action Buttons */}
        <div style={{
          display: 'flex',
          gap: '15px',
          justifyContent: 'center',
          flexWrap: 'wrap'
        }}>
          <button 
            onClick={() => navigate('/')}
            style={{
              background: '#ddd',
              color: '#333',
              border: 'none',
              borderRadius: '25px',
              padding: '15px 30px',
              fontSize: '18px',
              cursor: 'pointer',
              fontWeight: 'bold',
              minWidth: '150px'
            }}
          >
            Return to the beginning
          </button>
          
          <button 
            onClick={handleFinish}
            style={{
              background: '#4CAF50',
              color: 'white',
              border: 'none',
              borderRadius: '25px',
              padding: '15px 30px',
              fontSize: '18px',
              cursor: 'pointer',
              fontWeight: 'bold',
              minWidth: '100px'
            }}
          >
            Done
          </button>
        </div>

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

export default CompletionScreen;