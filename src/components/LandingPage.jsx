import React from 'react';

function LandingPage({ onNavigate }) {
  return (
    <div className="landing-page">
      {/* Main landing screen content */}
      <div className="landing-content">
        <div className="auth-logo-container">
          <img src="/img/logo.png" alt="Who Wants To Be A Millionaire" className="auth-logo" style={{ maxWidth: '320px' }} />
        </div>
        
        <h1 className="landing-title">
          WELCOME TO WHO WANTS TO BE A MILLIONAIRE
        </h1>

        <div className="landing-actions">
          <button
            type="button"
            className="btn-landing btn-register"
            onClick={() => onNavigate('register')}
          >
            Register
          </button>
          <button
            type="button"
            className="btn-landing btn-login"
            onClick={() => onNavigate('login')}
          >
            Login
          </button>
        </div>
      </div>
    </div>
  );
}

export default LandingPage;
