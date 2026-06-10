# Who Wants to Be a Millionaire - EDP Assignment

A high-fidelity, interactive "Who Wants to Be a Millionaire" React application built using **plain React (JavaScript/JSX)** and styled with custom CSS.

---

## Features
- **Registration**: All fields required, check for duplicate emails, password strength checking.
- **Login**: Credential verification (checks for unregistered emails and wrong passwords).
- **Quiz Manager Dashboard**: 
  - Tracks total question counts and active category stats.
  - Allows adding new questions with difficulty levels, category dropdown selector, and checks for duplicates.
  - Interactive question bank list with search, filter, and delete controls.
  - JSON Import & Export of the question database.
- **Cinematic Game Play**:
  - 15 questions progressively selected from Easy to Hard.
  - 30-second timers per question with safety nets ($1,000 and $32,000).
  - Lifelines: 50:50, Ask the Audience (bar chart results), and Phone a Friend.
  - "Walk Away" option to cash out secured money.

---

## Instructions for the Lecturer (How to Run)

To run this project on your local machine:

1. **Unzip** the project folder.
2. Open your terminal in the extracted `edp-exam` directory.
3. Install the dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open the local link in your browser (usually `http://localhost:5173/` or `http://localhost:5174/`).

---

## Technical Details
- **Frontend Stack**: React 19, Vite, Vanilla CSS.
- **Database/Persistence**: Uses `localStorage` to save accounts and custom questions so that it runs fully standalone in the browser without requiring database setup.
