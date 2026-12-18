import { send, body, note, text } from '../shared.js';
import { db } from '../database.js';
export async function notesRoutes(req, res, url) {
const match=url.pathname.match(/^\/api\/notes\/(\d+)$/);
if(req.method==='GET' && url.pathname==='/api/notes') return send(res,200,db.prepare('SELECT id,title,subject,created_at FROM notes ORDER BY id DESC').all());
if(req.method==='POST' && url.pathname==='/api/notes') {const b=await body(req);if(!text(b.title)||!text(b.subject)||!text(b.content)) return send(res,400,{error:'Title, subject and note content are required.'});const r=db.prepare('INSERT INTO notes(title,subject,content,created_at) VALUES(?,?,?,?)').run(b.title.trim(),b.subject.trim(),b.content.trim(),new Date().toISOString());return send(res,201,{id:Number(r.lastInsertRowid)});}
if(match && req.method==='GET') {const n=note(match[1]);return n?send(res,200,n):send(res,404,{error:'Note not found.'});}
if(match && req.method==='DELETE') {db.prepare('DELETE FROM notes WHERE id=?').run(Number(match[1]));return send(res,200,{ok:true});}
return false;
}
