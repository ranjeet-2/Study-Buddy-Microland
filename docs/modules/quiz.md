# Quiz Setup & Quiz

Owner: Ranjeet

## Purpose

Generates 5–10 questions with selected difficulty and MCQ or true/false type, and displays one question at a time. The five-minute timer submits unanswered questions on expiry.

## Files

- Frontend: [`frontend/quiz.js`](../../frontend/quiz.js)
- Backend: [`backend/routes/quiz.js`](../../backend/routes/quiz.js)

## API

`POST /api/quizzes with note_id, count, difficulty and type`

## Behavior and limitations

The server validates the count, question type, fields, options and answer membership. Quiz answers remain server-side until submission. Validation does not prove a question is grounded in the note.

Return to the [project README](../../README.md) for setup and shared configuration.
