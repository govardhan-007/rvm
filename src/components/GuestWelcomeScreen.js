import React from 'react';
import { useNavigate } from 'react-router-dom';

function GuestWelcomeScreen() {
  const navigate = useNavigate();

  const handleInsert = () => {
    navigate('/processing');
  };

  const handleBack = () => {
    navigate('/');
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
        boxShadow: '0 20px 60px rgba(0,0,0,0.2)'
      }}>
        {/* Header */}
        <div style={{
          background: '#2c5aa0',
          color: 'white',
          padding: '15px',
          borderRadius: '10px',
          margin: '-40px -40px 30px -40px',
          fontSize: '18px',
          fontWeight: 'bold'
        }}>
          ReBit BOX
        </div>
        
        {/* Guest Icon */}
        <div style={{
          fontSize: '80px',
          marginBottom: '20px'
        }}>
          👤
        </div>
        
        {/* Main Message */}
        <div style={{
          fontSize: '24px',
          marginBottom: '20px',
          color: '#333',
          fontWeight: 'bold'
        }}>
          Guests
        </div>
        
        <div style={{
          fontSize: '18px',
          marginBottom: '20px',
          color: '#333',
          lineHeight: '1.4'
        }}>
          please start putting your recyclables<br/>
          in the bins right away.
        </div>
        
        <div style={{
          fontSize: '16px',
          color: '#666',
          marginBottom: '40px',
          lineHeight: '1.4'
        }}>
          You can earn points by placing recyclable waste in the<br/>
          designated bins.
        </div>
        
        {/* Action Buttons */}
        <div style={{
          display: 'flex',
          gap: '20px',
          justifyContent: 'center',
          marginBottom: '40px',
          flexWrap: 'wrap'
        }}>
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
            Return
          </button>
          
          <button 
            onClick={handleInsert}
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
            Input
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
      </div>
    </div>
  );
}

export default GuestWelcomeScreen;