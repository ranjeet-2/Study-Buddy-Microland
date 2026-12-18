import { $, el, api, run, sel } from './shared.js';
export function initStudy() {
$('#generate-study').onclick=()=>run(async()=>{const d=await api('/api/study','POST',{note_id:sel.value}),out=$('#study-output');out.replaceChildren(el('h3','Summary'),el('p',d.summary),el('h3','Key concepts'));const ul=el('ul');d.concepts.forEach(x=>ul.append(el('li',x)));out.append(ul,el('h3','Flashcards'));const grid=el('div',undefined,'grid');d.flashcards.forEach(c=>{const b=el('button',c.front,'card secondary');let flipped=false;b.onclick=()=>{flipped=!flipped;b.textContent=flipped?c.back:c.front};grid.append(b)});out.append(grid)});
}
