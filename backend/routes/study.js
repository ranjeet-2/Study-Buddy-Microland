import { send, body, note, text } from '../shared.js';
import { db } from '../database.js';
import { generate } from '../llm.js';
export async function studyRoutes(req, res, url) {
if(req.method==='POST' && url.pathname==='/api/study') {const b=await body(req), n=note(b.note_id);if(!n)return send(res,404,{error:'Select an existing note.'});const result=await generate(`From these notes create JSON {"summary":"...","concepts":["..."],"flashcards":[{"front":"...","back":"..."}]}. Include at least 8 flashcards. Notes:\n${n.content}`);if(!text(result.summary)||!Array.isArray(result.concepts)||!result.concepts.every(text)||!Array.isArray(result.flashcards)||result.flashcards.length<8||!result.flashcards.every(c=>text(c.front)&&text(c.back))) throw new Error('AI study content had an invalid format. Please retry.');return send(res,200,result);}
return false;
}
