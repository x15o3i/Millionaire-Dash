import { useState } from 'react';

function Register({ onNavigate, users, onAddUser }) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    agreeTerms: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Password strength checker
  const checkPasswordStrength = (password) => {
    let score = 0;
    if (!password) return { label: 'Too short', color: '#dc3545', width: '0%' };
    if (password.length >= 6) score++;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 2) {
      return { label: 'Weak', color: '#dc3545', width: '33%' };
    } else if (score <= 4) {
      return { label: 'Medium', color: '#ffc107', width: '66%' };
    } else {
      return { label: 'Strong', color: '#198754', width: '100%' };
    }
  };

  const strength = checkPasswordStrength(formData.password);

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

    const { firstName, lastName, email, password, agreeTerms } = formData;

    // Check all fields required
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password.trim()) {
      setError('All fields are required.');
      return;
    }

    if (!agreeTerms) {
      setError('You must agree to the Terms and Conditions.');
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    // Check password strength is at least Medium/Strong
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    // Check duplicate email
    const duplicate = users.find(
      (user) => user.email.toLowerCase() === email.toLowerCase()
    );
    if (duplicate) {
      setError('An account with this email address already exists.');
      return;
    }

    // Create user object
    const newUser = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim().toLowerCase(),
      password: password
    };

    onAddUser(newUser);
    setSuccess('Registration successful! Redirecting to Sign In...');
    setTimeout(() => {
      onNavigate('login');
    }, 2000);
  };

  return (
    <div className="auth-container">
      {/* Left Sidebar Panel */}
      <div className="auth-sidebar">
        <div className="auth-logo-container">
          <img src="/img/logo.png" alt="Millionaire Logo" className="auth-logo" />
        </div>
        <h2>Join the Game!</h2>
        <p>Register to play and win amazing prizes</p>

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
      </div>

      {/* Right Form Panel */}
      <div className="auth-form-panel">
        <form onSubmit={handleSubmit} className="register-card">
          <h2>Create Account</h2>

          {error && <div className="error-msg">{error}</div>}
          {success && <div className="success-msg">{success}</div>}

          <div className="form-group">
            <div className="input-container">
              <input
                type="text"
                name="firstName"
                placeholder="Enter your first name"
                className="form-input"
                value={formData.firstName}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <div className="input-container">
              <input
                type="text"
                name="lastName"
                placeholder="Enter your last name"
                className="form-input"
                value={formData.lastName}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <div className="input-container">
              <input
                type="email"
                name="email"
                placeholder="example@email.com"
                className="form-input"
                value={formData.email}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <div className="input-container">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="Create a strong password"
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

          {formData.password && (
            <div className="password-strength-container">
              <div className="strength-bar-bg">
                <div
                  className="strength-bar"
                  style={{
                    width: strength.width,
                    backgroundColor: strength.color
                  }}
                ></div>
              </div>
              <span style={{ color: strength.color }}>
                Password Strength: <strong className="strength-text">{strength.label}</strong>
              </span>
            </div>
          )}

          <div className="form-options">
            <label className="form-checkbox-label">
              <input
                type="checkbox"
                name="agreeTerms"
                checked={formData.agreeTerms}
                onChange={handleChange}
              />
              <span>I agree to the Terms & Conditions</span>
            </label>
          </div>

          <button type="submit" className="btn-submit-register">
            👤 Create Account
          </button>

          <div className="auth-footer">
            Already have an account?{' '}
            <span onClick={() => onNavigate('login')}>Sign In</span>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Register;
