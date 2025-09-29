// src/context/RVMContext.js
import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { rvmService } from '../services/rvmService';

const RVMContext = createContext();

const initialState = {
  currentUser: null,
  sessionData: {
    items: {
      bottles: 0,
      aluminum: 0,
      steel: 0,
      cardboard: 0,
      clothing: 0
    },
    totalPoints: 0,
    isProcessing: false
  },
  websocketConnected: false,
  systemStatus: 'idle' // idle, processing, error, maintenance
};

function rvmReducer(state, action) {
  switch (action.type) {
    case 'SET_USER':
      return { 
        ...state, 
        currentUser: action.payload 
      };

    case 'UPDATE_SESSION':
      return { 
        ...state, 
        sessionData: { 
          ...state.sessionData, 
          ...action.payload 
        }
      };

    case 'ADD_ITEM':
      const newItems = { ...state.sessionData.items };
      const itemType = action.payload.type;
      
      // Map material types to item categories
      if (itemType === 'plastic') {
        newItems.bottles += 1;
      } else if (itemType === 'metal' || itemType === 'aluminum') {
        newItems.aluminum += 1;
      } else if (itemType === 'steel') {
        newItems.steel += 1;
      } else if (itemType === 'cardboard') {
        newItems.cardboard += 1;
      } else if (itemType === 'clothing') {
        newItems.clothing += 1;
      } else {
        // Default fallback
        newItems[itemType] = (newItems[itemType] || 0) + 1;
      }

      return {
        ...state,
        sessionData: {
          ...state.sessionData,
          items: newItems,
          totalPoints: state.sessionData.totalPoints + (action.payload.points || 0)
        }
      };

    case 'REMOVE_ITEM':
      const removedItems = { ...state.sessionData.items };
      const removeType = action.payload.type;
      
      if (removedItems[removeType] > 0) {
        removedItems[removeType] -= 1;
      }
      
      return {
        ...state,
        sessionData: {
          ...state.sessionData,
          items: removedItems,
          totalPoints: Math.max(0, state.sessionData.totalPoints - (action.payload.points || 0))
        }
      };

    case 'SET_PROCESSING':
      return {
        ...state,
        sessionData: { 
          ...state.sessionData, 
          isProcessing: action.payload 
        }
      };

    case 'SET_WEBSOCKET_STATUS':
      return { 
        ...state, 
        websocketConnected: action.payload 
      };

    case 'SET_SYSTEM_STATUS':
      return { 
        ...state, 
        systemStatus: action.payload 
      };

    case 'UPDATE_POINTS':
      return {
        ...state,
        sessionData: {
          ...state.sessionData,
          totalPoints: action.payload
        }
      };

    case 'RESET_SESSION':
      return { 
        ...state, 
        currentUser: null, 
        sessionData: {
          ...initialState.sessionData
        },
        systemStatus: 'idle'
      };

    case 'CLEAR_USER':
      return {
        ...state,
        currentUser: null
      };

    default:
      return state;
  }
}

export function RVMProvider({ children }) {
  const [state, dispatch] = useReducer(rvmReducer, initialState);

  useEffect(() => {
    // Initialize WebSocket connection when provider mounts
    const initializeConnection = async () => {
      try {
        console.log('Initializing RVM connection...');
        await rvmService.connect(dispatch);
      } catch (error) {
        console.error('Failed to initialize RVM connection:', error);
        dispatch({ type: 'SET_SYSTEM_STATUS', payload: 'error' });
      }
    };

    initializeConnection();
    
    // Cleanup on unmount
    return () => {
      console.log('Cleaning up RVM connection...');
      rvmService.disconnect();
    };
  }, []);

  // Provide helper functions along with state and dispatch
  const contextValue = {
    state,
    dispatch,
    
    // Helper functions for common operations
    setUser: (user) => dispatch({ type: 'SET_USER', payload: user }),
    
    addItem: (type, points) => dispatch({ 
      type: 'ADD_ITEM', 
      payload: { type, points } 
    }),
    
    removeItem: (type, points) => dispatch({ 
      type: 'REMOVE_ITEM', 
      payload: { type, points } 
    }),
    
    setProcessing: (isProcessing) => dispatch({ 
      type: 'SET_PROCESSING', 
      payload: isProcessing 
    }),
    
    updatePoints: (points) => dispatch({ 
      type: 'UPDATE_POINTS', 
      payload: points 
    }),
    
    resetSession: () => dispatch({ type: 'RESET_SESSION' }),
    
    clearUser: () => dispatch({ type: 'CLEAR_USER' }),
    
    // Computed values
    getTotalItems: () => {
      const items = state.sessionData.items;
      return Object.values(items).reduce((total, count) => total + count, 0);
    },
    
    getSessionSummary: () => ({
      totalItems: Object.values(state.sessionData.items).reduce((total, count) => total + count, 0),
      totalPoints: state.sessionData.totalPoints,
      itemBreakdown: state.sessionData.items,
      user: state.currentUser,
      isProcessing: state.sessionData.isProcessing
    }),
    
    // System status helpers
    isConnected: () => state.websocketConnected,
    isIdle: () => state.systemStatus === 'idle',
    isProcessing: () => state.sessionData.isProcessing,
    hasError: () => state.systemStatus === 'error',
    
    // Session validation
    hasActiveUser: () => state.currentUser !== null,
    isMemberSession: () => state.currentUser?.userType === 'member',
    isGuestSession: () => state.currentUser?.userType === 'guest' || state.currentUser === null
  };

  return (
    <RVMContext.Provider value={contextValue}>
      {children}
    </RVMContext.Provider>
  );
}

export const useRVM = () => {
  const context = useContext(RVMContext);
  
  if (!context) {
    throw new Error('useRVM must be used within a RVMProvider');
  }
  
  return context;
};

// Export context for direct access if needed
export { RVMContext };