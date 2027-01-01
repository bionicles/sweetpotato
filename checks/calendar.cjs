// Execute the published protocol through the same planning functions as the browser.
const data=JSON.parse(require('node:fs').readFileSync(0,'utf8'));
const M=makePlanner(data),R=recordTools(data,M),p=M.defaults,roster=M.lines;
const {lots,bookings}=practiceWork(M,p,roster);
const results=[];
function compare(group,name,delta={},year=p.year,land=p.land){
 const options=[false,true].map(flex=>{
   const plan={...p,year,land,book:{...p.book,...delta,flex}};
   R.check(plan,roster);
   const original=M.run(plan,roster,[])(plan.picks);
   const {best,tried,feasible,conflicts}=M.search(plan,roster,[]);
   const res={group,name,year,land,mode:flex?'flexible':'fixed',tried,feasible,original_ok:Number(!original.risks.length),
     blocked_jobs:conflicts.dates,blocked_land:conflicts.land,blocked_stock:conflicts.stock,
     best_lb:best?.paid??'',plant:best?M.plant(best.p):'',harvest:best?M.harvest(best.p):'',
     water:best?.p.water??'',lines:best?.p.picks.join(' / ')??'',
     moved:best?best.jobs.filter(j=>j.original!==j.date).length:'',
     dates:best?best.jobs.map(j=>j.date).join(' / '):''};
   results.push(res);
   return res
 });
 if(options[0].feasible>options[1].feasible||options[0].best_lb>options[1].best_lb)throw Error('Lost an available choice')
}
compare('limits','empty');
compare('limits','weekdays',{weekdays:true});
compare('limits','neighbor',{rows:bookings});
compare('limits','supply',{rows:lots,requireStock:true});
compare('limits','combined',{rows:lots.concat(bookings),weekdays:true,requireStock:true});
for(let year=2027;year<=2054;year++)compare('years','weekdays',{weekdays:true},year);
for(const {date} of M.tasks(p))compare('closure',date,{rows:[{key:'closed',source:'Example closure',from:date,to:date,qty:1,line:''}]});
const extra=2*bookings.find(r=>r.key==='land').qty;
compare('more land','neighbor',{rows:bookings},p.year,extra);
compare('more land','combined',{rows:lots.concat(bookings),weekdays:true,requireStock:true},p.year,extra);
process.stdout.write(JSON.stringify(results));
