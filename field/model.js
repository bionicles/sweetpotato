// Pure functions shared by the offline planner and the headless verification runs.
function makePlanner(data) {
 const cfg=Object.fromEntries(Object.entries(data.assumptions).map(([k,[v]])=>[k,v]));
 const total=a=>a.reduce((s,v)=>s+v,0), mean=a=>total(a)/a.length;
 const clamp=(v,low,high)=>Math.min(high,Math.max(low,v));
 const day=(date,n)=>new Date(Date.parse(date+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
 const ft=43560, lines=data.panel;
 const defaults={...cfg,site:'Demo farm',year:2027,start:'05-15',days:105,water:0,reps:3,
   rain:100,warming:0,price:+data.bench.price.toFixed(4),yield:+data.bench.baseYield.toFixed(0),
   book:emptyBook(data),buyer:emptyBuyer(),owners:data.jobs.map(j=>j[2]),picks:lines.slice(1,4).map(l=>l.id),objective:'paid',seed:11};
 const plant=p=>p.year+'-'+p.start;
 const cutoff=p=>p.year+'-'+p.book.decision;
 const age=p=>Math.round((Date.parse(plant(p))-Date.parse(p.year+'-'+data.bounds.start[0]))/86400000);
 const harvest=p=>day(plant(p),p.days);
 function climate(p,season){
   let store=p.initial*p.capacity,added=0,deficit=0,need=0,heat=0,rain=0;
   const start=age(p);
   if(start<0||start+p.days>season.length)throw Error('The trial extends outside May through October.');
   for(const [fall,high] of season.slice(start,start+p.days)){
     const temp=high+p.warming, demand=Math.max(0.1,p.demand+p.slope*(temp-30));
     rain+=fall*p.rain/100;
     store=Math.min(p.capacity,store+p.capture*fall*p.rain/100);
     if(p.water&&store<p.waterTrigger*p.capacity){
       const amount=Math.min(p.waterMax,p.capacity-store,p.waterBudget-added);
       added+=amount;store+=amount
     }
     deficit+=Math.max(0,demand-store);store=Math.max(0,store-demand);
     need+=demand;heat+=Math.max(0,temp-p.hot)
   }
   return {shortage:deficit/need,dry:Math.min(1,deficit/need/p.dryLimit),heat:Math.min(.25,p.heatCost*heat),added,rain}
 }
 const histories=p=>data.weather.map((s,i)=>({...climate(p,s),year:1991+i}));
 // Reference yield is an ordinary-season scale, not a yield with perfect water.
 const stress=(p,c,tolerance)=>{
   const anchor=(1-data.bench.droughtRatio)*(1-p.lineDry*tolerance);
   // Beyond the assumed drought reference, continue to complete loss at zero water.
   const beyond=Math.max(0,(c.shortage-p.dryLimit)/(1-p.dryLimit));
   const waterLoss=(anchor*c.dry+(1-anchor)*beyond)*p.response;
   return Math.max(0,1-waterLoss)*(1-c.heat)
 };
 const reference=mean(histories(defaults).map(c=>stress(defaults,c,0)));
 function genetics(group) {
   if(group.some(l=>!l.markers))return null;
   let variety=0,variable=0,kept=0;
   const n=group.length;
   for(let j=0;j<30;j++){
     const x=group.map(l=>l.markers[j]),f=total(x)/(6*n);
     variety+=2*f*(1-f);
     variable+=Number(f>0&&f<1);
     // Probability of transmitting zero copies in a random sample of three from six.
     const empty=k=>k<3?0:k*(k-1)*(k-2)/120;
     for(let a=0;a<n;a++)for(let b=0;b<a;b++)
       kept+=(1-empty(x[a])*empty(x[b])-empty(6-x[a])*empty(6-x[b]))*2/(n*(n-1))
   }
   return {variety:variety/30,variable,kept}
 }
 function estimates(p,line,history){
   const obs=history.filter(r=>r.site===p.site&&r.id===line.id&&r.available<cutoff(p)&&r.status!=='missing');
   const [bulk,quality,tolerance]=line.factors||[0,0,0];
   const pool=(initial,values)=>(initial*p.prior+total(values))/(p.prior+values.length);
   const normal=pool(p.yield*(1+p.lineYield*bulk),obs.map(r=>plotRate(r,'pounds')));
   const pass=pool(p.pass,obs.filter(r=>r.pounds>0).map(r=>100*r.passed/r.pounds));
   const dm=pool(data.bench.dm+p.lineDM*quality,obs.filter(r=>r.dm!==null).map(r=>r.dm));
   return {normal,pass,dm,tolerance,n:obs.length,last:previousHarvest(p,line.id,history,cutoff(p))}
 }
 function predict(p,line,history,weather) {
   const e=estimates(p,line,history),offset=p.days-p.mature;
   const grade=clamp(e.pass-p.lateGrade*Math.abs(offset),0,100)/100;
   const gross=weather.map(c=>e.normal*stress(p,c,e.tolerance)/reference*(1+p.ageEffect*offset));
   const paid=gross.map(g=>g*grade*(1-p.loss/100));
   return {...e,id:line.id,gross:mean(gross),paid:mean(paid),series:paid,grade}
 }
 const work=workPlanner(data,{day,plant,harvest,cutoff}),tasks=work.schedule;
 function resources(p,w){
   const jobs=tasks(p),hours=total(jobs.map(t=>Math.round(10*t.hours)))/10,peak=Math.max(...jobs.map(j=>j.hours));
   const area=(p.picks.length+1)*p.reps*p.area, water=mean(w.map(c=>c.added));
   const cost=mm=>hours*p.wage+(p.fixed+p.waterCost*mm)*area/ft;
   const risks=[];
   if(p.water&&!p.waterBudget)risks.push('Automatic watering needs a positive water allowance.');
   const land=work.field(p,area),blocked=jobs.filter(j=>j.why.length);
   if(blocked.length)risks.push(blocked.length+' work dates blocked. Check Jobs.');
   if(land.short)risks.push('Need '+land.short+' more square feet on '+land.when+'.');
   const maxCost=cost(Math.max(...w.map(c=>c.added)));
   if(maxCost>p.budget)risks.push('Highest modeled cost is $'+Math.ceil(maxCost)+'.');
   return {jobs,land,blocked,area,hours,peak,water,cost:cost(water),maxCost,risks}
 }
 function distribution(p,series){
   const cases=series.flatMap(v=>data.cases.map(([shift,weight])=>[v*(1+shift*p.margin),weight/series.length]));
   cases.sort((a,b)=>a[0]-b[0]);
   function quantile(q){let sum=0;for(const [v,w] of cases)if((sum+=w)>=q-1e-12)return v}
   return {low:quantile(.1),high:quantile(.9),prob:total(cases.map(([v,w])=>v>=p.minSale?w:0))}
 }
 function run(p,roster,history,screen){
   if(p.buyer.rules.length&&!screen)throw Error('Check the quality requirements before ranking lines.');
   const weather=histories(p),res=resources(p,weather);
   const rows=roster.map(l=>predict(p,l,history,weather)),recent=recentSite(p,history,cutoff(p));
   return picks=>{
     const pool=roster.filter(l=>picks.includes(l.id));
     if(pool.length!==3||pool.includes(roster[0]))throw Error('Select three distinct lines beside the comparison.');
     const selected=rows.filter((r,i)=>!i||picks.includes(r.id));
     const series=weather.map((_,j)=>mean(selected.map(r=>r.series[j])));
     const paid=mean(series),net=paid*p.price*res.area/ft-res.cost;
     const dry=mean(selected.map(r=>r.paid*r.dm/100));
     const stats=genetics(pool),risks=[...res.risks];
     const stock=work.stock(p,selected.map(l=>l.id));
     const shortages=p.book.requireStock?stock.filter(l=>l.short):[];
     if(shortages.length)risks.push('Too few slips for '+shortages.map(l=>l.id).join(', ')+'. Check Jobs.');
     if(screen){
       const blocked=picks.filter(id=>!screen.eligible.includes(id));
       if(blocked.length)risks.push('Quality hold for '+blocked.join(', ')+'. Check the evidence under Trials.');
     }
     if(stats&&stats.variety<p.minVariety)risks.push('The three lines fall below the genetic variety minimum.');
     if(!stats&&p.minVariety>0)risks.push('Genetic counts are missing. Supply them or set the minimum to zero.');
     return {p:{...p,picks},recent,weather,rows,selected,series,paid,dry,net,stats,stock,shortages,...res,risks,...distribution(p,series)}
   }
 }
 function search(p,roster,history,screen){
   let tried=0,feasible=0,best=null,rainOnly=null;
   const conflicts={dates:0,land:0,stock:0};
   for(const start of new Set([...data.baseDates,p.start]))
    for(const days of new Set([95,105,115,p.days]))for(const water of (p.waterBudget?[0,1]:[0])){
     const evaluate=run({...p,start,days,water},roster,history,screen);
     for(let a=1;a<roster.length-2;a++)for(let b=a+1;b<roster.length-1;b++)for(let c=b+1;c<roster.length;c++){
       tried++;
       const result=evaluate([a,b,c].map(i=>roster[i].id));
       if(result.blocked.length)conflicts.dates++;
       if(result.land.short)conflicts.land++;
       if(result.shortages.length)conflicts.stock++;
       if(result.risks.length)continue;
       feasible++;
       const beats=other=>!other||result[p.objective]>other[p.objective];
       if(beats(best))best=result;
       if(!water&&beats(rainOnly))rainOnly=result
     }
    }
   return {tried,feasible,best,conflicts,rainOnly}
 }
 function plots(p,roster){
   const group=[roster[0].id,...p.picks];
   let x=p.seed;
   return Array.from({length:p.reps},(_,i)=>{
     const order=[...group];
     for(let k=order.length-1;k>0;k--){
       x=x*16807%2147483647;
       const j=Math.floor(x/2147483647*(k+1));
       [order[k],order[j]]=[order[j],order[k]]
     }
     return order.map((id,j)=>({id,plot:p.year+'-'+(i+1)+'-'+(j+1)}))
   }).flat()
 }
 return {work,defaults,lines,day,plant,cutoff,harvest,plots,run,search,tasks,genetics,distribution,histories,estimates,predict}
}
