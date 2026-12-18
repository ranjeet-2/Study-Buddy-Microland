import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(fileURLToPath(import.meta.url));
if (existsSync(path.join(root, '.env'))) process.loadEnvFile(path.join(root, '.env'));
const db = new DatabaseSync(path.join(root, 'studybuddy.sqlite'));
db.exec(`CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY, title TEXT NOT NULL, subject TEXT NOT NULL, content TEXT NOT NULL, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS attempts (id INTEGER PRIMARY KEY, note_id INTEGER, created_at TEXT NOT NULL, score INTEGER NOT NULL, total INTEGER NOT NULL, details TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS quizzes (id TEXT PRIMARY KEY, note_id INTEGER NOT NULL, questions TEXT NOT NULL, created_at TEXT NOT NULL);`);
if (!db.prepare('SELECT COUNT(*) AS n FROM notes').get().n) {
  for (const [filename, title, subject] of [['notes_computer_networks.md','Computer Networks','Computer Networks'],['notes_dbms.md','DBMS','DBMS'],['notes_operating_systems.md','Operating Systems','Operating Systems']]) {
    const file = path.join(root, 'data', filename);
    if (existsSync(file)) db.prepare('INSERT INTO notes (title,subject,content,created_at) VALUES (?,?,?,?)').run(title, subject, readFileSync(file,'utf8'), new Date().toISOString());
  }
}
const send = (res, status, data) => {res.writeHead(status, {'Content-Type':'application/json; charset=utf-8'}); res.end(JSON.stringify(data));};
async function body(req) { let s=''; for await (const chunk of req) {s+=chunk; if(s.length>200000) throw new Error('Input is too large.');} return JSON.parse(s || '{}'); }
function note(id) {return db.prepare('SELECT * FROM notes WHERE id=?').get(Number(id));}
async function generate(prompt) {
  const providers = [
    {key:process.env.GROQ_API_KEY, model:process.env.GROQ_MODEL||'openai/gpt-oss-20b', url:'https://api.groq.com/openai/v1/chat/completions'},
    {key:process.env.GEMINI_API_KEY, model:process.env.GEMINI_MODEL||'gemini-3.8-flash', url:'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions'}
  ];
  for (const p of providers) {
    if (!p.key) continue;
    try {
      const response = await fetch(p.url,{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${p.key}`},body:JSON.stringify({model:p.model,messages:[{role:'system',content:'Return only valid JSON. Use only the supplied notes; do not invent facts.'},{role:'user',content:prompt}]}),signal:AbortSignal.timeout(25000)});
      if(!response.ok) continue;
      const data=await response.json(); const raw=data.choices?.[0]?.message?.content;
      if(!raw) continue;
      return JSON.parse(raw.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''));
    } catch { /* Try next provider. */ }
  }
  throw new Error('AI unavailable or returned invalid JSON. Check keys, quota or connection and try again.');
}
const text = x => typeof x === 'string' && x.trim().length > 0;
function quizValid(q, count, type) {return Array.isArray(q) && q.length===count && q.every(x=>text(x.question)&&text(x.topic)&&text(x.answer)&&text(x.explanation)&&x.type===type&&Array.isArray(x.options)&&x.options.every(text)&&x.options.includes(x.answer)&&(type==='mcq'?x.options.length===4:x.options.length===2&&x.options.includes('True')&&x.options.includes('False')));}
const pages = {'/':'index.html','/app.js':'app.js','/style.css':'style.css'};
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  try {
    if(req.method==='GET' && pages[url.pathname]) {const f=pages[url.pathname];res.writeHead(200,{'Content-Type':f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':'text/html; charset=utf-8'});return res.end(readFileSync(path.join(root,'public',f)));}
    if(req.method==='GET' && url.pathname==='/api/notes') return send(res,200,db.prepare('SELECT id,title,subject,created_at FROM notes ORDER BY id DESC').all());
    if(req.method==='POST' && url.pathname==='/api/notes') {const b=await body(req);if(!text(b.title)||!text(b.subject)||!text(b.content)) return send(res,400,{error:'Title, subject and note content are required.'});const r=db.prepare('INSERT INTO notes(title,subject,content,created_at) VALUES(?,?,?,?)').run(b.title.trim(),b.subject.trim(),b.content.trim(),new Date().toISOString());return send(res,201,{id:Number(r.lastInsertRowid)});}
    const match=url.pathname.match(/^\/api\/notes\/(\d+)$/);
    if(match && req.method==='GET') {const n=note(match[1]);return n?send(res,200,n):send(res,404,{error:'Note not found.'});}
    if(match && req.method==='DELETE') {db.prepare('DELETE FROM notes WHERE id=?').run(Number(match[1]));return send(res,200,{ok:true});}
    if(req.method==='POST' && url.pathname==='/api/study') {const b=await body(req), n=note(b.note_id);if(!n)return send(res,404,{error:'Select an existing note.'});const result=await generate(`From these notes create JSON {"summary":"...","concepts":["..."],"flashcards":[{"front":"...","back":"..."}]}. Include at least 8 flashcards. Notes:\n${n.content}`);if(!text(result.summary)||!Array.isArray(result.concepts)||!result.concepts.every(text)||!Array.isArray(result.flashcards)||result.flashcards.length<8||!result.flashcards.every(c=>text(c.front)&&text(c.back))) throw new Error('AI study content had an invalid format. Please retry.');return send(res,200,result);}
    if(req.method==='POST' && url.pathname==='/api/quizzes') {const b=await body(req),n=note(b.note_id), count=Number(b.count);if(!n||!Number.isInteger(count)||count<5||count>10||!['mcq','true_false'].includes(b.type)||!['easy','medium','hard'].includes(b.difficulty))return send(res,400,{error:'Select a note, 5–10 questions, difficulty and question type.'});const out=await generate(`Create exactly ${count} ${b.difficulty} ${b.type} questions answerable from these notes. Return JSON {"questions":[{"type":"${b.type}","topic":"...","question":"...","options":[...],"answer":"one of options","explanation":"..."}]}. MCQ must have four options, true_false must have exactly True and False. Notes:\n${n.content}`);if(!quizValid(out.questions,count,b.type))throw new Error('AI returned an invalid quiz. Please generate it again.');const id=crypto.randomUUID();db.prepare('INSERT INTO quizzes VALUES (?,?,?,?)').run(id,n.id,JSON.stringify(out.questions),new Date().toISOString());return send(res,200,{id,questions:out.questions.map(({answer,explanation,...q},i)=>({...q,id:i}))});}
    if(req.method==='POST' && url.pathname==='/api/attempts') {const b=await body(req), quiz=db.prepare('SELECT * FROM quizzes WHERE id=?').get(b.quiz_id);if(!quiz||!Array.isArray(b.answers))return send(res,400,{error:'Quiz or answers are invalid.'});const questions=JSON.parse(quiz.questions);if(b.answers.length!==questions.length||!b.answers.every((a,i)=>a===null||questions[i].options.includes(a)))return send(res,400,{error:'Answers do not match the quiz.'});const details=questions.map((q,i)=>({...q,selected:b.answers[i],correct:b.answers[i]===q.answer}));const score=details.filter(x=>x.correct).length;const r=db.prepare('INSERT INTO attempts(note_id,created_at,score,total,details) VALUES(?,?,?,?,?)').run(quiz.note_id,new Date().toISOString(),score,details.length,JSON.stringify(details));return send(res,201,{id:Number(r.lastInsertRowid),score,total:details.length,details});}
    if(req.method==='GET' && url.pathname==='/api/progress') {const rows=db.prepare('SELECT id,note_id,created_at,score,total,details FROM attempts ORDER BY id ASC').all().map(a=>({...a,details:JSON.parse(a.details)}));return send(res,200,rows);}
    send(res,404,{error:'Not found.'});
  } catch(e) {send(res, e instanceof SyntaxError?400:502,{error:e.message||'Request failed.'});}
});
server.listen(Number(process.env.PORT)||3000,'127.0.0.1',()=>console.log(`StudyBuddy running at http://127.0.0.1:${Number(process.env.PORT)||3000}`));
