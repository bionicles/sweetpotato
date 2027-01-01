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
near(r.hours,29.1);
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
const state={version:data.version,quality:"",p:next,completed:[{p,csv:filled}],demo:true,roster,done:[]};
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

const q=t.quality;
const spec={years:1,rules:[{key:'dry_pct',min:30,max:35}]};
const restricted={...p,buyer:spec},header=q.template(restricted,roster).split('\r')[0];
const quality=[header,...roster.slice(1,6).map((l,i)=>[p.site,l.id,'2026-10-10','2027-03-31','Plot-'+i,'dry_pct','Plot sheet',[30,35,33,29,null][i]].join(','))].join('\n');
const evaluate=(text,plan=restricted,ledger=[])=>q.screen(plan,roster,ledger,text);
const audit=evaluate(quality);
assert.deepEqual(audit.eligible,p.picks);
assert.match(audit.tests[4].checks[0].reason,/missing/);
assert.equal(m.search(restricted,roster,[],audit).feasible,18);
assert.throws(()=>m.search(restricted,roster,[]));
const late=quality.replaceAll('2027-03-31','2027-04-01');
assert.equal(evaluate(late).excluded,5);
assert.equal(m.search(restricted,roster,[],evaluate(late)).best,null);
assert.equal(evaluate(quality.replace('Plot sheet','Scale')).eligible.length,0);
assert.equal(evaluate(quality,{...p,buyer:{...spec,years:2}}).eligible.length,0);
assert.equal(evaluate(quality.replaceAll('2026-10-10','2027-01-01')).eligible.length,0);
assert.equal(evaluate(quality.replaceAll('2026-10-10','2027-01-01')).excluded,5);
assert.equal(q.records(quality.replace('dry_pct,Plot sheet,30','redness,Color,-30'),p.site,roster)[0].value,-30);
for(const bad of [quality.replace('Plot-1','Plot-0'),quality.replace('Plot-1,dry_pct','Plot-0,texture'),
  quality.replace('2026-10-10','2026-11-31'),quality.replace('30\n','-2\n'),quality.replace(p.site,'Elsewhere'),
  quality.replace('dry_pct','__proto__'),quality.replace('Plot sheet','=1+1')])assert.throws(()=>evaluate(bad));
assert.throws(()=>q.validate({...spec,rules:spec.rules.concat(spec.rules)}));
assert.throws(()=>q.validate({...spec,years:0}));
const known={...obs[2],id:p.picks[0],date:'2026-10-10',available:'2027-03-31',plot:'Plot-0',dm:31};
assert.deepEqual(evaluate('',restricted,[known]).eligible,[p.picks[0]]);
assert.deepEqual(evaluate(quality,restricted,[known]).eligible,p.picks.slice(1));
assert.equal(evaluate(quality,restricted,[{...known,dm:null}]).tests[0].checks[0].plots,1);
assert.deepEqual(evaluate(quality,restricted,[{...known,plot:'Extra',dm:27}]).eligible,p.picks.slice(1));
assert.deepEqual(evaluate(quality,restricted,[{...known,available:'2027-04-01'}]),audit);
for(const start of data.bounds.start)assert.deepEqual(test({...p,start},[{...known,available:'2027-04-01'}]),test({...p,start}));
const saved={...state,quality,p:{...next,buyer:spec}};
assert.deepEqual(t.restore(JSON.stringify(saved)),saved);
const legacy=structuredClone(state);
legacy.version='0.5.0';delete legacy.p.book;delete legacy.completed[0].p.book;delete legacy.quality;delete legacy.p.buyer;delete legacy.completed[0].p.buyer;
assert.deepEqual(t.restore(JSON.stringify(legacy)),state);
legacy.completed[0].csv=filled.replaceAll('2027-09-30','2028-05-03');
assert.throws(()=>t.restore(JSON.stringify(legacy)),/cutoff/);

const words=[0,4294967295,3];
const draw=q.sample(restricted,audit,()=>words.shift());
assert.equal(words.length,1);
assert.deepEqual(draw.selected,[{group:'Outside range',id:'SP04',size:1},{group:'Check evidence',id:'SP08',size:4}]);
assert.equal(draw.log.trim().split('\r\n').length,6);
assert.equal(q.sample(p,evaluate('',p),()=>assert.fail()).selected.length,0);
const indices=[4294967295,2];
const three={tests:audit.tests.slice(4,7)};
assert.equal(q.sample(restricted,three,()=>indices.shift()).selected[0].id,'SP07');
assert.equal(indices.length,0);

// Different field, machine and labor bottlenecks, including inclusive dates.
const {lots,bookings}=practiceWork(m,p,roster);
const withBook=(rows,options={})=>({...p,book:{...p.book,rows,...options}});
const entry=(key,from,qty=1,to=from,line='')=>({source:'Other',from,to,key,qty,line});
const dayOf=i=>r.jobs[i].date;
assert.equal(test(withBook([entry('staff',dayOf(7),2.2)])).blocked.length,0);
assert.equal(test(withBook([entry('staff',dayOf(7),2.3)])).blocked.length,1);
assert.equal(test(withBook([entry('harvester',dayOf(7))])).blocked.length,1);
assert.equal(test(withBook([entry('away',dayOf(7),1,dayOf(7),'Harvest crew')])).blocked.length,1);
assert.equal(test(withBook([entry('away',dayOf(7),1,dayOf(7),'Someone else')])).blocked.length,0);
assert.equal(test(withBook([entry('land','2027-06-09',1000,'2027-06-23'),entry('land','2027-06-23',700)])).land.short,100);
assert.equal(test(withBook([entry('land',m.day(dayOf(7),1),3000)])).land.short,0);
assert.equal(test(withBook([entry('land',dayOf(7),3000)])).land.short,1400);
assert.equal(test(withBook([entry('land','2027-05-12',1600)])).land.short,0);
assert.equal(test(withBook([entry('land','2027-05-12',1601)])).land.short,1);
assert.deepEqual(test(withBook(lots,{requireStock:true})).shortages.map(l=>l.short),[1,150]);
assert.equal(test(withBook(lots.slice(1),{requireStock:true})).shortages[0].id,roster[0].id);
const delayed=withBook([entry('closed',dayOf(1))],{flex:true});
assert.equal(m.tasks(delayed)[1].date,m.day(dayOf(1),-1));
assert(t.ical(delayed).includes('DTSTART;VALUE=DATE:20270430'));
assert(t.ical(withBook([entry('closed',dayOf(3))],{flex:true})).includes('[CONFLICT]'));
const moved=withBook([entry('closed',dayOf(1)),entry('closed',m.day(dayOf(1),-1))],{flex:true});
assert.equal(m.tasks(moved)[1].date,m.day(dayOf(1),1));
const raw=t.work.write(p,lots.concat(bookings));
const loaded=t.work.parse(raw,p,roster);
assert(loaded.requireStock);
assert.deepEqual(loaded.rows,lots.concat(bookings));
assert.throws(()=>t.work.parse(raw,{...p,book:loaded},roster));
for(const bad of [raw.replace(p.site,'Wrong'),raw.replace('Example batch',p.book.name),raw.replace('2027','2028'),
    raw.replace('slips','unknown'),raw.replace('slips,150','slips,1.5'),raw.replace('slips,150,Check','slips,150,Unknown')]){
 assert.throws(()=>t.work.parse(bad,p,roster))
}
const bookedState={...state,p:{...next,book:{...p.book,name:'New trial'}},completed:[{p:{...p,book:loaded},csv:filled}]};
assert.deepEqual(t.restore(JSON.stringify(bookedState)),bookedState);
const v6=structuredClone(state);
v6.version='0.6.0';delete v6.p.book;delete v6.completed[0].p.book;
assert.deepEqual(t.restore(JSON.stringify(v6)),state);
for(const [offset,title,role,fixed,each] of data.jobs){
 for(const n of [fixed,each])assert.equal(Number(n.toFixed(2)),n);
}

const later={...p,book:{...p.book,decision:'04-04'}};
assert(m.tasks({...later,start:'05-01'})[0].why.includes('before planning date'));
assert.equal(m.tasks({...later,start:'05-01',book:{...later.book,flex:true}})[0].date,'2027-04-04');
assert.deepEqual(test(later).weather,r.weather);
assert.throws(()=>t.check({...p,book:{...p.book,decision:'05-02'}},roster));
assert.throws(()=>t.check({...p,book:{...p.book,decision:'02-29'}},roster));

// Printed 2018 and 2019 season dates and the same comparison line at two ages.
const june={...p,start:'06-19',year:2019,days:120};
t.check(june,roster);
assert.equal(m.harvest(june),'2019-10-17');
const season=m.search(june,roster,[]);
assert.equal(season.tried,1792);
assert.equal(season.rainOnly.p.water,0);
near(season.rainOnly.paid,m.search({...june,waterBudget:0},roster,[]).best.paid);
near(test(june).weather.find(w=>w.year===2019).rain,582.1);
const june18={...june,start:'06-20',year:2018};
near(test(june18).weather.find(w=>w.year===2018).rain,468.7);
assert.equal(m.harvest(june18),'2018-10-18');
const priorId=all[2].id,plotGroup=all.filter(o=>o.id===priorId);
const forecastLast=previousHarvest(next,priorId,all,m.cutoff(next));
near(forecastLast.total,plotGroup.reduce((s,o)=>s+o.pounds*43560/o.area,0)/plotGroup.length);
assert.equal(previousHarvest(next,priorId,plotGroup.map((o,i)=>i?o:{...o,available:m.cutoff(next)}),m.cutoff(next)),null);
assert.equal(previousHarvest(next,priorId,plotGroup.map((o,i)=>i?o:{...o,status:'missing'}),m.cutoff(next)),null);
assert.equal(previousHarvest({...next,year:2029},priorId,plotGroup,'2029-04-01'),null);
const repeated=t.score(test(next,all),all);
const report=compareHarvests(repeated);
assert.equal(report.n,12);
assert.equal(report.rows.length,2);
assert.equal(compareHarvests(t.score(r,all)).n,0);
assert.equal(reviewFile(repeated,t.csv).trim().split('\n').length,13);
const v7=structuredClone(state);v7.version='0.7.0';
assert.deepEqual(t.restore(JSON.stringify(v7)),state);
assert.deepEqual(t.restore(JSON.stringify({...state,version:'0.8.0'})),state);
const seasonEstimate=recentSite(next,all,m.cutoff(next));
near(seasonEstimate.total,all.reduce((s,o)=>s+plotRate(o,'pounds'),0)/all.length);
assert.equal(recentSite({...next,year:2031},all,'2031-04-01'),null);
assert.equal(recentSite(next,all.map(o=>({...o,available:m.cutoff(next)})),m.cutoff(next)),null);
const twoYears=all.concat(all.map(o=>({...o,plot:o.plot.replace('2027','2026'),pounds:o.pounds*2})));
near(recentSite(next,twoYears,m.cutoff(next)).total,seasonEstimate.total*1.5);
const fake=t.history.example(),checkHistory=transferStudy();
assert.equal(t.history.parse(fake).length,64);
for(const invalid of [fake.replace('test','check'),fake.replace('Farm A','<b>'),fake.replace('Farm A','farm a'),
 fake.replace('2022','202.2'),fake+fake.split('\r\n')[1],fake.replace('Line 1','-cmd'),fake.replace(/,\d+,\d+\r\n/,',1,2\r\n')])
 assert.throws(()=>t.history.parse(invalid));
const zero=t.history.parse(fake.replace(/,\d+,\d+\r\n/,',0,0\r\n'))[0];
assert.equal(zero.commercial,0);
const demoRows=t.history.parse(fake).map(r=>({...r,value:r.commercial}));
const output=checkHistory.collect(demoRows),evaluation=checkHistory.evaluate(output.cells);
assert.equal(evaluation.n,24);
assert.equal(t.history.predictions(output.detail,evaluation.choices,checkHistory.labels).trim().split('\n').length,25);
