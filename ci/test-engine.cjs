const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const dir = process.env.EXTENSION_DIR || 'extension';
const manifest = JSON.parse(fs.readFileSync(`${dir}/manifest.json`, 'utf8'));
assert.equal(manifest.manifest_version, 3);
assert.equal(manifest.version, '14.0.0');
for (const f of [manifest.background.service_worker,'dashboard.html','dashboard.js','bank.js','statistics.js','local-ai.js','engine.js']) assert.ok(fs.existsSync(`${dir}/${f}`), f);
const ctx = vm.createContext({console});
for (const f of ['local-ai.js','engine.js','bank.js','statistics.js']) vm.runInContext(fs.readFileSync(`${dir}/${f}`,'utf8'),ctx,{filename:f});
vm.runInContext(`globalThis.result = (() => {
 const prefix=run(seed.slice(0,-1));
 const all=run(seed);
 const rows=seed.length;
 const last=seed.at(-1);
 const ticketOk=all.next.length===3 && all.next.every(t=>valid(t.numbers)&&t.p.length===N&&t.p.every(p=>Number.isFinite(p)&&p>=0&&p<=1)&&Math.abs(sum(t.p)-K)<1e-6)&&new Set(all.next.map(t=>t.numbers.join(','))).size===3;
 let checked=0;
 for (const m of models) {
  const expected=scores(candidate(prefix.s,m,prefix.stats).p,last);
  const old=prefix.stats[m.id], now=all.stats[m.id];
  if(now.n!==old.n+1 || Math.abs(avg(now,'b')*now.n-avg(old,'b')*old.n-expected)>1e-8) throw Error('progressive mismatch '+m.id);
  checked++;
 }
 return {rows,models:models.length,ai:all.ai.length,features:all.features.length,steps:all.ai.map(a=>a.steps),ticketOk,checked};
})()`,ctx,{timeout:180000});
const r=ctx.result;
assert.equal(r.rows,705);assert.equal(r.models,60);assert.equal(r.ai,15);assert.equal(r.features,19);assert.ok(r.steps.every(n=>n===704));assert.equal(r.ticketOk,true);assert.equal(r.checked,60);
console.log('PASS',JSON.stringify(r));
