import { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import Register from './components/Register';
import Login from './components/Login';
import QuizManager from './components/QuizManager';
import GamePlay from './components/GamePlay';
import questionsSeed from './questionsSeed';
import './App.css';

function App() {
  // Views: 'landing' | 'register' | 'login' | 'quiz-manager' | 'game'
  const [currentView, setCurrentView] = useState('landing');
  
  // Data State
  const [users, setUsers] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  // Initialize Data
  useEffect(() => {
    // Load Users
    const storedUsers = localStorage.getItem('millionaire_users');
    if (storedUsers) {
      setUsers(JSON.parse(storedUsers));
    } else {
      // Set default users for easy testing
      const defaultUsers = [
        {
          firstName: 'Admin',
          lastName: 'User',
          email: 'admin@email.com',
          password: 'Password123!'
        }
      ];
      localStorage.setItem('millionaire_users', JSON.stringify(defaultUsers));
      setUsers(defaultUsers);
    }

    // Load Questions
    const storedQuestions = localStorage.getItem('millionaire_questions');
    if (storedQuestions && JSON.parse(storedQuestions).length > 0) {
      setQuestions(JSON.parse(storedQuestions));
    } else {
      // Seed initial questions if empty
      localStorage.setItem('millionaire_questions', JSON.stringify(questionsSeed));
      setQuestions(questionsSeed);
    }

    // Load Active Session
    const sessionUser = localStorage.getItem('millionaire_active_user');
    if (sessionUser) {
      setCurrentUser(JSON.parse(sessionUser));
      setCurrentView('quiz-manager'); // Go straight to manager if remembered
    }
  }, []);

  // Sync users to localStorage
  const handleAddUser = (newUser) => {
    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    localStorage.setItem('millionaire_users', JSON.stringify(updatedUsers));
  };

  // Login handler
  const handleLogin = (user) => {
    setCurrentUser(user);
    localStorage.setItem('millionaire_active_user', JSON.stringify(user));
    setCurrentView('quiz-manager');
  };

  // Logout handler
  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('millionaire_active_user');
    setCurrentView('landing');
  };

  // Add Question
  const handleAddQuestion = (newQ) => {
    const updatedQuestions = [...questions, newQ];
    setQuestions(updatedQuestions);
    localStorage.setItem('millionaire_questions', JSON.stringify(updatedQuestions));
  };

  // Delete Question
  const handleDeleteQuestion = (id) => {
    const updatedQuestions = questions.filter((q) => q.id !== id);
    setQuestions(updatedQuestions);
    localStorage.setItem('millionaire_questions', JSON.stringify(updatedQuestions));
  };

  // Import Questions
  const handleImportQuestions = (importedList) => {
    const updatedQuestions = [...questions, ...importedList];
    setQuestions(updatedQuestions);
    localStorage.setItem('millionaire_questions', JSON.stringify(updatedQuestions));
  };

  // Navigation Guard / Routing
  const handleNavigate = (view) => {
    // Prevent unauthenticated access to Quiz Manager and Game Play
    const secureViews = ['quiz-manager', 'game'];
    if (secureViews.includes(view) && !currentUser) {
      setCurrentView('login');
      return;
    }
    setCurrentView(view);
  };

  return (
    <div className="app-container">
      {/* Route Switcher */}
      {currentView === 'landing' && (
        <LandingPage onNavigate={handleNavigate} />
      )}
      
      {currentView === 'register' && (
        <Register
          onNavigate={handleNavigate}
          users={users}
          onAddUser={handleAddUser}
        />
      )}

      {currentView === 'login' && (
        <Login
          onNavigate={handleNavigate}
          users={users}
          onLogin={handleLogin}
        />
      )}

      {currentView === 'quiz-manager' && (
        <QuizManager
          questions={questions}
          onAddQuestion={handleAddQuestion}
          onDeleteQuestion={handleDeleteQuestion}
          onImportQuestions={handleImportQuestions}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
        />
      )}

      {currentView === 'game' && (
        <GamePlay
          questions={questions}
          onNavigate={handleNavigate}
        />
      )}
    </div>
  );
}

export default App;
