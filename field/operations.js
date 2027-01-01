// All day ranges are inclusive. This module only evaluates a draft. It books nothing.
function emptyBook(data){
 return {decision:data.operations.decision,name:data.operations.defaultName,weekdays:false,flex:false,requireStock:false,slips:data.operations.slips,rows:[]}
}
function workPlanner(data,{day,plant,harvest,cutoff}){
 const active=(r,date)=>r.from<=date&&date<=r.to;
 const firstDay=p=>day(plant(p),-data.operations.lead);
 function draft(p){
   const n=(p.picks.length+1)*p.reps;
   return data.jobs.map(([offset,title,role,fixed,each,lo,hi,tool],i)=>{
     const date=day(plant(p),offset>=1000?p.days+offset-1000:offset);
     // Convert decimal inputs to hundredths first. A computed 1.5000000002 must not become 1.6.
     const hundredths=Math.round(fixed*100)+n*Math.round(each*100);
     return {date,original:date,title,role:p.owners[i],hours:Math.ceil(hundredths/10)/10,tool,lo,hi}
   })
 }
 function daily(p,date){
   const rows=p.book.rows.filter(r=>active(r,date));
   const booked=rows.reduce((s,r)=>s+(r.key==='land'?r.qty:0),0);
   const used=rows.filter(r=>r.key==='staff').reduce((s,r)=>s+Math.round(r.qty*10),0);
   const remaining=(10*p.hours-used)/10;
   return {rows,booked,remaining}
 }
 function available(p,j,date){
   const {rows,remaining}=daily(p,date),why=[];
   if(date<cutoff(p))why.push('before planning date');
   if(j.hours>remaining)why.push(j.hours+' staff hours needed, '+Math.max(0,remaining)+' free');
   if(p.book.weekdays&&[0,6].includes(new Date(date+'T00:00:00Z').getUTCDay()))why.push('weekend');
   for(const r of rows){
     if(r.key==='closed')why.push('closed for '+r.source);
     if(r.key==='away'&&r.line.toLowerCase()===j.role.toLowerCase())why.push(j.role+' away');
     if(r.key===j.tool&&j.tool)why.push(data.equipment[j.tool]+' booked by '+r.source)
   }
   return {remaining,why}
 }
 // Keep the best prefix ending on each possible day. An earlier choice matters
 // to later jobs only through the last date, since no two jobs can share a day.
 function schedule(p){
   const jobs=draft(p),baseline=jobs.map(j=>({...j,...available(p,j,j.date)}));
   if(!p.book.flex||baseline.every(j=>!j.why.length))return baseline;
   const order=(a,b)=>a.moves-b.moves||a.distance-b.distance||a.key.localeCompare(b.key);
   let paths=[{last:'',key:'',moves:0,distance:0,jobs:[]}];
   for(const job of jobs){
     const next=[];
     for(let shift=job.lo;shift<=job.hi;shift++){
       const date=day(job.date,shift),slot=available(p,job,date);
       if(slot.why.length)continue;
       const prev=paths.filter(x=>x.last<date).sort(order)[0];
       if(prev)next.push({last:date,key:prev.key+date,moves:prev.moves+Number(shift!==0),
         distance:prev.distance+Math.abs(shift),jobs:prev.jobs.concat({...job,date,...slot})})
     }
     if(!next.length)return baseline;
     paths=next
   }
   return paths.sort(order)[0].jobs
 }
 function field(p,area){
   const start=firstDay(p),end=harvest(p);
   const rows=p.book.rows.filter(r=>r.key==='land'&&r.from<=end&&r.to>=start);
   const candidates=new Set([start,...rows.map(r=>r.from).filter(d=>d>start)]);
   let booked=0,when=start;
   for(const date of [...candidates].sort()){
     const use=daily(p,date).booked;
     if(use>booked){booked=use;when=date}
   }
   return {start,end,booked,when,short:Math.max(0,area+booked-p.land)}
 }
 function stock(p,ids){
   const required=p.reps*p.book.slips,date=plant(p);
   return ids.map(id=>{
     const lots=p.book.rows.filter(r=>r.key==='slips'&&r.line===id&&active(r,date));
     const free=lots.reduce((s,r)=>s+r.qty,0);
     return {id,required,free,short:Math.max(0,required-free)}
   })
 }
 function commitments(p,jobs,land,area){
   const rows=[{source:p.book.name,from:land.start,to:land.end,key:'land',qty:area,line:''}];
   for(const j of jobs){
     const base={source:p.book.name,from:j.date,to:j.date,line:''};
     rows.push({...base,key:'staff',qty:j.hours});
     if(j.tool)rows.push({...base,key:j.tool,qty:1})
   }
   return rows
 }
 return {daily,draft,schedule,field,stock,commitments}
}

function workRecords(data,{require,validDate,validName,csv,clean,number}){
 const header='site,source,from,through,resource,amount,line_or_team';
 const labels={staff:'Staff hours per day',land:'Occupied square feet',closed:'No work',away:'Team away',...data.equipment,slips:'Free slips'};
 const single=key=>!['staff','land','slips'].includes(key);
 function check(p,roster){
   const b=p.book;
   require(b&&validName(b.name)&&[b.weekdays,b.flex,b.requireStock].every(x=>typeof x==='boolean')&&
     Number.isInteger(b.slips)&&b.slips>=1&&b.slips<=100000&&Array.isArray(b.rows)&&b.rows.length<=data.operations.maxRows,'Check trial name, slips per plot and booking count.');
   require(typeof b.decision==='string'&&validDate(p.year+'-'+b.decision)&&b.decision<=data.bounds.start[0],'Choose a planning date from January 1 through May 1 in the trial year.');
   const seen=new Set();
   for(const {source,from,to,key,qty,line} of b.rows){
     require(validName(source)&&source.toLowerCase()!==b.name.toLowerCase(),'Give this trial and the other work or supply batch different names.');
     require(validDate(from)&&validDate(to)&&from<=to&&from.startsWith(p.year+'-')&&to.startsWith(p.year+'-'),'Use ordered dates in the trial year. Clear existing bookings before changing the year.');
     require(typeof key==='string'&&Object.hasOwn(labels,key)&&Number.isFinite(qty)&&qty>0&&qty<=10000000&&
       (single(key)?qty===1:key==='staff'?Number.isInteger(qty*10):Number.isInteger(qty)),'Check the resource and amount. Hours use tenths, counts use whole numbers and exclusive bookings use 1.');
     require(key==='away'?validName(line):key==='slips'?roster.some(l=>l.id===line):line==='','Use a known line for slips, a team name for absence and a blank last field otherwise.');
     const id=[source.toLowerCase(),key,line.toLowerCase(),...(key==='slips'?[]:[from,to])].join('/');
     require(!seen.has(id),'A booking or supply batch already exists. Use distinct labels for separate batches.');
     seen.add(id)
   }
 }
 function parse(text,p,roster){
   const [head,...rows]=clean(text);
   require(head===header&&rows.length>0&&rows.length<=data.operations.maxRows,'Use the bookings template and include 1 to '+data.operations.maxRows+' rows.');
   const entries=rows.map((s,i)=>{
     const [site,source,from,to,key,amount,line,...extra]=s.split(',');
     require(site===p.site&&line!==undefined&&!extra.length,'Check site and columns in booking row '+(i+2)+'.');
     return {source,from,to,key,qty:number(amount,0.1,10000000,'quantity'),line}
   });
   const book={...p.book,rows:p.book.rows.concat(entries)};
   if(entries.some(r=>r.key==='slips'))book.requireStock=true;
   check({...p,book},roster);
   return book
 }
 function write(p,rows){
   return header+'\r\n'+csv(rows.map(r=>[p.site,r.source,r.from,r.to,r.key,r.qty,r.line]))
 }
 return {check,parse,write,labels,single}
}
