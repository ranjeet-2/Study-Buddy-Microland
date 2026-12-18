# StudyBuddy initial app

Node.js server and browser app for the Campus Build Challenge. Requires Node.js 22.13 or newer with `node:sqlite` support (Node 24 is recommended). The server uses built-in Node modules and requires no npm packages.

## Run locally

1. Copy `.env.example` to `.env` and add your own API key values. Keep `.env` private.
2. From this folder run `npm start`.
3. Open http://127.0.0.1:3000.

The server binds to localhost and stores data in `studybuddy.sqlite`. It tries Groq first and Gemini second when a request or JSON parsing fails. Free tier model access and limits depend on each provider account. SQLite and keys are excluded from Git.

## Modules

| Member | Module | GitHub username |
| --- | --- | --- |
| Santosh | Notes Library and storage | To be confirmed |
| Krishna | Study View | To be confirmed |
| Ranjeet | Quiz Setup & Quiz | ranjeet-2 |
| Anamika | Results | To be confirmed |
| Rushikesh | Progress Dashboard | To be confirmed |

The backend routes are in `backend/routes/` and the corresponding frontend modules are in `public/`: `notes.js` (Santosh), `study.js` (Krishna), `quiz.js` (Ranjeet), `results.js` (Anamika), and `progress.js` (Rushikesh). `server.js` starts the server and connects the routes. The database, LLM client, and helpers in `backend/`, along with `public/app.js` and `public/shared.js`, are shared files; coordinate changes to them. Generated quiz answers are retained on the server until the attempt is submitted. Attempts and notes persist in SQLite. The example timer is five minutes for the whole quiz and submits unanswered questions when time runs out; confirm this behavior with the team.

## Remaining integration work

- Agree on individual file ownership and commit each person's work from their own account.
- Add provider-specific error reporting and stronger grounding checks against note excerpts; structured JSON validation does not guarantee factual accuracy.
- Confirm upload limits, timer behavior, result history navigation, weak-topic definition and final demo flow.
- Prepare `PROMPTS.md`, slides and the change request during the event. Update this README with final setup, provider/model, team usernames and unfinished work.
