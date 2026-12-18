import { send, body, note, text } from '../shared.js';
import { db } from '../database.js';
export async function progressRoutes(req, res, url) {
if(req.method==='GET' && url.pathname==='/api/progress') {const rows=db.prepare('SELECT id,note_id,created_at,score,total,details FROM attempts ORDER BY id ASC').all().map(a=>({...a,details:JSON.parse(a.details)}));return send(res,200,rows);}
return false;
}
