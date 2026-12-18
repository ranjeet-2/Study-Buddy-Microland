import http from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { send } from './backend/shared.js';
import { notesRoutes } from './backend/routes/notes.js';
import { studyRoutes } from './backend/routes/study.js';
import { quizRoutes } from './backend/routes/quiz.js';
import { resultsRoutes } from './backend/routes/results.js';
import { progressRoutes } from './backend/routes/progress.js';
const root = path.dirname(fileURLToPath(import.meta.url));
if (existsSync(path.join(root, '.env'))) process.loadEnvFile(path.join(root, '.env'));
const pages = Object.fromEntries(['app.js','shared.js','notes.js','study.js','quiz.js','results.js','progress.js','style.css'].map(file=>[`/${file}`,file]));
pages['/'] = 'index.html';
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  try {
    if(req.method==='GET' && pages[url.pathname]) {const f=pages[url.pathname];res.writeHead(200,{'Content-Type':f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':'text/html; charset=utf-8'});return res.end(readFileSync(path.join(root,'frontend',f)));}
    for (const route of [notesRoutes, studyRoutes, quizRoutes, resultsRoutes, progressRoutes]) {
      if (await route(req, res, url)) return;
    }
    send(res,404,{error:'Not found.'});
  } catch(e) {send(res, e instanceof SyntaxError?400:502,{error:e.message||'Request failed.'});}
});
server.listen(Number(process.env.PORT)||3000,'127.0.0.1',()=>console.log(`StudyBuddy running at http://127.0.0.1:${Number(process.env.PORT)||3000}`));
