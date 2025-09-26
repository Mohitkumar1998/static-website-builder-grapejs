// src/pages/LoginPage.tsx
import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom'; // <-- Import Navigate
import AuthLayout from '../components/layout/AuthLayout';
import api from '../api';
import { useAuth } from '../hooks/useAuth';
import type { LoginDto } from '../types';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  // We keep useNavigate for potential future use, but won't use it in handleSubmit
  const navigate = useNavigate(); 
  
  const { login, user } = useAuth(); // <-- Get the user object as well

  // --- THIS IS THE KEY ---
  // If the user object exists, it means we are logged in.
  // In that case, we should not be on the login page. Redirect to the dashboard.
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const loginDto: LoginDto = { email, password };

    try {
      const response = await api.post('/auth/login', loginDto);
      
      if (response.data && response.data.access_token) {
        const token = response.data.access_token;
        // Call the context's login function. This will trigger a re-render.
        login(token); 
        
        // --- REMOVED ---
        // navigate('/dashboard'); // <-- DO NOT NAVIGATE HERE
        // The component will re-render, the 'if (user)' check will pass,
        // and the <Navigate> component will handle the redirect.
      }
    } catch (err: any) {
      console.error("Login failed:", err);
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    }
  };

  // The JSX for the form remains exactly the same.
  return (
    <AuthLayout>
      <div className="bg-white p-8 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Login</h2>
        <form onSubmit={handleSubmit}>
          {error && <p className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</p>}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div>
          <div className="mb-6">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div>
          <div className="flex items-center justify-between">
            <button
              type="submit"
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline w-full transition duration-300"
            >
              Sign In
            </button>
          </div>
        </form>
      </div>
    </AuthLayout>
  );
};

export default LoginPage;