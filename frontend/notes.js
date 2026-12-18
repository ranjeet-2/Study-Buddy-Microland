import { $, el, api, run, sel } from './shared.js';
export function initNotes(page) {
async function loadNotes(){const notes=await api('/api/notes'),old=sel.value;sel.replaceChildren();if(!notes.length)sel.append(el('option','Add a note first'));for(const n of notes){const o=el('option',`${n.title} · ${n.subject}`);o.value=n.id;sel.append(o)}if(notes.some(n=>String(n.id)===old))sel.value=old;const list=$('#note-list');list.replaceChildren();for(const n of notes){const c=el('article',undefined,'card');c.append(el('h3',n.title),el('small',`${n.subject} · ${new Date(n.created_at).toLocaleDateString()}`));const row=el('div',undefined,'row'),choose=el('button','Select'),del=el('button','Delete','secondary');choose.onclick=()=>{sel.value=n.id;page('study')};del.onclick=()=>run(async()=>{await api(`/api/notes/${n.id}`,'DELETE');await loadNotes()});row.append(choose,del);c.append(row);list.append(c)}}
$('#upload').onchange=async e=>{const f=e.target.files[0];if(f){$('#notes-form [name=content]').value=await f.text();if(!$('#notes-form [name=title]').value)$('#notes-form [name=title]').value=f.name.replace(/\.[^.]+$/,'')}};
$('#notes-form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);run(async()=>{await api('/api/notes','POST',Object.fromEntries(f));e.target.reset();await loadNotes()})};
run(loadNotes);
}
