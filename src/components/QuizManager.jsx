import { useState, useMemo, useRef } from 'react';

function QuizManager({ questions, onAddQuestion, onDeleteQuestion, onImportQuestions, onNavigate, onLogout }) {
  const [newQuestion, setNewQuestion] = useState({
    text: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correctAnswer: 'Option A', // dropdown select: Option A, Option B, etc.
    difficulty: 'Easy',
    category: 'Science', // default value
    points: 100
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Filtering / Sorting States
  const [filterDifficulty, setFilterDifficulty] = useState('All Difficulties');
  const [filterCategory, setFilterCategory] = useState('All Categories');
  const [sortBy, setSortBy] = useState('Newest First');
  const [searchQuery, setSearchQuery] = useState('');

  const fileInputRef = useRef(null);

  // Derive Categories for filter dropdown
  const categoriesList = useMemo(() => {
    const cats = new Set(questions.map((q) => q.category).filter(Boolean));
    return Array.from(cats);
  }, [questions]);

  // Derive Categories for add question dropdown
  const addCategoryOptions = useMemo(() => {
    const cats = new Set([
      'Science',
      'Art',
      'Geography',
      'Literature',
      'History',
      'Technology',
      'Sports',
      'Entertainment',
      'General Knowledge',
      ...questions.map((q) => q.category).filter(Boolean)
    ]);
    return Array.from(cats).sort();
  }, [questions]);

  // Stats
  const totalQuestions = questions.length;
  const uniqueCategoriesCount = categoriesList.length;

  const countByDifficulty = useMemo(() => {
    return questions.reduce(
      (acc, q) => {
        const diff = q.difficulty.toLowerCase();
        if (acc[diff] !== undefined) {
          acc[diff]++;
        }
        return acc;
      },
      { easy: 0, medium: 0, hard: 0 }
    );
  }, [questions]);

  // Filtered and Sorted Questions
  const filteredQuestions = useMemo(() => {
    let result = [...questions];

    // Difficulty filter
    if (filterDifficulty !== 'All Difficulties') {
      result = result.filter((q) => q.difficulty === filterDifficulty);
    }

    // Category filter
    if (filterCategory !== 'All Categories') {
      result = result.filter((q) => q.category === filterCategory);
    }

    // Search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (q) =>
          q.text.toLowerCase().includes(query) ||
          q.category.toLowerCase().includes(query) ||
          q.options.some((opt) => opt.toLowerCase().includes(query))
      );
    }

    // Sorting
    if (sortBy === 'Newest First') {
      result.sort((a, b) => b.id - a.id);
    } else if (sortBy === 'Oldest First') {
      result.sort((a, b) => a.id - b.id);
    } else if (sortBy === 'Points High-to-Low') {
      result.sort((a, b) => b.points - a.points);
    } else if (sortBy === 'Points Low-to-High') {
      result.sort((a, b) => a.points - b.points);
    }

    return result;
  }, [questions, filterDifficulty, filterCategory, searchQuery, sortBy]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewQuestion((prev) => ({
      ...prev,
      [name]: name === 'points' ? parseInt(value) || 0 : value
    }));
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const { text, optionA, optionB, optionC, optionD, correctAnswer, difficulty, category, points } = newQuestion;

    // Validation: required fields
    if (
      !text.trim() ||
      !optionA.trim() ||
      !optionB.trim() ||
      !optionC.trim() ||
      !optionD.trim() ||
      !category.trim()
    ) {
      setError('Please fill in the question text, all 4 options, and the category.');
      return;
    }

    // Check for duplicate questions
    const isDuplicate = questions.some(
      (q) => q.text.trim().toLowerCase() === text.trim().toLowerCase()
    );
    if (isDuplicate) {
      setError('This question already exists in the question bank.');
      return;
    }

    // Resolve Correct Answer string from selected option key
    let resolvedCorrect = '';
    if (correctAnswer === 'Option A') resolvedCorrect = optionA.trim();
    if (correctAnswer === 'Option B') resolvedCorrect = optionB.trim();
    if (correctAnswer === 'Option C') resolvedCorrect = optionC.trim();
    if (correctAnswer === 'Option D') resolvedCorrect = optionD.trim();

    const newQ = {
      id: Date.now(),
      text: text.trim(),
      options: [optionA.trim(), optionB.trim(), optionC.trim(), optionD.trim()],
      correctOption: resolvedCorrect,
      difficulty,
      category: category.trim(),
      points: points || 100
    };

    onAddQuestion(newQ);
    setSuccess('Question added successfully!');

    // Reset form except category / difficulty / points for faster adding
    setNewQuestion((prev) => ({
      ...prev,
      text: '',
      optionA: '',
      optionB: '',
      optionC: '',
      optionD: '',
      correctAnswer: 'Option A'
    }));
  };

  // Export questions as JSON
  const handleExport = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(questions, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', 'millionaire_questions.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import questions from JSON
  const handleImportClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedData = JSON.parse(event.target.result);

        if (!Array.isArray(importedData)) {
          alert('Invalid file format. Questions must be an array.');
          return;
        }

        // Validate structure and filter out duplicates
        let addedCount = 0;
        let duplicateCount = 0;
        const validQuestions = [];

        importedData.forEach((q) => {
          if (
            q.text &&
            Array.isArray(q.options) &&
            q.options.length === 4 &&
            q.correctOption &&
            q.difficulty &&
            q.category
          ) {
            // Check duplicate text
            const exists = questions.some(
              (existingQ) => existingQ.text.trim().toLowerCase() === q.text.trim().toLowerCase()
            ) || validQuestions.some(
              (validQ) => validQ.text.trim().toLowerCase() === q.text.trim().toLowerCase()
            );

            if (exists) {
              duplicateCount++;
            } else {
              validQuestions.push({
                id: q.id || Date.now() + Math.random(),
                text: q.text,
                options: q.options,
                correctOption: q.correctOption,
                difficulty: q.difficulty,
                category: q.category,
                points: q.points || 100
              });
              addedCount++;
            }
          }
        });

        if (validQuestions.length > 0) {
          onImportQuestions(validQuestions);
          alert(`Successfully imported ${addedCount} questions. Ignored ${duplicateCount} duplicates.`);
        } else {
          alert(`No new questions imported. (Found ${duplicateCount} duplicates or invalid format).`);
        }
      } catch (err) {
        alert('Error parsing JSON file. Please ensure it is valid JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = null; // reset input
  };

  return (
    <div className="quiz-manager-container">
      {/* Top Header Row */}
      <header className="dashboard-header">
        <div className="dashboard-title-area">
          <div className="dashboard-title">
            <span>❓</span> Quiz Manager
          </div>
          <div className="dashboard-subtitle">
            Total Questions: <strong>{totalQuestions}</strong> | Categories: <strong>{uniqueCategoriesCount}</strong>
          </div>
        </div>

        <div className="dashboard-actions-top">
          <button type="button" className="btn-dash btn-dash-start" onClick={() => onNavigate('game')}>
            ▶️ Start Game
          </button>
          <button type="button" className="btn-dash btn-dash-export" onClick={handleExport}>
            📥 Export
          </button>
          <button type="button" className="btn-dash btn-dash-import" onClick={handleImportClick}>
            📤 Import
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json"
              style={{ display: 'none' }}
            />
          </button>
          <button type="button" className="btn-dash btn-dash-logout" onClick={onLogout}>
            🚪 Logout
          </button>
        </div>
      </header>

      {/* Stats Cards Dashboard */}
      <section className="stats-cards-grid">
        <div className="stat-card total">
          <div className="stat-card-label">Total Questions</div>
          <div className="stat-card-value">{totalQuestions}</div>
        </div>
        <div className="stat-card easy">
          <div className="stat-card-label">Easy</div>
          <div className="stat-card-value">{countByDifficulty.easy}</div>
        </div>
        <div className="stat-card medium">
          <div className="stat-card-label">Medium</div>
          <div className="stat-card-value">{countByDifficulty.medium}</div>
        </div>
        <div className="stat-card hard">
          <div className="stat-card-label">Hard</div>
          <div className="stat-card-value">{countByDifficulty.hard}</div>
        </div>
      </section>

      {/* Main Two Columns */}
      <section className="dashboard-columns">
        {/* Left Form: Add Question */}
        <div className="column-left">
          <div className="column-header blue">
            <span>➕</span> Add New Question
          </div>
          <form onSubmit={handleAddSubmit} className="add-question-form">
            {error && <div className="error-msg">{error}</div>}
            {success && <div className="success-msg">{success}</div>}

            <div className="form-group">
              <label className="form-label">Question Text</label>
              <textarea
                name="text"
                value={newQuestion.text}
                onChange={handleInputChange}
                className="form-textarea"
                placeholder="Type the trivia question here..."
              ></textarea>
            </div>

            <div className="options-grid">
              <div>
                <label className="form-label">Option A</label>
                <input
                  type="text"
                  name="optionA"
                  value={newQuestion.optionA}
                  onChange={handleInputChange}
                  className="form-input-text"
                  placeholder="Option A"
                />
              </div>
              <div>
                <label className="form-label">Option B</label>
                <input
                  type="text"
                  name="optionB"
                  value={newQuestion.optionB}
                  onChange={handleInputChange}
                  className="form-input-text"
                  placeholder="Option B"
                />
              </div>
              <div>
                <label className="form-label">Option C</label>
                <input
                  type="text"
                  name="optionC"
                  value={newQuestion.optionC}
                  onChange={handleInputChange}
                  className="form-input-text"
                  placeholder="Option C"
                />
              </div>
              <div>
                <label className="form-label">Option D</label>
                <input
                  type="text"
                  name="optionD"
                  value={newQuestion.optionD}
                  onChange={handleInputChange}
                  className="form-input-text"
                  placeholder="Option D"
                />
              </div>
            </div>

            <div className="form-helper">(must match one option exactly)</div>

            <div className="form-group">
              <label className="form-label">Correct Option</label>
              <select
                name="correctAnswer"
                value={newQuestion.correctAnswer}
                onChange={handleInputChange}
                className="form-select"
                style={{ marginBottom: '15px' }}
              >
                <option value="Option A">Option A</option>
                <option value="Option B">Option B</option>
                <option value="Option C">Option C</option>
                <option value="Option D">Option D</option>
              </select>
            </div>

            <div className="form-row">
              <div>
                <label className="form-label">Difficulty</label>
                <select
                  name="difficulty"
                  value={newQuestion.difficulty}
                  onChange={handleInputChange}
                  className="form-select"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>

              <div>
                <label className="form-label">Category</label>
                <select
                  name="category"
                  value={newQuestion.category}
                  onChange={handleInputChange}
                  className="form-select"
                >
                  {addCategoryOptions.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Points</label>
                <input
                  type="number"
                  name="points"
                  value={newQuestion.points}
                  onChange={handleInputChange}
                  className="form-input-text"
                  placeholder="e.g. 100"
                  min="0"
                  style={{ marginBottom: 0 }}
                />
              </div>
            </div>

            <button type="submit" className="btn-add-submit">
              ➕ Add New Question
            </button>
          </form>
        </div>

        {/* Right Panel: Question Bank Table */}
        <div className="column-right">
          <div className="column-header grey">
            <span>📋</span> Question Bank ({filteredQuestions.length} questions)
          </div>

          {/* Filtering & Sorting Controls */}
          <div className="bank-controls">
            <div className="control-item">
              <select
                value={filterDifficulty}
                onChange={(e) => setFilterDifficulty(e.target.value)}
                className="form-select"
              >
                <option value="All Difficulties">All Difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            <div className="control-item">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="form-select"
              >
                <option value="All Categories">All Categories</option>
                {categoriesList.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="control-item">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="form-select"
              >
                <option value="Newest First">Newest First</option>
                <option value="Oldest First">Oldest First</option>
                <option value="Points High-to-Low">Points High-to-Low</option>
                <option value="Points Low-to-High">Points Low-to-High</option>
              </select>
            </div>

            <div className="control-item search">
              <input
                type="text"
                placeholder="Search questions..."
                className="form-input-text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ marginBottom: 0 }}
              />
            </div>
          </div>

          {/* Question List Table */}
          {filteredQuestions.length === 0 ? (
            <div className="empty-bank-state">
              <div className="empty-icon">📂</div>
              <h3>No questions found</h3>
              <p>Add a new question or modify your filters/search queries.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="question-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Question</th>
                    <th>Category</th>
                    <th>Difficulty</th>
                    <th>Points</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredQuestions.map((q, idx) => (
                    <tr key={q.id}>
                      <td>{idx + 1}</td>
                      <td style={{ fontWeight: '500', maxWidth: '300px' }}>{q.text}</td>
                      <td>{q.category}</td>
                      <td>
                        <span className={`badge-difficulty ${q.difficulty.toLowerCase()}`}>
                          {q.difficulty}
                        </span>
                      </td>
                      <td style={{ fontWeight: '700' }}>{q.points}</td>
                      <td>
                        {/* Only delete is available. No edit, as per "no edit but delete" */}
                        <button
                          type="button"
                          className="btn-delete"
                          onClick={() => {
                            if (window.confirm('Are you sure you want to delete this question?')) {
                              onDeleteQuestion(q.id);
                            }
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default QuizManager;
