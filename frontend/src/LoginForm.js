import React, { useState } from 'react';
import { login, register } from './api';

// Form for logging in or signing up
function LoginForm({ onLogin }) {
  const [signingUp, setSigningUp] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Send the username and password when the form is submitted
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (signingUp) {
        await register(username, password);
      }
      await login(username, password);
      onLogin(username);
    } catch (err) {
      // Show the message from the API if there is one
      setError(err.response?.data?.detail ?? 'Something went wrong, please try again');
    }
  };

  // Render the form
  return (
    <form className="card login-card p-4" onSubmit={handleSubmit}>
      <h1 className="h4 mb-3">{signingUp ? 'Create an account' : 'Welcome back'}</h1>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <label className="form-label" htmlFor="username">Username</label>
      <input id="username" className="form-control mb-3" value={username} onChange={(e) => setUsername(e.target.value.trim())} minLength={3} maxLength={30} required />

      <label className="form-label" htmlFor="password">Password</label>
      <input id="password" type="password" className="form-control mb-3" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} maxLength={72} required />

      <button className="btn btn-primary">{signingUp ? 'Sign up' : 'Log in'}</button>
      {/* Switch between logging in and signing up */}
      <button type="button" className="btn btn-link mt-2" onClick={() => setSigningUp(!signingUp)}>
        {signingUp ? 'Already have an account? Log in' : 'New here? Create an account'}
      </button>
    </form>
  );
}

export default LoginForm;