import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import CreatePlan from './pages/CreatePlan';
import StudyPlan from './pages/StudyPlan';
import Revision from './pages/Revision';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/create-plan" element={<CreatePlan />} />
            <Route path="/study-plan/:id" element={<StudyPlan />} />
            <Route path="/revision" element={<Revision />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;

