import { send, body, note, text } from '../shared.js';
import { db } from '../database.js';
export async function resultsRoutes(req, res, url) {
if(req.method==='POST' && url.pathname==='/api/attempts') {const b=await body(req), quiz=db.prepare('SELECT * FROM quizzes WHERE id=?').get(b.quiz_id);if(!quiz||!Array.isArray(b.answers))return send(res,400,{error:'Quiz or answers are invalid.'});const questions=JSON.parse(quiz.questions);if(b.answers.length!==questions.length||!b.answers.every((a,i)=>a===null||questions[i].options.includes(a)))return send(res,400,{error:'Answers do not match the quiz.'});const details=questions.map((q,i)=>({...q,selected:b.answers[i],correct:b.answers[i]===q.answer}));const score=details.filter(x=>x.correct).length;const r=db.prepare('INSERT INTO attempts(note_id,created_at,score,total,details) VALUES(?,?,?,?,?)').run(quiz.note_id,new Date().toISOString(),score,details.length,JSON.stringify(details));return send(res,201,{id:Number(r.lastInsertRowid),score,total:details.length,details});}
return false;
}
