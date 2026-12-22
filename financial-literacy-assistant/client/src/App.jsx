import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import BudgetPlanner from './pages/BudgetPlanner';
import SavingsTracker from './pages/SavingsTracker';
import DebtManagement from './pages/DebtManagement';
import Chatbot from './pages/Chatbot';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  return user ? children : <Navigate to="/login" />;
};

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="budget" element={<BudgetPlanner />} />
            <Route path="savings" element={<SavingsTracker />} />
            <Route path="debt" element={<DebtManagement />} />
            <Route path="ai-chat" element={<Chatbot />} />
          </Route>
        </Routes>
      </AuthProvider>
    </Router>
  );
};

export default App;
