import { $, run } from './shared.js';
import { initNotes } from './notes.js';
import { initStudy } from './study.js';
import { initQuiz } from './quiz.js';
import { loadProgress } from './progress.js';

function page(id){document.querySelectorAll('.page').forEach(x=>x.hidden=x.id!==id);document.querySelectorAll('#nav button').forEach(x=>x.classList.toggle('active',x.dataset.page===id));if(id==='progress')run(loadProgress)}
$('#nav').onclick=e=>{if(e.target.dataset.page)page(e.target.dataset.page)};page('notes');
initNotes(page);
initStudy();
initQuiz(page);
