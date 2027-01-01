function emptyBuyer(){return {years:1,rules:[]}}
// Buyer requirements are a separate eligibility check, never a food safety clearance.
function qualityTools(data,formats){
 const {require,number,validDate,validName,csv,clean,decision}=formats;
 const header='site,line,harvest,available,plot,trait,method,value';
 const catalog=data.traits;
 const fresh=emptyBuyer;
 function validate(spec){
   require(spec&&Number.isInteger(spec.years)&&spec.years>=1&&spec.years<=10&&Array.isArray(spec.rules)&&
     spec.rules.length<=Object.keys(catalog).length,'Check the required number of years and traits.');
   const seen=new Set();
   for(const {key,min,max} of spec.rules){
     require(typeof key==='string'&&Object.hasOwn(catalog,key)&&!seen.has(key),'Use a known trait only once.');
     const {low,high}=catalog[key];
     require([min,max].every(v=>Number.isFinite(v)&&v>=low&&v<=high)&&min<=max,'Check both bounds for '+catalog[key].name+'.');
     seen.add(key)
   }
 }
 function records(text,site,roster){
   if(!text)return [];
   const [h,...lines]=clean(text);
   require(h===header&&lines.length>0&&lines.length<=4000,'Use the quality template with 1 to 4,000 rows.');
   const seen=new Set();
   const identities=new Map();
   return lines.map((row,i)=>{
     const [place,id,date,available,plot,key,method,value,...more]=row.split(',');
     const msg='Quality row '+(i+2)+' — ';
     require(value!==undefined&&!more.length&&place===site&&roster.some(l=>l.id===id)&&validName(plot)&&validName(method),
       msg+'check site, line, plot, method and column count.');
     require(validDate(date)&&validDate(available)&&date<=available,msg+'check harvest and availability dates.');
     require(Object.hasOwn(catalog,key),msg+'unknown trait code.');
     const label=date.slice(0,4)+'/'+plot.toLowerCase();
     require(!identities.has(label)||identities.get(label)===id+'/'+date,msg+'plot belongs to a different line or harvest.');
     identities.set(label,id+'/'+date);
     const unique=[date.slice(0,4),plot.toLowerCase(),key].join('/');
     require(!seen.has(unique),msg+'duplicate plot, year and trait.');
     seen.add(unique);
     const {low,high}=catalog[key];
     return {site,id,date,available,plot,key,method,value:value===''?null:number(value,low,high,msg+key)}
   })
 }
 function screen(p,roster,history,text){
   const spec=p.buyer;
   validate(spec);
   const imported=records(text,p.site,roster);
   const cutoff=decision(p);
   const onTime=r=>r.site===p.site&&r.date.slice(0,4)<String(p.year)&&r.available<cutoff;
   const rows=imported.filter(onTime);
   const sheets=history.filter(onTime).map(r=>({...r,key:'dry_pct',method:'Plot sheet',value:r.dm}));
   const identity=r=>r.date.slice(0,4)+'/'+r.plot.toLowerCase();
   const logged=new Map(sheets.map(r=>[identity(r),r]));
   const conflicts=new Set();
   const matched=new Set();
   for(const row of rows){
     const old=logged.get(identity(row));
     if(!old)continue;
     if(row.id!==old.id||row.date!==old.date||old.status!=='ok'||
       (row.key==='dry_pct'&&old.value!==null&&old.value!==row.value)){
       conflicts.add(row.id);conflicts.add(old.id)
     }else if(row.key==='dry_pct')matched.add(identity(row))
   }
   const tests=roster.slice(1).map(({id})=>{
     const checks=spec.rules.map(({key,min,max})=>{
       const manual=rows.filter(r=>r.id===id&&r.key===key);
       const earlier=key==='dry_pct'?sheets.filter(r=>r.id===id&&!matched.has(identity(r))):[];
       const obs=manual.concat(earlier);
       const measured=obs.filter(o=>o.value!==null);
       const years=new Set(measured.map(o=>o.date.slice(0,4))).size;
       const methods=new Set(obs.map(o=>o.method));
       const values=measured.map(o=>o.value);
       const misses=values.filter(v=>v<min||v>max).length;
       const reason=[];
       if(conflicts.has(id))reason.push('file conflicts with plot sheet');
       if(years<spec.years)reason.push(years+' of '+spec.years+' years');
       if(obs.length>measured.length)reason.push('missing values');
       if(methods.size>1)reason.push('mixed methods');
       if(misses)reason.push(misses+' outside range');
       return {key,min,max,years,plots:obs.length,source:manual.length?(earlier.length?'Both':'File'):obs.length?'Plot sheet':'None',methods:[...methods],
         incomplete:years<spec.years||obs.length>measured.length||methods.size>1||conflicts.has(id),
         lowest:values.length?Math.min(...values):null,highest:values.length?Math.max(...values):null,
         reason:reason.join(', '),pass:!reason.length}
     });
     return {id,checks,pass:checks.every(c=>c.pass)}
   });
   // Combining incompatible methods across candidates is also a comparison problem.
   for(const {key} of spec.rules){
     const methods=new Set();
     for(const line of tests){
       const check=line.checks.find(c=>c.key===key);
       for(const method of check.methods)methods.add(method)
     }
     if(methods.size>1)for(const line of tests){
       const check=line.checks.find(c=>c.key===key);
       if(check.plots){check.reason='methods differ across lines'+(check.reason?', '+check.reason:'');check.incomplete=true;check.pass=false;line.pass=false}
     }
   }
   return {tests,eligible:tests.filter(t=>t.pass).map(t=>t.id),cutoff,used:rows.length,excluded:imported.length-rows.length}
 }
 function template(p,roster){
   const keys=p.buyer.rules.length?p.buyer.rules.map(r=>r.key):['dry_pct'];
   return header+'\r\n'+csv(roster.slice(1).flatMap((line,i)=>keys.map(k=>[p.site,line.id,'','','Plot-'+(i+1),k,'',''])))
 }
 function exportChecks(p,report){
   return csv([['site','line','before','trait','minimum','maximum','years_needed','years','plots','lowest','highest','source','methods','result','reason'],
     ...report.tests.flatMap(l=>l.checks.map(c=>[p.site,l.id,report.cutoff,c.key,c.min,c.max,p.buyer.years,c.years,c.plots,
       c.lowest,c.highest,c.source,c.methods.join(' / '),c.pass?'within':'hold',c.reason.replaceAll(',',' /')]))])
 }
 // One uniform position in each nonempty group. Discard the partial last interval.
 function drawIndex(n,word){
   const limit=Math.floor(2**32/n)*n;
   let x;
   do{x=word()}while(x>=limit);
   return x%n
 }
 function sample(p,report,word=()=>crypto.getRandomValues(new Uint32Array(1))[0]){
   const groups=new Map();
   for(const line of report.tests){
     if(line.pass)continue;
     const group=line.checks.some(c=>c.incomplete)?'Check evidence':'Outside range';
     if(!groups.has(group))groups.set(group,[]);
     groups.get(group).push(line.id)
   }
   const selected=[],rows=[['version','site','season','before','group','line','position','group_size','drawn_position','chance','selected']];
   for(const [group,ids] of groups){
     const index=drawIndex(ids.length,word);
     selected.push({group,id:ids[index],size:ids.length});
     ids.forEach((id,i)=>rows.push([data.version,p.site,p.year,report.cutoff,group,id,i+1,ids.length,index+1,'1 in '+ids.length,i===index?'yes':'no']))
   }
   return {selected,log:csv(rows)}
 }
 return {fresh,validate,records,screen,template,exportChecks,sample}
}
