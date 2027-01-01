// Local-only record formats. Site and line labels are deliberately narrow CSV keys.
function recordTools(data,M){
 const header='site,plot,line,area_sqft,harvest,available,status,total_lb,passed_lb,dry_pct,accepted_lb';
 const validName=s=>typeof s==='string'&&/^[A-Za-z0-9][A-Za-z0-9 _.-]{0,31}$/.test(s)&&s===s.trim();
 const require=(ok,message)=>{if(!ok)throw Error(message)};
 const csv=rows=>rows.map(row=>row.join(',')).join('\r\n')+'\r\n';
 const clean=text=>text.replace(/^\uFEFF/,'').trimEnd().split(/\r?\n/);
 function number(v,low,high,label){
   require(typeof v==='string'&&/^-?\d+(\.\d+)?$/.test(v)&&Number.isFinite(+v)&&+v>=low&&+v<=high,'Check '+label+' ('+low+' to '+high+').');
   return +v
 }
 function validDate(v){
   return /^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&M.day(v,0)===v
 }
 const formats={require,number,validDate,validName,csv,clean};
 const quality=qualityTools(data,{...formats,decision:M.cutoff});
 const work=workRecords(data,formats);
 function check(p,roster){
   require(p&&Object.keys(p).length===Object.keys(M.defaults).length&&
     Object.keys(M.defaults).every(k=>Object.hasOwn(p,k)),'Unexpected plan fields.');
   for(const [key,base] of Object.entries(M.defaults)){
     const v=p[key],b=data.bounds[key];
     if(key==='book')work.check(p,roster);
     else if(key==='buyer')quality.validate(v);
     else if(key==='owners')require(Array.isArray(v)&&v.length===data.jobs.length&&v.every(validName),'Check team names. Use letters, numbers, spaces, dashes, underscores or periods.');
     else if(key==='picks')require(Array.isArray(v)&&v.length===3&&new Set(v).size===3&&
       v.every(id=>roster.slice(1).some(l=>l.id===id)),'Pick exactly three lines.');
     else if(key==='site')require(validName(v),'Use a short site name starting with a number or letter.');
     else if(!b)require(v===base,'Model constant differs from this version.');
     else if(typeof b[0]==='string')require(b.includes(v),'Unknown '+key+'.');
     else require(Number.isFinite(v)&&v>=b[0]&&v<=b[1]&&Math.abs(v/b[2]-Math.round(v/b[2]))<1e-6,'Check '+key+'.')
   }
 }
 function rosterCSV(text){
   const [h,...rows]=clean(text);
   require(h==='line,markers'&&rows.length>=4&&rows.length<=12,'Use line,markers and 4 to 12 lines. Put the comparison first.');
   const seen=new Set();
   return rows.map(row=>{
     const [id,m,...rest]=row.split(',');
     require(!rest.length&&validName(id)&&!seen.has(id.toLowerCase())&&typeof m==='string'&&
           (!m||/^[0-6]{30}$/.test(m)),'Check line names and marker counts. Use unique names and either 30 digits from 0 to 6 or an empty field.');
     seen.add(id.toLowerCase());
     return {id,markers:m?[...m].map(Number):null}
   })
 }
 function template(p,roster){
   return header+'\r\n'+csv(M.plots(p,roster).map(r=>[p.site,r.plot,r.id,p.area,M.harvest(p),'','','','','','']))
 }
 function observations(text,p,roster){
   const [h,...rows]=clean(text),expected=M.plots(p,roster);
   require(h===header&&rows.length===expected.length,'Use the complete plot template, including missing plots.');
   const seen=new Set();
   return rows.map(row=>{
     const [site,plot,id,size,date,available,status,lb,grade,dm,accepted,...rest]=row.split(',');
     require(!rest.length&&accepted!==undefined&&site===p.site&&expected.some(x=>x.id===id&&x.plot===plot)&&!seen.has(plot),'Duplicate or unmatched plot, site or line. Check the plan.');
     seen.add(plot);
     require(validDate(date)&&date>=M.plant(p)&&date<=M.day(M.harvest(p),90)&&validDate(available)&&
       available>=date&&available<=M.day(M.harvest(p),365),'Check actual harvest and availability dates.');
     const area=number(size,.01,100000,'square feet');
     require(['ok','failed','missing'].includes(status),'Use ok, failed or missing for every plot.');
     if(status==='missing'){
       require(!lb&&!grade&&!dm&&!accepted,'Leave missing measurements blank.');
       return {site,plot,id,area,date,available,status,pounds:null,passed:null,dm:null,accepted:null}
     }
     const pounds=number(lb,0,1000000,'harvested pounds'),passed=number(grade,0,pounds,'passing pounds');
     require((status==='failed')===(pounds===0)&&(!dm||pounds>0),'Use failed with two zeros for a crop failure. Leave dry matter blank when no roots were harvested.');
     return {site,plot,id,area,date,available,status,pounds,passed,accepted:accepted?number(accepted,0,passed,'accepted pounds'):null,dm:dm?number(dm,0.01,100,'dry matter percent'):null}
   })
 }
 function score(result,obs){
   return obs.map(r=>{
     const line=result.selected.find(x=>x.id===r.id),truth=r.status==='missing'?null:plotRate(r,'pounds');
     const sorted=truth===null?null:plotRate(r,'passed');
     return {...r,truth,sorted,recent:result.recent,last:line.last,forecast:line.gross,gradeForecast:line.gross*line.grade,dmForecast:line.dm,
             base:result.p.yield,error:truth===null?null:Math.abs(line.gross-truth),
             simpleError:truth===null?null:Math.abs(result.p.yield-truth)}
   })
 }
 function delivery(result,scored){
   // A partial harvest, changed plot areas or missing delivery weights cannot score the plan.
   if(scored.length!==result.p.reps*4||scored.some(r=>r.accepted===null||r.area!==result.p.area))return null;
   const actual=scored.reduce((s,r)=>s+r.accepted,0)*43560/result.area;
   const hit=Number(actual>=result.p.minSale);
   return {actual,hit,error:Math.abs(result.paid-actual),brier:(result.prob-hit)**2,
     inside:actual>=result.low&&actual<=result.high}
 }
 function ledger(state){
   return state.completed.flatMap(c=>observations(c.csv,c.p,state.roster))
 }
 function restore(text){
   const s=JSON.parse(text);
   const original=s.version,legacy=original==='0.5.0';
   if(legacy){
     for(const p of [s.p,...s.completed.map(c=>c.p)]){
       require(!Object.hasOwn(p,'buyer'),'Unexpected requirements in an older plan.');
       p.buyer=quality.fresh()
     }
     s.version='0.6.0';s.quality=''
   }
   if(s.version==='0.6.0'){
     for(const p of [s.p,...s.completed.map(c=>c.p)]){
       require(!Object.hasOwn(p,'book'),'Unexpected bookings in an older plan.');
       p.book=emptyBook(data)
     }
     s.version='0.7.0'
   }
   if(['0.7.0','0.8.0'].includes(s.version))s.version='0.9.0';
   require(s.version===data.version&&typeof s.quality==='string'&&typeof s.demo==='boolean'&&Array.isArray(s.completed)&&s.completed.length<=99,'Open a saved plan from version '+data.version+'.');
   const roster=s.demo?M.lines:rosterCSV('line,markers\n'+csv(s.roster.map(r=>[r.id,r.markers===null?'':r.markers.join('')])));
   require(JSON.stringify(roster)===JSON.stringify(s.roster),'The line registry has changed.');
   let previous=0;
   for(const entry of [...s.completed,{p:s.p}]){
     check(entry.p,roster);
     require(entry.p.year>previous&&entry.p.site===s.p.site,'Keep all seasons in order for the same site.');
     previous=entry.p.year
   }
   const readings=quality.records(s.quality,s.p.site,roster);
   const past=ledger(s);
   if(['0.5.0','0.6.0'].includes(original))for(const p of [...s.completed.map(c=>c.p),s.p]){
     const prior=legacy?M.plant(p):p.year+'-05-01';
     const changed=r=>r.available>=M.cutoff(p)&&r.available<prior;
     require(!past.some(changed)&&!(p===s.p&&p.buyer.rules.length&&readings.some(changed)),
       'Records may change under the earlier cutoff. Open this plan with version '+original+' to preserve the forecast.')
   }
   require(Array.isArray(s.done)&&s.done.every(i=>Number.isInteger(i)&&i>=0&&i<data.jobs.length),'Invalid work list.');
   return {version:data.version,quality:s.quality,roster,demo:s.demo,p:s.p,completed:s.completed.map(c=>({p:c.p,csv:c.csv})),done:s.done}
 }
 function ical(p){
   const date=d=>d.replaceAll('-','');
   const items=M.tasks(p).flatMap((j,i)=>['BEGIN:VEVENT','UID:'+encodeURIComponent(p.site)+'-'+encodeURIComponent(p.book.name)+'-'+p.year+'-'+i+'@sweetpotato.local',
     'DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART;VALUE=DATE:'+date(j.date),
     'DTEND;VALUE=DATE:'+date(M.day(j.date,1)),'SUMMARY:'+(j.why.length?'[CONFLICT] ':'')+j.title.replaceAll(',','\\,'),
     'DESCRIPTION:'+j.role+' / '+j.hours+' staff hours','END:VEVENT']);
   return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Sweetpotato//Planner//EN',...items,'END:VCALENDAR',''].join('\r\n')
 }
 return {history:historyTools(formats),quality,work,check,csv,rosterCSV,template,observations,score,delivery,ledger,restore,ical}
}
