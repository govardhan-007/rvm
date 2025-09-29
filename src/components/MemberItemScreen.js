import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useRVM } from '../context/RVMContext';

function MemberItemScreen() {
  const navigate = useNavigate();
  const { state, dispatch } = useRVM();
  const { sessionData } = state;

  const handleInsertItem = () => {
    navigate('/processing');
  };

  const handleBack = () => {
    navigate('/');
  };

  const handleFinish = () => {
    dispatch({ type: 'RESET_SESSION' });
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
          fontSize: '16px',
          fontWeight: 'bold',
          lineHeight: '1.3'
        }}>
          Please place recyclable waste into the disposal chute.<br/>
          After placing all items, press the input completed button.
        </div>

        {/* Section Title */}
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
          Collected recyclable waste
        </div>

        {/* Item Counters */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '15px',
          marginBottom: '30px'
        }}>
          <div style={{
            background: '#f0f8ff',
            padding: '20px',
            borderRadius: '15px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '30px', marginBottom: '10px' }}>🍶</div>
            <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>PET Bottle</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#2c5aa0' }}>
              {sessionData.items.bottles}<span style={{ fontSize: '14px' }}>Piece</span>
            </div>
          </div>

          <div style={{
            background: '#f0f8ff',
            padding: '20px',
            borderRadius: '15px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '30px', marginBottom: '10px' }}>🥤</div>
            <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>Aluminum cans</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#2c5aa0' }}>
              {sessionData.items.aluminum}<span style={{ fontSize: '14px' }}>Piece</span>
            </div>
          </div>

          <div style={{
            background: '#f0f8ff',
            padding: '20px',
            borderRadius: '15px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '30px', marginBottom: '10px' }}>🥫</div>
            <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>Steel cans</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#2c5aa0' }}>
              {sessionData.items.steel}<span style={{ fontSize: '14px' }}>Piece</span>
            </div>
          </div>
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
          {sessionData.totalPoints} <span style={{ fontSize: '24px' }}>pt</span>
        </div>

        {/* Action Buttons */}
        <div style={{
          display: 'flex',
          gap: '15px',
          justifyContent: 'center',
          marginBottom: '30px',
          flexWrap: 'wrap'
        }}>
          <button 
            onClick={handleInsertItem}
            style={{
              background: '#4CAF50',
              color: 'white',
              border: 'none',
              borderRadius: '25px',
              padding: '15px 30px',
              fontSize: '18px',
              cursor: 'pointer',
              fontWeight: 'bold',
              minWidth: '150px'
            }}
          >
            Input completed
          </button>
          
          <button 
            onClick={handleFinish}
            style={{
              background: '#f44336',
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
            Finish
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

        {/* Bottom Logo Area */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '20px',
          marginTop: '20px'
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
          marginTop: '15px',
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

export default MemberItemScreen;