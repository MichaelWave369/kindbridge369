(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.AccessPrint=factory();})(globalThis,function(){
'use strict';
const SCHEMA='accessprint369.card.v1',MAX_STEPS=24,MAX_BYTES=65536,ID=/^[A-Z][A-Z0-9_-]{0,23}$/;
const ICONS=Object.freeze(['NONE','CIRCLE','SQUARE','BOOK','BAG','PENCIL','CLOCK','CUP']),SIZES=Object.freeze([18,24,32,40]);
function fail(s){throw Error(s)}
function exact(o,k){if(!o||typeof o!=='object'||Array.isArray(o)||Object.keys(o).length!==k.length||!k.every(x=>Object.hasOwn(o,x)))fail('Unexpected or missing fields')}
function text(s,max){if(typeof s!=='string'||s.length<1||s.length>max||s!==s.trim()||!/^[A-Za-z0-9][A-Za-z0-9 .,_!?()-]*$/.test(s))fail('Enter a required plain text label, letter/digit first, within limit')}
function id(s){if(typeof s!=='string'||!ID.test(s))fail('Use uppercase alias, letter first, max 24')}
function empty(){return {schema:SCHEMA,title:'Untitled routine',size:24,steps:[]}}
function normalize(p){exact(p,['schema','title','size','steps']);if(p.schema!==SCHEMA||!SIZES.includes(p.size)||!Array.isArray(p.steps)||p.steps.length>MAX_STEPS)fail('Invalid card, size or capacity');text(p.title,60);const ids=new Set();const steps=p.steps.map(s=>{exact(s,['id','label','icon','checkbox']);id(s.id);text(s.label,100);if(ids.has(s.id)||!ICONS.includes(s.icon)||typeof s.checkbox!=='boolean')fail('Duplicate ID, invalid icon or checkbox');ids.add(s.id);return {...s}});return {schema:SCHEMA,title:p.title,size:p.size,steps}}
function settings(p,title,size){return normalize({...normalize(p),title,size})}
function add(p,row){p=normalize(p);return normalize({...p,steps:[...p.steps,row]})}
function edit(p,row){p=normalize(p);if(!p.steps.some(s=>s.id===row.id))fail('Unknown step');return normalize({...p,steps:p.steps.map(s=>s.id===row.id?row:s)})}
function remove(p,id){p=normalize(p);if(!p.steps.some(s=>s.id===id))fail('Unknown step');return normalize({...p,steps:p.steps.filter(s=>s.id!==id)})}
function move(p,id,direction){p=normalize(p);const i=p.steps.findIndex(s=>s.id===id);if(i<0||![-1,1].includes(direction)||i+direction<0||i+direction>=p.steps.length)fail('Unknown step or movement outside order');const steps=[...p.steps];[steps[i],steps[i+direction]]=[steps[i+direction],steps[i]];return normalize({...p,steps})}
function model(p){p=normalize(p);return {...p,steps:p.steps.map((s,i)=>({...s,position:i+1}))}}
function sample(){return normalize({schema:SCHEMA,title:'Invented reading corner',size:32,steps:[{id:'STEP-A',label:'Choose a book',icon:'BOOK',checkbox:true},{id:'STEP-B',label:'Place a bookmark',icon:'PENCIL',checkbox:true},{id:'STEP-C',label:'Set the book in the bag',icon:'BAG',checkbox:false}]})}
function csv(p){const r=model(p),rows=[['title','type_points','position','id','step_label','pictogram','printed_checkbox'],...r.steps.map(s=>[r.title,r.size,s.position,s.id,s.label,s.icon,s.checkbox?'YES':'NO'])];return rows.map(x=>x.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n'}
function canonical(v){if(v===null||typeof v!=='object')return JSON.stringify(v);if(Array.isArray(v))return '['+v.map(canonical).join(',')+']';return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}'}
async function digest(v){if(!globalThis.crypto?.subtle)fail('SHA-256 unavailable');return Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(v))),b=>b.toString(16).padStart(2,'0')).join('')}
async function backup(p){const payload={schema:'accessprint369.backup.v1',authority:'NONE',card:normalize(p)};return canonical({payload,sha256:await digest(canonical(payload))})}
async function restore(raw){if(typeof raw!=='string'||new TextEncoder().encode(raw).length>MAX_BYTES)fail('Backup too large');let e;try{e=JSON.parse(raw)}catch{fail('Invalid JSON')}exact(e,['payload','sha256']);exact(e.payload,['schema','authority','card']);if(e.payload.schema!=='accessprint369.backup.v1'||e.payload.authority!=='NONE'||typeof e.sha256!=='string'||!/^[a-f0-9]{64}$/.test(e.sha256))fail('Invalid envelope');const p=normalize(e.payload.card);if(raw!==canonical(e)||canonical(p)!==canonical(e.payload.card))fail('Noncanonical backup');if(await digest(canonical(e.payload))!==e.sha256)fail('Hash mismatch');return p}
function decode(bytes){if(!(bytes instanceof Uint8Array)||bytes.byteLength>MAX_BYTES)fail('Invalid or oversized file');return new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes)}
return {MAX_STEPS,MAX_BYTES,ICONS,SIZES,empty,normalize,settings,add,edit,remove,move,model,sample,csv,canonical,digest,backup,restore,decode};
});
