const assert=require('node:assert/strict'),data=JSON.parse(require('node:fs').readFileSync(0,'utf8'));
const m=makePlanner(data),p=m.defaults,roster=m.lines,t=recordTools(data,m);
const test=(v=p,history=[])=>m.run(v,roster,history)(v.picks),r=test();
const near=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' differs from '+b);
assert.deepEqual(test(),r);
assert.equal(m.plant(p),'2027-05-15');
assert.equal(m.harvest(p),'2027-08-28');
assert.equal(r.jobs.length,12);
assert.equal(r.jobs[7].date,m.harvest(p));
assert.equal(t.ical(p).split('BEGIN:VEVENT').length,13);
assert.equal(r.area,2400);
assert.equal(r.water,0);
assert.equal(r.risks.length,0);
near(r.hours,29.6);
near(r.stats.variety,data.expected);
assert.equal(m.genetics([{markers:null}]),null);
const ends=[0,6].map(v=>({markers:Array(30).fill(v)}));
near(m.genetics(ends).kept,30);
near(m.genetics([ends[0],ends[0]]).kept,0);
near(m.genetics(ends).variety,.5);
assert.equal(test({...p,pass:0}).paid,0);
assert.equal(test({...p,loss:100}).paid,0);
near(test({...p,price:0}).net,-r.cost);
assert.equal(test({...p,rain:0}).weather.every(w=>w.rain===0),true);
assert.equal(test({...p,rain:0,water:1}).paid>test({...p,rain:0}).paid,true);
assert.equal(test({...p,rain:0,water:1,response:0}).paid,test({...p,rain:0,response:0}).paid);
assert.deepEqual(m.distribution({...p,minSale:100},[100]),{low:82,high:118,prob:.8});
for(const objective of ['net','paid','dry','low']){
 const found=m.search({...p,objective},roster,[]);
 assert.equal(found.tried,1008);
 assert(found.best[objective]>=r[objective]);
 assert.equal(found.best.risks.length,0)
}
for(const key of ['budget','hours','land'])assert.equal(m.search({...p,[key]:1},roster,[]).best,null);
const plots=m.plots(p,roster);
assert.equal(new Set(plots.map(x=>x.plot)).size,12);
for(let i=0;i<12;i+=4)assert.equal(new Set(plots.slice(i,i+4).map(x=>x.id)).size,4);
const sample=t.template(p,roster).trim().split('\r\n');
const filled=sample.map((line,i)=>!i?line:line.slice(0,-5)+'2027-09-30,'+(i===2?'missing,,,,':i===1?'failed,0,0,,0':'ok,100,75,25,66')).join('\n');
const obs=t.observations(filled,p,roster);
assert.equal(obs.length,12);
assert.equal(obs[1].pounds,null);
assert.equal(obs[0].pounds,0);
assert.deepEqual(test(p,obs),r);
const next={...p,year:p.year+1};
const updated=test(next,obs);
assert.equal(updated.selected.reduce((s,l)=>s+l.n,0),11);
assert.notEqual(updated.paid,r.paid);
assert.equal(t.score(r,obs)[1].error,null);
for(const bad of ['ok,0,0,','ok,50,51,','ok,,,','missing,1,,','failed,1,0,','ok,1,1,120','ok,20,10,25']){
 assert.throws(()=>t.observations(filled.replace('ok,100,75,25',bad),p,roster))
}
for(const date of ['2027-01-01','2027-09-31','2027-1-1'])assert.throws(()=>t.observations(filled.replace('2027-09-30',date),p,roster));
assert.throws(()=>t.observations(filled.replace(plots[0].plot,plots[1].plot),p,roster));
const state={version:data.version,p:next,completed:[{p,csv:filled}],demo:true,roster,done:[]};
assert.deepEqual(t.restore(JSON.stringify(state)),state);
assert.throws(()=>t.restore(JSON.stringify({...state,p})));
assert.throws(()=>t.restore(JSON.stringify({...state,p:{...next,pass:102}})));
assert.throws(()=>t.rosterCSV('line,markers\na,\nb,\nc,\nA,'));
assert.throws(()=>t.rosterCSV('line,markers\na,\nb,\nc,\n<img>,'));
const seed=nursery(p,data.responses);
assert.equal(nursery({...p,advance:100,nursery:1},data.responses).enough,0);
assert.deepEqual(seed,nursery(p,data.responses));
assert.equal(nursery(p,[[0,0,0]]).starts,0);
assert.equal(nursery(p,[[100,1,100]]).starts,p.attempts*6);
const w=waterTradeoffs(data.paired);
assert.equal(w.mix(0)[0].wet,Math.max(...data.paired.map(r=>r.wet)));
assert.equal(w.mix(1)[0].dry,Math.max(...data.paired.map(r=>r.dry)));
for(const region of w.regions){
 assert.equal(w.mix((region.low+region.high)/2)[0].line,region.leader)
}
assert.equal(w.regions[0].low,0);
assert.equal(w.regions.at(-1).high,1);

assert.equal(t.delivery(r,t.score(r,obs)),null);
const all=t.observations(filled.replace('missing,,,,','ok,100,75,25,66'),p,roster);
const d=t.delivery(r,t.score(r,all));
near(d.actual,11*66*43560/2400);
near(d.brier,(r.prob-1)**2);
assert.equal(t.delivery(r,t.score(r,all.map(x=>({...x,area:100})))),null);

const capped=test({...p,rain:0,water:1,waterBudget:20});
assert(capped.weather.every(w=>w.added<=20));
const rainOnly=m.search({...p,waterBudget:0},roster,[]);
assert.equal(rainOnly.best.p.water,0);
assert.equal(rainOnly.tried,504);
const severe=test({...p,rain:0,water:0});
assert(severe.paid<test({...p,rain:0,water:1,waterBudget:20}).paid);
assert(severe.paid<test({...p,rain:25}).paid);
assert.equal(test({...p,initial:0,rain:0}).paid,0);
near(r.paid,14053.88475502518);
