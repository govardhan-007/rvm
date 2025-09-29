import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import WelcomeScreen from './components/WelcomeScreen';
import QRScanScreen from './components/QRScanScreen';
import MemberItemScreen from './components/MemberItemScreen';
import GuestWelcomeScreen from './components/GuestWelcomeScreen';
import ProcessingScreen from './components/ProcessingScreen';
import CompletionScreen from './components/CompletionScreen';
import { RVMProvider } from './context/RVMContext';
import './App.css';

function App() {
  return (
    <RVMProvider>
      <div className="App">
        <Router>
          <Routes>
            <Route path="/" element={<WelcomeScreen />} />
            <Route path="/qr-scan" element={<QRScanScreen />} />
            <Route path="/member-items" element={<MemberItemScreen />} />
            <Route path="/guest-welcome" element={<GuestWelcomeScreen />} />
            <Route path="/processing" element={<ProcessingScreen />} />
            <Route path="/completion" element={<CompletionScreen />} />
          </Routes>
        </Router>
      </div>
    </RVMProvider>
  );
}

export default App;