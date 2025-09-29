import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRVM } from '../context/RVMContext';
import { rvmService } from '../services/rvmService';
import { APIHandler } from '../services/apiHandler';

function ProcessingScreen() {
  const navigate = useNavigate();
  const { state, dispatch } = useRVM();
  const [currentStep, setCurrentStep] = useState(0);
  const [processingMessage, setProcessingMessage] = useState('');
  const [progress, setProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(true);
  const [error, setError] = useState(null);
  const [canCancel, setCanCancel] = useState(true);
  const apiHandler = new APIHandler(2, 1500);

  const processingSteps = [
    { 
      key: 'gate-open', 
      message: 'Opening gate...', 
      duration: 2000,
      action: () => rvmService.openGate(),
      critical: false
    },
    { 
      key: 'wait-insert', 
      message: 'Please insert your item', 
      duration: 3000,
      action: null,
      critical: false
    },
    { 
      key: 'gate-close', 
      message: 'Closing gate...', 
      duration: 2000,
      action: () => rvmService.closeGate(),
      critical: true
    },
    { 
      key: 'move-detection', 
      message: 'Moving to detection area...', 
      duration: 3000,
      action: () => rvmService.moveToDetection(),
      critical: true
    },
    { 
      key: 'measure-weight', 
      message: 'Measuring weight...', 
      duration: 2000,
      action: () => rvmService.getWeight(),
      critical: true
    },
    { 
      key: 'take-photo', 
      message: 'Taking photo for AI analysis...', 
      duration: 2000,
      action: () => rvmService.takePhoto(),
      critical: true
    },
    { 
      key: 'ai-analysis', 
      message: 'AI analyzing material type...', 
      duration: 4000,
      action: null,
      critical: true
    },
    { 
      key: 'position-stepper', 
      message: 'Positioning sorting mechanism...', 
      duration: 2000,
      action: (materialType) => rvmService.positionStepper(materialType),
      critical: true
    },
    { 
      key: 'move-collection', 
      message: 'Moving to collection bin...', 
      duration: 3000,
      action: () => rvmService.moveToCollectionBin(),
      critical: true
    },
    { 
      key: 'compacting', 
      message: 'Compacting item...', 
      duration: 3000,
      action: async () => {
        await rvmService.startCompactor();
        await apiHandler.delay(2000);
        await rvmService.stopCompactor();
      },
      critical: true
    },
    { 
      key: 'reset-motors', 
      message: 'Resetting motors...', 
      duration: 2000,
      action: () => rvmService.resetMotors(),
      critical: false
    },
    { 
      key: 'complete', 
      message: 'Processing complete!', 
      duration: 1000,
      action: null,
      critical: false
    }
  ];

  useEffect(() => {
    startProcessing();
  }, []);

  const startProcessing = async () => {
    try {
      dispatch({ type: 'SET_PROCESSING', payload: true });
      
      let materialType = 'plastic';
      let weight = 0;
      let aiConfidence = 0;

      for (let i = 0; i < processingSteps.length; i++) {
        const step = processingSteps[i];
        
        setCurrentStep(i);
        setProcessingMessage(step.message);
        setProgress(((i + 1) / processingSteps.length) * 100);

        // Disable cancel after critical steps start
        if (step.critical && canCancel) {
          setCanCancel(false);
        }

        // Execute step action with proper error handling
        if (step.action) {
          try {
            let result;
            
            if (step.key === 'measure-weight') {
              result = await apiHandler.executeWithRetry(
                () => step.action(),
                'Weight Measurement'
              );
              
              if (result.success) {
                weight = result.data?.data || Math.floor(Math.random() * 50) + 10;
              } else {
                // Use fallback weight if sensor fails
                weight = Math.floor(Math.random() * 50) + 10;
                console.warn('Weight sensor failed, using estimated weight:', weight);
              }
            } else if (step.key === 'position-stepper') {
              result = await apiHandler.executeWithRetry(
                () => step.action(materialType),
                'Stepper Motor Positioning'
              );
            } else if (step.key === 'ai-analysis') {
              // Simulate AI analysis
              await apiHandler.delay(step.duration);
              materialType = Math.random() > 0.5 ? 'plastic' : 'metal';
              aiConfidence = Math.floor(Math.random() * 20) + 80;
            } else {
              result = await apiHandler.executeWithRetry(
                () => step.action(),
                step.key
              );
            }

            if (result && !result.success && step.critical) {
              throw new Error(result.error);
            }
            
          } catch (stepError) {
            console.error(`Critical step ${step.key} failed:`, stepError);
            if (step.critical) {
              throw stepError;
            }
            // Non-critical steps can continue
          }
        } else {
          // Wait for step duration if no action
          await apiHandler.delay(step.duration);
        }
      }

      // Calculate points and complete processing
      const points = calculatePoints(materialType, weight);

      dispatch({ 
        type: 'ADD_ITEM', 
        payload: { type: materialType === 'metal' ? 'aluminum' : 'bottles', points }
      });

      // Record transaction for members
      if (state.currentUser?.userType === 'member') {
        try {
          await apiHandler.executeWithRetry(
            () => rvmService.recordTransaction({
              userId: state.currentUser.userId,
              materialType,
              weight,
              pointsEarned: points,
              quantity: 1,
              aiConfidence,
              timestamp: new Date().toISOString()
            }),
            'Transaction Recording'
          );
        } catch (transactionError) {
          console.error('Transaction recording failed:', transactionError);
          // Continue to completion even if transaction fails
        }
      }

      dispatch({ type: 'SET_PROCESSING', payload: false });

      // Navigate to completion with delay
      await apiHandler.delay(1000);
      navigate('/completion', { 
        state: { 
          materialType, 
          weight, 
          points,
          aiConfidence,
          userType: state.currentUser?.userType || 'guest'
        }
      });

    } catch (error) {
      console.error('Processing workflow failed:', error);
      setError('Processing failed. Please contact staff for assistance.');
      setIsProcessing(false);
      dispatch({ type: 'SET_PROCESSING', payload: false });
    }
  };

  const calculatePoints = (materialType, weight) => {
    const pointRates = {
      plastic: 0.5,
      metal: 0.8,
      aluminum: 0.8,
      steel: 0.7
    };
    
    const rate = pointRates[materialType] || 0.5;
    return Math.max(1, Math.round(weight * rate));
  };

  const handleCancel = async () => {
    if (!canCancel) return;
    
    if (window.confirm('Are you sure you want to cancel processing?')) {
      try {
        // Try to stop any ongoing operations
        await rvmService.closeGate();
        await rvmService.resetMotors();
      } catch (error) {
        console.error('Error during cancel cleanup:', error);
      }
      
      dispatch({ type: 'SET_PROCESSING', payload: false });
      navigate('/');
    }
  };

  const handleRetry = () => {
    setError(null);
    setCurrentStep(0);
    setProgress(0);
    setIsProcessing(true);
    setCanCancel(true);
    startProcessing();
  };

  if (error) {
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
            background: '#f8d7da',
            color: '#721c24',
            padding: '20px',
            borderRadius: '10px',
            margin: '20px 0',
            fontSize: '18px'
          }}>
            <div style={{ fontSize: '60px', marginBottom: '20px' }}>⚠️</div>
            <strong>Processing Error</strong><br/>{error}
          </div>
          
          <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
            <button 
              onClick={() => navigate('/')}
              style={{
                background: '#ddd',
                color: '#333',
                border: 'none',
                borderRadius: '15px',
                padding: '15px 30px',
                fontSize: '18px',
                cursor: 'pointer'
              }}
            >
              Return to Start
            </button>
            <button 
              onClick={handleRetry}
              style={{
                background: '#4CAF50',
                color: 'white',
                border: 'none',
                borderRadius: '15px',
                padding: '15px 30px',
                fontSize: '18px',
                cursor: 'pointer'
              }}
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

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
          Processing Item
        </div>
        
        <div style={{ margin: '40px 0', textAlign: 'center' }}>
          <div style={{ fontSize: '24px', color: '#333', marginBottom: '30px' }}>
            {processingMessage}
          </div>
          
          {/* Progress Bar */}
          <div style={{ 
            background: '#f0f0f0', 
            borderRadius: '20px', 
            padding: '8px', 
            margin: '30px 0',
            position: 'relative'
          }}>
            <div style={{ 
              background: 'linear-gradient(90deg, #4CAF50, #45a049)', 
              height: '20px', 
              borderRadius: '12px',
              width: `${progress}%`,
              transition: 'width 0.5s ease',
              boxShadow: '0 2px 4px rgba(76, 175, 80, 0.3)'
            }}></div>
          </div>
          
          <div style={{ fontSize: '18px', color: '#666', marginBottom: '20px' }}>
            Progress: {Math.round(progress)}%
          </div>

          <div style={{ fontSize: '16px', color: '#888' }}>
            Step {currentStep + 1} of {processingSteps.length}
          </div>
          
          {/* Processing Animation */}
          <div style={{ margin: '30px 0' }}>
            <div style={{ 
              width: '60px', 
              height: '60px', 
              border: '4px solid #f3f3f3',
              borderTop: '4px solid #4CAF50',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto'
            }}></div>
          </div>
        </div>

        <div style={{ fontSize: '16px', color: '#888', textAlign: 'center' }}>
          Please wait while we process your item...<br/>
          Do not leave until processing is complete
        </div>

        {/* Cancel Button (only show when allowed) */}
        {canCancel && (
          <div style={{ marginTop: '30px', textAlign: 'center' }}>
            <button 
              onClick={handleCancel}
              style={{
                background: '#f44336',
                color: 'white',
                border: 'none',
                borderRadius: '15px',
                padding: '10px 20px',
                fontSize: '16px',
                cursor: 'pointer'
              }}
            >
              Cancel Processing
            </button>
          </div>
        )}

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

export default ProcessingScreen;