# StudyBuddy

StudyBuddy is an AI revision and quiz coach. Students can add notes, generate study material, take a quiz, see results and review progress. This repository contains the Node.js implementation. The team's separate FastAPI repository has different setup instructions.

## Requirements and setup

- Node.js 22.13 or newer with `node:sqlite` support; Node 24 is recommended.
- A Groq or Gemini API key with access to the configured model.
- Internet access for AI generation. The app uses Node's built-in modules; no npm packages need installing.

Clone the repository and create your local configuration:

```bat
git clone https://github.com/ranjeet-2/Study-Buddy-Microland.git
cd Study-Buddy-Microland
copy .env.example .env
```

Open `.env` and add your own `GROQ_API_KEY` and/or `GEMINI_API_KEY`. Check model IDs and access with your provider. Keep keys out of the repository and browser code.

```bat
npm start
```

Open http://127.0.0.1:3000. Stop the server with Ctrl+C. The server listens on localhost. Notes, quizzes and attempts are stored locally in `studybuddy.sqlite`, which is ignored by Git. The supplied sample notes are inserted only when the notes table is empty.

## Modules and ownership

| Module | Owner | Frontend | Backend | Guide |
| --- | --- | --- | --- | --- |
| Notes Library | Santosh | `frontend/notes.js` | `backend/routes/notes.js` | [Notes](docs/modules/notes.md) |
| Study View | Krishna | `frontend/study.js` | `backend/routes/study.js` | [Study](docs/modules/study.md) |
| Quiz Setup & Quiz | Ranjeet (`ranjeet-2`) | `frontend/quiz.js` | `backend/routes/quiz.js` | [Quiz](docs/modules/quiz.md) |
| Results | Anamika | `frontend/results.js` | `backend/routes/results.js` | [Results](docs/modules/results.md) |
| Progress Dashboard | Rushikesh | `frontend/progress.js` | `backend/routes/progress.js` | [Progress](docs/modules/progress.md) |

Other team members' GitHub usernames should be added when confirmed. Module ownership describes the agreed responsibilities; consult Git history for actual contributions.

## Architecture

`frontend/index.html` loads `frontend/app.js`, which connects the screens. `frontend/shared.js` contains common browser helpers. The Node server in `server.js` serves the frontend and dispatches API requests to the module files under `backend/routes/`. `backend/database.js` provides SQLite storage and `backend/llm.js` calls the configured AI providers.

The study and quiz routes call the LLM at runtime. The helper tries Groq first and Gemini second when an API request or JSON parsing fails. Defaults are `openai/gpt-oss-20b` on Groq and `gemini-3.8-flash` on Gemini, configurable in `.env`. Free access and rate limits depend on the provider account. Structural validation after generation may reject a response; it does not prove its factual accuracy.

The quiz supports 5–10 MCQ or true/false questions. A five-minute quiz timer submits unanswered items when it expires. Answers are scored on the server and attempts survive a page refresh. The progress screen shows attempt score bars and topic accuracy.

## Current status

This is an initial implementation. The team should verify the complete two-attempt demo with live API keys and confirm behavior for malformed AI output, rate limits and timeouts. The app does not currently verify each generated answer against a source excerpt. The UI does not provide a separate view for opening an earlier result, and the progress screen does not implement a formal weak-topic threshold. Confirm the timer behavior with the team.

Before final submission, update team usernames and this status, record prompts and AI mistakes in `PROMPTS.md`, include the three-slide PDF, integrate the announced change request and confirm panel access. Never commit `.env`, API keys, tokens or the local SQLite database.
