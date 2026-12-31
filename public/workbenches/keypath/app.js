'use strict';
(()=>{const C=KeyPath,$=id=>document.getElementById(id),nodes={START:'lab-start',TEXT:'lab-text',CHECK:'lab-check',END:'lab-end'};let p=C.empty(),revision=0,dirty=false,prepared=null,selected=null,stepDraft=false;
function el(tag,s,cls){const e=document.createElement(tag);e.textContent=s??'';if(cls)e.className=cls;return e}
function status(s){$('status').textContent=s}
function run(fn){try{const v=fn();if(v&&typeof v.catch==='function')v.catch(e=>status(e.message))}catch(e){status(e.message)}}
function invalidate(){revision++;prepared=null;$('json').value='';$('download').disabled=true}
function clean(){if(dirty||stepDraft)throw Error('Commit or discard drafts first')}
function reset(){dirty=false;stepDraft=false;$('attempt-id').value='';$('route').value='FORWARD';$('observed').value='';selected=null;}
function current(){const a=C.evaluate(p).find(x=>x.id===selected);if(!a||a.complete)return null;return {attempt:a,step:a.steps[a.observations.length]}}
function render(){const rows=C.evaluate(p),history=$('history');history.replaceChildren();const steps=rows.flatMap(x=>x.steps);$('summary').textContent=rows.length+' attempts / '+rows.filter(x=>x.complete).length+' completed records / '+steps.filter(x=>x.result==='MATCH_REPORTED').length+' reported matches / '+steps.filter(x=>x.result==='MISMATCH_REPORTED').length+' reported mismatches / '+steps.filter(x=>x.result==='UNKNOWN_REPORTED').length+' reported unknown';
 for(const a of rows){const c=el('article',undefined,'card');c.append(el('strong',a.id+' / '+a.route+(a.complete?' / COMPLETE RECORD':' / IN PROGRESS')));for(const s of a.steps)c.append(el('p',(s.index+1)+'. '+s.from+' → '+s.action+' → expected '+s.expected+' / observed '+(s.observed??'not recorded')+' / '+s.result));if(!a.complete){const b=el('button','Continue '+a.id);b.addEventListener('click',()=>run(()=>{clean();selected=a.id;stepDraft=false;$('observed').value='';invalidate();render();status('Selected attempt; explicit practice start only.')}));c.append(b)}history.append(c)}
 if(!rows.length)history.append(el('p','No recorded attempts.'));
 const c=current();$('instructions').textContent=c?c.attempt.id+' / step '+(c.step.index+1)+': focus '+c.step.from+', press '+(c.step.action==='TAB'?'Tab':'Shift + Tab')+' once; expected '+c.step.expected+'. Manually report what you observed.':'Choose or create an incomplete attempt.';$('focus-start').disabled=$('record').disabled=!c;$('observed').disabled=!c;
}
function commit(next,keep=null){p=C.normalize(next);reset();selected=keep;invalidate();render();status('Local manual record updated. No independent accessibility verification.')}
for(const id of ['attempt-id','route'])$(id).addEventListener('input',()=>{dirty=true;invalidate();status('Attempt draft pending.')});
$('observed').addEventListener('input',()=>{stepDraft=true;invalidate();status('Manual observation draft pending.')});
$('start').addEventListener('click',()=>run(()=>{if(stepDraft)throw Error('Resolve observation draft first');const id=$('attempt-id').value;commit(C.start(p,id,$('route').value),id)}));
$('discard').addEventListener('click',()=>{dirty=false;stepDraft=false;$('attempt-id').value='';$('route').value='FORWARD';$('observed').value='';invalidate();render();status('Draft discarded.')});
$('focus-start').addEventListener('click',()=>run(()=>{if(dirty||stepDraft)throw Error('Resolve pending draft first');const c=current();if(!c)throw Error('Choose incomplete attempt');const target=$(nodes[c.step.from]);if(!target)throw Error('Practice widget unavailable');target.focus();}));
$('record').addEventListener('click',()=>run(()=>{if(dirty)throw Error('Resolve attempt draft first');const c=current();if(!c)throw Error('Choose incomplete attempt');commit(C.record(p,c.attempt.id,c.step.index,$('observed').value),c.attempt.id)}));
$('sample').addEventListener('click',()=>run(()=>{if(confirm('Replace book and drafts with invented manual observations?'))commit(C.sample())}));
$('clear').addEventListener('click',()=>run(()=>{if(confirm('Replace book and drafts with empty book? Export first.'))commit(C.empty())}));
function download(data,type,name){const url=URL.createObjectURL(new Blob([data],{type})),a=el('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)}
$('csv').addEventListener('click',()=>run(()=>{clean();download(C.csv(p),'text/csv','keypath-manual-observations.csv')}));
$('backup').addEventListener('click',()=>run(async()=>{clean();const r=revision,raw=await C.backup(p);if(r!==revision)throw Error('Book changed during backup');prepared=raw;$('json').value=raw;$('download').disabled=false;$('file-status').textContent='Prepared exact backup. No authority.'}));
$('download').addEventListener('click',()=>run(()=>{clean();if(!prepared)throw Error('Prepare current backup first');download(prepared,'application/json','keypath-attempts.json')}));
$('file').addEventListener('change',()=>{revision++;$('file-status').textContent='File selected, not applied.'});
$('import').addEventListener('click',()=>run(async()=>{const f=$('file').files[0];if(!f||f.size>C.MAX_BYTES)throw Error('Choose backup up to 64 KiB');const r=revision;let next;try{next=await C.restore(C.decode(new Uint8Array(await f.arrayBuffer())))}catch(e){$('file-status').textContent='Refused; book unchanged: '+e.message;return}if(r!==revision||$('file').files[0]!==f)throw Error('Book or selection changed during verification');if(!confirm('Validated bytes. Replace local attempt book and drafts?'))return;if(r!==revision||$('file').files[0]!==f)throw Error('Book changed; import refused');commit(next);$('file-status').textContent='Book restored. Observations remain manual.'}));
reset();render();
})();
