export const $=s=>document.querySelector(s);
export const status=$('#status');
export const sel=$('#selected-note');
export const el=(tag,txt,cls)=>{const x=document.createElement(tag);if(txt!==undefined)x.textContent=txt;if(cls)x.className=cls;return x};
export async function api(url,method='GET',data){const r=await fetch(url,{method,headers:{'Content-Type':'application/json'},...(data?{body:JSON.stringify(data)}:{})});const d=await r.json();if(!r.ok)throw Error(d.error||'Request failed');return d}
export async function run(fn){status.textContent='Working…';try{await fn();status.textContent=''}catch(e){status.textContent=e.message}}
