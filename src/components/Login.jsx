import { useState } from 'react';

function Login({ onNavigate, users, onLogin }) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const { email, password } = formData;

    if (!email.trim() || !password.trim()) {
      setError('Both email and password are required.');
      return;
    }

    // Check email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    // Search user
    const foundUser = users.find(
      (user) => user.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (!foundUser) {
      setError('No credentials found. Please check your email or register.');
      return;
    }

    // Check password
    if (foundUser.password !== password) {
      setError('Wrong password. Please try again.');
      return;
    }

    // Successful login
    setSuccess('Login successful! Welcome back!');
    setTimeout(() => {
      onLogin(foundUser);
    }, 1200);
  };

  return (
    <div className="auth-container">
      {/* Left Sidebar Info Card */}
      <div className="auth-sidebar">
        <div className="auth-logo-container">
          <img src="/img/logo.png" alt="Millionaire Logo" className="auth-logo" />
        </div>
        <h2>Welcome Back!</h2>
        <p>Login to continue your journey to becoming a millionaire</p>

        <div className="auth-stats">
          <div className="stat-item">
            <span className="stat-val">$1M</span>
            <span className="stat-lbl">Grand Prize</span>
          </div>
          <div className="stat-item" style={{ borderLeft: '1px solid rgba(255,255,255,0.1)', paddingLeft: '20px' }}>
            <span className="stat-val">15</span>
            <span className="stat-lbl">Questions</span>
          </div>
          <div className="stat-item" style={{ borderLeft: '1px solid rgba(255,255,255,0.1)', paddingLeft: '20px' }}>
            <span className="stat-val">3</span>
            <span className="stat-lbl">Lifelines</span>
          </div>
        </div>

        <div className="auth-actions-sidebar">
          <button type="button" className="sidebar-action-btn">
            🛡️ Secure Login
          </button>
          <button type="button" className="sidebar-action-btn">
            🏆 Win Big
          </button>
        </div>
      </div>

      {/* Right Form Card */}
      <div className="auth-form-panel">
        <form onSubmit={handleSubmit} className="login-card">
          <h2>➡️ Sign In</h2>

          {error && <div className="error-msg">{error}</div>}
          {success && <div className="success-msg">{success}</div>}

          <div className="form-group">
            <div className="input-container">
              <span className="input-icon">✉️</span>
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                className="form-input"
                value={formData.email}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <div className="input-container">
              <span className="input-icon">🔒</span>
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="Enter your password"
                className="form-input"
                value={formData.password}
                onChange={handleChange}
              />
              <button
                type="button"
                className="toggle-password-btn"
                onClick={() => setShowPassword(!showPassword)}
              >
                👁️
              </button>
            </div>
          </div>

          <div className="form-options">
            <label className="form-checkbox-label">
              <input
                type="checkbox"
                name="rememberMe"
                checked={formData.rememberMe}
                onChange={handleChange}
              />
              <span>Remember me</span>
            </label>
            <a href="#forgot" className="forgot-password-link" onClick={(e) => { e.preventDefault(); alert("Password recovery is not implemented in this demo."); }}>
              Forgot Password?
            </a>
          </div>

          <button type="submit" className="btn-submit-login">
            ➡️ Sign In
          </button>

          <div className="auth-footer">
            Don't have an account?{' '}
            <span onClick={() => onNavigate('register')}>Register here</span>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;
