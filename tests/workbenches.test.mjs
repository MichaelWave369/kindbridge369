import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
const pin={"keypath":{"app.js":"5f40cccbda74d66b601b9177466ce32fd8549980360816aac798c16dc34f40f9","core.js":"7f5b403bbacf690616eb566eebefecbe60a77fc0e098b8367e8815734155fa13","index.html":"5fe23c7540646f1c46e3c0e04da7d90414c941bdb5bd38e981a7257ac5b5fe7d","LICENSE":"80e84604ad37169eadbb79913e94ec200267f8c8b505fbe9c50a8ca00ef195b5","README.md":"85feab93628c551a72cc138ba7c64727689e5826ef153812f58e0cd495fd2d5d","style.css":"18060393ea428c92f55981c045744cb459b6d2dae2fc4a3fae040669841a5776","test.cjs":"9fa56676323e54c0913fb0cf9a13c91660985662557ce9404c45ac403d65bd43"},"accessprint":{"app.js":"656acc5d6ad213b2673bfc9aab4e8573dee206edf8f59ced60ba4d13febde2c8","core.js":"090cdf62e4829830aa2ea9660275084b8f1fbfc4a406ab4bf70e8c19749f3837","index.html":"dc837bb57f04bb33b0dc5bb581ea52c0d3724d402b231d24b5304832d01e8fd7","LICENSE":"80e84604ad37169eadbb79913e94ec200267f8c8b505fbe9c50a8ca00ef195b5","README.md":"d4c0a39ff04f08f644b9304f1d516108d27f61ff7e63acefde6955ddf3debe83","style.css":"b382c9f368f5e24ff384780d769b3ba943a1030d92e081e8ec71d694cd2f934d","test.cjs":"7e4ca03d174e2c74f01516ef2055e3b017684fa29283457df4d9277b5fa531ed"}};
const root=join(process.cwd(),'public','workbenches');
for(const [name,files] of Object.entries(pin)){
 test(name+' exact reviewed source pins and separate static boundary',()=>{
  const d=join(root,name);
  assert.deepEqual(readdirSync(d).sort(),[...Object.keys(files),'package.json'].sort());
  for(const [f,sha] of Object.entries(files))assert.equal(createHash('sha256').update(readFileSync(join(d,f))).digest('hex'),sha,name+'/'+f);
  assert.equal(readFileSync(join(d,'package.json'),'utf8'),'{"type":"commonjs"}\n');
  assert.match(readFileSync(join(d,'index.html'),'utf8'),/connect-src 'none'/);
  assert.doesNotMatch(readFileSync(join(d,'app.js'),'utf8'),/fetch\s*\(|localStorage|postMessage\s*\(|BroadcastChannel|AudioContext|MediaRecorder|dispatchEvent\s*\(/);
 });
 test(name+' retained standalone suite',()=>{
  const env={...process.env};delete env.NODE_TEST_CONTEXT;
  const r=spawnSync(process.execPath,['--test','--test-reporter=spec','test.cjs'],{cwd:join(root,name),env,encoding:'utf8',timeout:30000,windowsHide:true});
  assert.equal(r.status,0,r.stdout+'\n'+r.stderr);
  assert.ok(r.stdout.includes('pass 5'),r.stdout+'\n'+r.stderr);
  assert.ok(r.stdout.includes('fail 0'),r.stdout+'\n'+r.stderr);
  console.log(name+' retained tool groups:\n'+r.stdout);
 });
}
test('ElderTech and Print Shelf links local separate sessions, Pocket Plan preserved',()=>{
 const s=readFileSync('src/App.tsx','utf8'),p=readFileSync('public/print/index.html','utf8');
 for(const name of Object.keys(pin))assert.ok(s.includes("import.meta.env.BASE_URL + 'workbenches/"+name+"/index.html'"));
 assert.match(s,/Nothing is shared automatically with KindBridge or Pocket Plan/);
 assert.match(s,/target="_blank" rel="noopener noreferrer">Open keyboard practice/);
 assert.match(s,/target="_blank" rel="noopener noreferrer">Open routine card editor/);
 assert.match(p,/href="\.\.\/workbenches\/accessprint\/index\.html" target="_blank" rel="noopener noreferrer"/);
 assert.match(p,/href="pocket-plan\.html"/);
});
