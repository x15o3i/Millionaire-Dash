import { useState, useEffect, useMemo } from 'react';

// Money ladder values
const MONEY_LADDER = [
  { level: 1, amount: '$100', value: 100, safety: false },
  { level: 2, amount: '$200', value: 200, safety: false },
  { level: 3, amount: '$300', value: 300, safety: false },
  { level: 4, amount: '$500', value: 500, safety: false },
  { level: 5, amount: '$1,000', value: 1000, safety: true }, // Milestone 1
  { level: 6, amount: '$2,000', value: 2000, safety: false },
  { level: 7, amount: '$4,000', value: 4000, safety: false },
  { level: 8, amount: '$8,000', value: 8000, safety: false },
  { level: 9, amount: '$16,000', value: 16000, safety: false },
  { level: 10, amount: '$32,000', value: 32000, safety: true }, // Milestone 2
  { level: 11, amount: '$64,000', value: 64000, safety: false },
  { level: 12, amount: '$125,000', value: 125000, safety: false },
  { level: 13, amount: '$250,000', value: 250000, safety: false },
  { level: 14, amount: '$500,000', value: 500000, safety: false },
  { level: 15, amount: '$1,000,000', value: 1000000, safety: true } // Grand Prize
];

function GamePlay({ questions, onNavigate }) {
  // Game state
  const [gameQuestions, setGameQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timer, setTimer] = useState(30);
  const [selectedOption, setSelectedOption] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [disabledOptions, setDisabledOptions] = useState([]);
  const [gameStatus, setGameStatus] = useState('loading'); // loading | playing | gameover | won | walked_away
  const [finalWinnings, setFinalWinnings] = useState(0);

  // Lifelines
  const [usedLifelines, setUsedLifelines] = useState({
    fiftyFifty: false,
    askAudience: false,
    phoneFriend: false
  });

  const [modalState, setModalState] = useState({
    isOpen: false,
    type: null, // audience | friend
    data: null
  });

  // Setup game questions
  useEffect(() => {
    if (!questions || questions.length === 0) {
      setGameStatus('gameover');
      return;
    }

    // Select questions based on difficulty levels:
    // Try to get 5 Easy, 5 Medium, 5 Hard
    const easyQs = questions.filter((q) => q.difficulty === 'Easy');
    const mediumQs = questions.filter((q) => q.difficulty === 'Medium');
    const hardQs = questions.filter((q) => q.difficulty === 'Hard');

    const shuffle = (array) => [...array].sort(() => Math.random() - 0.5);

    const selectedEasy = shuffle(easyQs).slice(0, 5);
    const selectedMedium = shuffle(mediumQs).slice(0, 5);
    const selectedHard = shuffle(hardQs).slice(0, 5);

    let finalSelection = [...selectedEasy, ...selectedMedium, ...selectedHard];

    // If we don't have enough questions to get exactly 5/5/5 (e.g. user deleted questions),
    // grab whatever is available, shuffle them, and arrange by difficulty
    if (finalSelection.length < 15) {
      const remainingQs = questions.filter((q) => !finalSelection.some((s) => s.id === q.id));
      const neededCount = 15 - finalSelection.length;
      finalSelection = [...finalSelection, ...shuffle(remainingQs).slice(0, neededCount)];
    }

    // Sort the final selection: Easy first, then Medium, then Hard
    finalSelection.sort((a, b) => {
      const diffOrder = { Easy: 1, Medium: 2, Hard: 3 };
      return diffOrder[a.difficulty] - diffOrder[b.difficulty];
    });

    // Limit to max 15 questions
    const gameList = finalSelection.slice(0, 15);

    if (gameList.length === 0) {
      setGameStatus('gameover');
    } else {
      setGameQuestions(gameList);
      setGameStatus('playing');
      setCurrentIndex(0);
      setTimer(30);
    }
  }, [questions]);

  // Current question helper
  const currentQuestion = gameQuestions[currentIndex];

  // Game timer logic
  useEffect(() => {
    if (gameStatus !== 'playing' || revealed) return;

    if (timer === 0) {
      handleTimeOut();
      return;
    }

    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer, gameStatus, revealed]);

  // Handler for timer running out
  const handleTimeOut = () => {
    setRevealed(true);
    // Determine safety winnings
    const winnings = getSafetyWinnings(currentIndex);
    setFinalWinnings(winnings);
    setTimeout(() => {
      setGameStatus('gameover');
    }, 2000);
  };

  // Compute safety net winnings
  const getSafetyWinnings = (index) => {
    // index is 0-indexed question index currently playing (0-14)
    // If they get it wrong:
    if (index < 5) {
      // Questions 1-5 wrong -> $0
      return 0;
    } else if (index < 10) {
      // Questions 6-10 wrong -> Safety Net at Question 5 ($1,000)
      return 1000;
    } else {
      // Questions 11-15 wrong -> Safety Net at Question 10 ($32,000)
      return 32000;
    }
  };

  // Option selection handler
  const handleOptionClick = (option) => {
    if (revealed || selectedOption) return; // Prevent double clicks

    setSelectedOption(option);

    // Add dramatic delay (classic suspense)
    setTimeout(() => {
      setRevealed(true);
      const isCorrect = option === currentQuestion.correctOption;

      setTimeout(() => {
        if (isCorrect) {
          // Check if this was the last question
          if (currentIndex === gameQuestions.length - 1) {
            setFinalWinnings(1000000);
            setGameStatus('won');
          } else {
            // Move to next question
            setCurrentIndex((prev) => prev + 1);
            setTimer(30);
            setSelectedOption(null);
            setRevealed(false);
            setDisabledOptions([]);
          }
        } else {
          // Wrong answer
          const winnings = getSafetyWinnings(currentIndex);
          setFinalWinnings(winnings);
          setGameStatus('gameover');
        }
      }, 2000);
    }, 1500);
  };

  // Walk away handler
  const handleWalkAway = () => {
    if (currentIndex === 0) {
      setFinalWinnings(0);
    } else {
      // Winnings is the amount corresponding to the last successfully answered question
      const lastWinningsVal = MONEY_LADDER[currentIndex - 1].value;
      setFinalWinnings(lastWinningsVal);
    }
    setGameStatus('walked_away');
  };

  // Lifeline: 50:50
  const handleFiftyFifty = () => {
    if (usedLifelines.fiftyFifty || revealed) return;

    const correct = currentQuestion.correctOption;
    const incorrectOptions = currentQuestion.options.filter((opt) => opt !== correct);

    // Randomly select two incorrect options to remove
    const shuffledIncorrect = [...incorrectOptions].sort(() => Math.random() - 0.5);
    const toDisable = shuffledIncorrect.slice(0, 2);

    setDisabledOptions(toDisable);
    setUsedLifelines((prev) => ({ ...prev, fiftyFifty: true }));
  };

  // Lifeline: Ask the Audience
  const handleAskAudience = () => {
    if (usedLifelines.askAudience || revealed) return;

    const correct = currentQuestion.correctOption;
    const opts = currentQuestion.options;

    // Generate audience percentages
    // Bias based on difficulty
    let correctBias = 70; // Easy questions
    if (currentQuestion.difficulty === 'Medium') correctBias = 55;
    if (currentQuestion.difficulty === 'Hard') correctBias = 40;

    let remaining = 100 - correctBias;
    const votes = {};

    opts.forEach((opt) => {
      if (opt === correct) {
        votes[opt] = correctBias;
      } else {
        // Divide remaining points randomly
        const share = Math.round(Math.random() * remaining);
        votes[opt] = share;
        remaining -= share;
      }
    });

    // Add any leftovers to the last incorrect option
    const incorrect = opts.filter((o) => o !== correct);
    const lastIncorrect = incorrect[incorrect.length - 1];
    votes[lastIncorrect] += remaining;

    setModalState({
      isOpen: true,
      type: 'audience',
      data: votes
    });

    setUsedLifelines((prev) => ({ ...prev, askAudience: true }));
  };

  // Lifeline: Phone a Friend
  const handlePhoneFriend = () => {
    if (usedLifelines.phoneFriend || revealed) return;

    const correct = currentQuestion.correctOption;
    const diff = currentQuestion.difficulty;

    // Friend recommendation bias
    let message = '';
    const name = ['Albert', 'Sarah', 'Alex', 'David', 'Jessica'][Math.floor(Math.random() * 5)];

    if (diff === 'Easy') {
      message = `"${name}: Hey! This is a really easy one. I'm 100% sure the answer is '${correct}'. You got this!"`;
    } else if (diff === 'Medium') {
      const confidence = 70 + Math.floor(Math.random() * 20);
      message = `"${name}: Oh, let me think... I'm about ${confidence}% sure the answer is '${correct}'. It definitely sounds right to me!"`;
    } else {
      // Hard question has a chance of friend being unsure or wrong, but still biased towards correct
      const isFriendCorrect = Math.random() < 0.65;
      if (isFriendCorrect) {
        message = `"${name}: Man, that's a tough one. I have a strong feeling it's '${correct}', maybe 60% sure. I'd lean towards that option."`;
      } else {
        const wrongOpt = currentQuestion.options.find((o) => o !== correct);
        message = `"${name}: Wow, that is extremely difficult. I'm really not sure, but I think it might be '${wrongOpt}'. Don't quote me on that though!"`;
      }
    }

    setModalState({
      isOpen: true,
      type: 'friend',
      data: message
    });

    setUsedLifelines((prev) => ({ ...prev, phoneFriend: true }));
  };

  // Helper to format dollar amounts
  const formatMoney = (val) => {
    return '$' + val.toLocaleString();
  };

  // Rendering Loading state
  if (gameStatus === 'loading') {
    return (
      <div className="game-over-screen">
        <h2>Loading game questions...</h2>
      </div>
    );
  }

  // Rendering Game Over / Win Screens
  if (gameStatus === 'gameover' || gameStatus === 'won' || gameStatus === 'walked_away') {
    const isWin = gameStatus === 'won';
    const isWalk = gameStatus === 'walked_away';

    return (
      <div className="game-over-screen">
        <img src="/img/logo.png" alt="Millionaire Logo" className="game-over-logo" />
        
        {isWin ? (
          <h1 className="game-over-title win">🏆 CONGRATULATIONS! 🏆</h1>
        ) : isWalk ? (
          <h1 className="game-over-title" style={{ color: 'var(--gold-color)' }}>You Walked Away!</h1>
        ) : (
          <h1 className="game-over-title" style={{ color: 'var(--hard-color)' }}>Game Over!</h1>
        )}

        <p className="game-over-subtitle">
          {isWin
            ? 'You answered all 15 questions correctly and became a millionaire!'
            : isWalk
            ? 'You chose to walk away and secured your winnings.'
            : 'Better luck next time! Your journey ends here.'}
        </p>

        <div className="winnings-card">
          <div className="winnings-label">Total Winnings</div>
          <div className="winnings-amount">{formatMoney(finalWinnings)}</div>
        </div>

        <div className="game-over-actions">
          <button
            type="button"
            className="btn-game-over retry"
            onClick={() => {
              setGameStatus('loading');
              // triggers re-evaluation in useEffect
            }}
          >
            🔄 Play Again
          </button>
          <button
            type="button"
            className="btn-game-over dash"
            onClick={() => onNavigate('quiz-manager')}
          >
            🏠 Quiz Manager
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="game-play-container">
      {/* Main Game Section */}
      <main className="game-main">
        {/* Header with Lifelines and Timer */}
        <div className="game-header">
          <div className="lifelines-container">
            <button
              type="button"
              className="lifeline-btn"
              onClick={handleFiftyFifty}
              disabled={usedLifelines.fiftyFifty || revealed}
              title="50:50 - Remove two wrong answers"
            >
              50:50
            </button>
            <button
              type="button"
              className="lifeline-btn"
              onClick={handleAskAudience}
              disabled={usedLifelines.askAudience || revealed}
              title="Ask the Audience"
            >
              👥 Ask
            </button>
            <button
              type="button"
              className="lifeline-btn"
              onClick={handlePhoneFriend}
              disabled={usedLifelines.phoneFriend || revealed}
              title="Phone a Friend"
            >
              📞 Phone
            </button>
          </div>

          <div className="game-timer-container">
            <div className={`timer-circle ${timer <= 10 ? 'warning' : ''}`}>
              {timer}
            </div>
            <button
              type="button"
              className="btn-walk-away"
              onClick={handleWalkAway}
              disabled={revealed}
            >
              💰 Walk Away
            </button>
          </div>
        </div>

        {/* Question and Option board */}
        <div className="question-board">
          <div className="question-box">
            {currentQuestion ? currentQuestion.text : 'Question not loaded'}
          </div>

          <div className="options-board">
            {currentQuestion &&
              currentQuestion.options.map((opt, index) => {
                const letters = ['A', 'B', 'C', 'D'];
                const isSelected = selectedOption === opt;
                const isCorrect = opt === currentQuestion.correctOption;
                const isDisabled = disabledOptions.includes(opt);

                // Option classes
                let optionClass = 'option-box';
                if (isSelected) optionClass += ' selected';
                if (revealed && isCorrect) optionClass += ' correct';
                if (revealed && isSelected && !isCorrect) optionClass += ' wrong';

                return (
                  <button
                    key={opt}
                    type="button"
                    className={optionClass}
                    onClick={() => handleOptionClick(opt)}
                    disabled={isDisabled || revealed || selectedOption !== null}
                    style={{ visibility: isDisabled ? 'hidden' : 'visible' }}
                  >
                    <span className="option-letter">{letters[index]}:</span> {opt}
                  </button>
                );
              })}
          </div>
        </div>

        {/* Walk away hint / helper info */}
        <div style={{ textAlign: 'center', fontSize: '14px', color: 'var(--text-grey)' }}>
          Difficulty: <strong style={{ color: 'white' }}>{currentQuestion?.difficulty}</strong> | 
          Category: <strong style={{ color: 'white' }}>{currentQuestion?.category}</strong>
        </div>
      </main>

      {/* Right Money Ladder Sidebar */}
      <aside className="game-sidebar">
        <h3 style={{ color: 'var(--gold-color)', fontSize: '18px', textAlign: 'center', marginBottom: '20px' }}>
          MONEY TREE
        </h3>

        <ul className="money-ladder-list">
          {MONEY_LADDER.map((item, idx) => {
            const isPassed = idx < currentIndex;
            const isActive = idx === currentIndex;
            const isMilestone = item.safety;

            let itemClass = 'ladder-item';
            if (isActive) itemClass += ' active';
            if (isPassed) itemClass += ' passed';
            if (isMilestone && !isActive) itemClass += ' milestone';

            return (
              <li key={item.level} className={itemClass}>
                <span className="ladder-num">{item.level}</span>
                <span className="ladder-amount">{item.amount}</span>
              </li>
            );
          })}
        </ul>

        <div className="sidebar-footer">
          <div className="sidebar-footer-row">
            <span>Guaranteed Money:</span>
            <strong>{formatMoney(getSafetyWinnings(currentIndex))}</strong>
          </div>
          <div className="sidebar-footer-row">
            <span>Potential Winnings:</span>
            <strong style={{ color: 'var(--gold-color)' }}>
              {MONEY_LADDER[currentIndex]?.amount}
            </strong>
          </div>
        </div>
      </aside>

      {/* Lifeline Modals Overlay */}
      {modalState.isOpen && (
        <div className="lifeline-modal-overlay">
          <div className="lifeline-modal-content">
            <h3 className="lifeline-modal-title">
              {modalState.type === 'audience' ? '👥 Audience Poll Results' : '📞 Phone a Friend Call'}
            </h3>

            <div className="lifeline-modal-body">
              {modalState.type === 'audience' && (
                <div className="audience-chart">
                  {currentQuestion.options.map((opt, idx) => {
                    const letters = ['A', 'B', 'C', 'D'];
                    const percent = modalState.data[opt] || 0;
                    return (
                      <div className="chart-column" key={opt}>
                        <span className="chart-percent">{percent}%</span>
                        <div className="chart-bar-container">
                          <div
                            className="chart-bar"
                            style={{ height: `${percent}%` }}
                          ></div>
                        </div>
                        <span className="chart-label">{letters[idx]}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {modalState.type === 'friend' && (
                <div className="phone-dialogue">{modalState.data}</div>
              )}
            </div>

            <button
              type="button"
              className="btn-close-modal"
              onClick={() => setModalState({ isOpen: false, type: null, data: null })}
            >
              Close Lifeline
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default GamePlay;
