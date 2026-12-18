import { db } from './database.js';
const send = (res, status, data) => {res.writeHead(status, {'Content-Type':'application/json; charset=utf-8'}); res.end(JSON.stringify(data)); return true;};
async function body(req) { let s=''; for await (const chunk of req) {s+=chunk; if(s.length>200000) throw new Error('Input is too large.');} return JSON.parse(s || '{}'); }
function note(id) {return db.prepare('SELECT * FROM notes WHERE id=?').get(Number(id));}

export { send, body, note };
export const text = x => typeof x === 'string' && x.trim().length > 0;
