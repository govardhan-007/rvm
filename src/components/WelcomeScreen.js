import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useRVM } from '../context/RVMContext';

function WelcomeScreen() {
  const navigate = useNavigate();
  const { dispatch } = useRVM();

  const handleMemberClick = () => {
    dispatch({ type: 'RESET_SESSION' });
    navigate('/qr-scan');
  };

  const handleGuestClick = () => {
    dispatch({ type: 'RESET_SESSION' });
    navigate('/guest-welcome');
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
          fontSize: '24px',
          fontWeight: 'bold'
        }}>
          ReBit BOX
        </div>

        {/* Main Logo */}
        <div style={{
          fontSize: '48px',
          fontWeight: 'bold',
          color: '#2c5aa0',
          marginBottom: '30px'
        }}>
          ReBit BOX
        </div>

        {/* Question */}
        <div style={{
          fontSize: '20px',
          color: '#333',
          marginBottom: '40px'
        }}>
          Are you a ReBit app member?
        </div>

        {/* Buttons */}
        <div style={{
          display: 'flex',
          gap: '20px',
          justifyContent: 'center',
          marginBottom: '40px'
        }}>
          <button 
            onClick={handleMemberClick}
            style={{
              background: '#4CAF50',
              color: 'white',
              border: 'none',
              borderRadius: '15px',
              padding: '20px 40px',
              fontSize: '24px',
              cursor: 'pointer',
              minWidth: '120px',
              fontWeight: 'bold'
            }}
          >
            Yes
          </button>
          <button 
            onClick={handleGuestClick}
            style={{
              background: '#ddd',
              color: '#333',
              border: 'none',
              borderRadius: '15px',
              padding: '20px 40px',
              fontSize: '24px',
              cursor: 'pointer',
              minWidth: '120px',
              fontWeight: 'bold'
            }}
          >
            No
          </button>
        </div>

        {/* Bottom Text */}
        <div style={{
          fontSize: '16px',
          color: '#888',
          lineHeight: '1.4'
        }}>
          Collect and<br/>
          recycle recyclable waste<br/>
          and earn points.
        </div>
      </div>
    </div>
  );
}

export default WelcomeScreen;