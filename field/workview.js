// Read-only month display and local booking editor.
function workPanel(){
 const W=R.work;
 let focus,month;
 const writeDate=(from,to=from)=>{$('workFrom').value=from;$('workTo').value=to};
 const mark=d=>d.why.length?' · '+d.why.join(' / '):'';
 const label=r=>W.labels[r.key]+(r.line?' · '+r.line:'')+(W.single(r.key)?'':' · '+r.qty)+' · '+r.source;
 function info(iso){
   const {rows,booked,remaining}=M.work.daily(state.p,iso);
   const job=result.jobs.find(j=>j.date===iso);
   const used=iso>=result.land.start&&iso<=result.land.end?result.area:0;
   const left=state.p.land-booked-used;
   const conflict=!!job?.why.length||!!used&&left<0;
   return {job,rows:rows.filter(r=>r.key!=='slips'),remaining,used,left,conflict}
 }
 function detail(iso){
   focus=iso;
   const {job,rows,remaining,used,left}=info(iso);
   const text=job?'<b>'+job.title+'</b><br>'+job.role+' · '+job.hours+' h'+mark(job):'No trial job.';
   $('dayDetail').innerHTML='<h3>'+date(iso,true)+'</h3>'+note(text,!!job?.why.length)+
    tile('Staff hours left after work',num(remaining-(job?.hours||0),1))+
    tile('Field space left',num(left)+' sq ft')+
    (used&&left<0?note('The trials need more land.',true):'')+
    rows.map(r=>'<p class="small">'+label(r)+'</p>').join('');
   for(const b of $('monthDays').querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.iso===iso)
 }
 function draw(iso){
   month=iso.slice(0,7);
   const first=month+'-01',dt=new Date(first+'T00:00:00Z');
   $('monthName').textContent=dt.toLocaleDateString('en-US',{timeZone:'UTC',year:'numeric',month:'long'});
   $('prevMonth').disabled=month.endsWith('-01');$('nextMonth').disabled=month.endsWith('-12');
   let html=['M','T','W','T','F','S','S'].map(d=>'<small>'+d+'</small>').join('')+'<span></span>'.repeat((dt.getUTCDay()+6)%7);
   for(let i=0;i<31;i++){
     const day=M.day(first,i);if(day.slice(0,7)!==month)break;
     const {job,rows,conflict}=info(day),flag=(job?'●':'')+(rows.length?'+':'')+(conflict?'!':'');
     const title=day+(job?' '+job.title:'')+(rows.length?' other work':'')+(conflict?' conflict':'');
     html+='<button class="'+(job?'marked ':'')+(rows.length?'booked ':'')+(conflict?'clash':'')+'" data-iso="'+day+'" aria-label="'+title+'">'+(i+1)+'<b>'+flag+'</b></button>'
   }
   $('monthDays').innerHTML=html;detail(iso)
 }
 $('monthDays').onclick=e=>{const d=e.target.closest('button')?.dataset.iso;if(d)detail(d)};
 $('prevMonth').onclick=()=>draw(M.day(month+'-01',-1).slice(0,7)+'-01');
 $('nextMonth').onclick=()=>draw(M.day(month+'-01',31).slice(0,7)+'-01');
 $('goDate').onclick=()=>{writeDate(focus);$('addBooking').open=true;$('addBooking').scrollIntoView();$('workKind').focus({preventScroll:true})};
 function setBook(book,msg){
   requireSaved();
   change({...state.p,book},msg);
 }
 $('workOptions').oninput=()=>{
   workDirty=true;notify('Edited work limits. Apply them before comparing plans.')
 };
 $('workOptions').onsubmit=safely(e=>{
   e.preventDefault();
   if(dirty)throw Error('Apply the other plan edits first. Discard draft work limits with Reset fields.');
   change({...state.p,book:{...state.p.book,decision:$('decisionDate').value.slice(5),name:$('trialName').value.trim(),weekdays:$('weekdays').checked,
     flex:$('flexWork').checked,slips:+$('slips').value,requireStock:$('requireStock').checked}},'Work limits applied.');
 });
 $('workKind').innerHTML=Object.entries(W.labels).map(([k,title])=>'<option value="'+k+'">'+title+'</option>').join('');
 $('resetOptions').onclick=()=>{workDirty=false;updateWork();notify('Restored the applied work limits.')};
 function kind(){
   const k=$('workKind').value,one=W.single(k),amount=$('workAmount');
   $('amountLabel').hidden=amount.disabled=one;
   $('lineLabel').hidden=$('stockLine').disabled=k!=='slips';
   $('teamLabel').hidden=$('awayName').disabled=k!=='away';
   $('awayName').required=k==='away';
   amount.min=amount.step=k==='staff'?'0.1':'1';
   $('bookingHint').textContent=k==='slips'?'Enter the free count in this batch, usable on any planting day in the range. Each batch counts once. Adding a batch turns the stock check on.':
     k==='away'?'Match the assigned team name exactly. This blocks its jobs for the whole day.':
     'Both dates count. Use a distinct name for each commitment. An entry applies every day in its range.'
 }
 $('workKind').onchange=kind;
 $('bookingForm').onsubmit=safely(e=>{
   e.preventDefault();
   const key=$('workKind').value,b=state.p.book;
   const row={source:$('source').value.trim(),from:$('workFrom').value,to:$('workTo').value,key,
      line:key==='slips'?$('stockLine').value:key==='away'?$('awayName').value.trim():'',
      qty:W.single(key)?1:+$('workAmount').value};
   setBook({...b,requireStock:key==='slips'||b.requireStock,rows:b.rows.concat(row)},'Entry added. Review the calendar before saving.');
   draw(row.from);$('addBooking').open=false
 });
 $('bookingList').onclick=safely(e=>{
   const i=e.target.dataset.drop;if(i===undefined)return;
   const b=state.p.book;setBook({...b,rows:b.rows.filter((r,n)=>n!==+i)},'Entry removed.')
 });
 for(const [id,group] of [['sampleStock','lots'],['sampleOther','bookings']]){
   $(id).onclick=safely(()=>{
     const p=state.p,b=p.book;
     setBook({...b,rows:b.rows.concat(practiceWork(M,p,state.roster)[group]),requireStock:b.requireStock||group==='lots'},'Added invented entries for this trial year.')
   })
 }
 function explain(){
   const names={'empty':'No other limits','weekdays':'Weekdays only','neighbor':'Neighboring trial','supply':'Limited slips','combined':'All three'};
   const rows=fieldData.calendar.filter(r=>r.group==='limits'||r.group==='more land'&&r.name==='combined');
   const fixed=rows.filter(r=>r.mode==='fixed'),flex=rows.filter(r=>r.mode==='flexible');
   $('workStudy').innerHTML=table(['Example','Fixed','Flexible'],fixed.map((r,i)=>[r.group==='limits'?names[r.name]:'All three + land',num(+r.feasible),num(+flex[i].feasible)]))
 }
 explain();
 return ()=>{
   const p=state.p,b=p.book,r=result;
   const moved=r.jobs.filter(j=>j.original!==j.date);
   const conflict=!!(r.blocked.length||r.land.short||r.shortages.length);
   $('workStatus').innerHTML=note('<b>'+b.name+'</b> · '+(conflict?'Conflicts need review':'Fits the work limits entered')+
     '<br>'+moved.length+(moved.length===1?' job moved · ':' jobs moved · ')+b.rows.length+' entries · '+(b.requireStock?'Stock check on':'Stock unchecked')+
     (r.land.short?'<br>'+num(r.land.short)+' sq ft short on '+date(r.land.when):'')+
     r.blocked.map(j=>'<br>'+date(j.date)+mark(j)).join('')+
     (r.shortages.length?'<br>Too few slips for '+r.shortages.map(l=>l.id).join(', '):''),conflict);
   $('workSummary').innerHTML='Planning on '+date(M.cutoff(p))+' · '+(b.weekdays?'Weekdays only':'Weekends allowed')+' · '+(b.flex?'Some dates can move':'Fixed work dates')+' · '+(b.requireStock?'Stock check on':'Stock unchecked')+'. <a href="#jobs">Review work limits</a>';
   Object.assign($('decisionDate'),{min:p.year+'-01-01',max:p.year+'-'+fieldData.bounds.start[0],value:M.cutoff(p)});
   workDirty=false;$('trialName').value=b.name;$('weekdays').checked=b.weekdays;$('flexWork').checked=b.flex;$('slips').value=b.slips;$('requireStock').checked=b.requireStock;
   $('sampleStock').hidden=b.rows.some(x=>x.source==='Example batch');
   $('sampleOther').hidden=b.rows.some(x=>x.source==='Example neighbor');
   $('demoWork').hidden=!state.demo||($('sampleStock').hidden&&$('sampleOther').hidden);
   const supply=r.stock;
   $('supply').innerHTML=tile('Needed for '+p.reps+' plots per line',num(supply[0].required)+' per line')+
     (b.requireStock?table(['Line','Free','Short'],supply.map(l=>[l.id,num(l.free),num(l.short)])):note('Stock check off. Supply has no effect on the search.',true));
   $('bookingList').innerHTML=b.rows.map((r,i)=>tile(label(r)+'<br><small>'+date(r.from)+' to '+date(r.to)+'</small>','<button class="light" aria-label="Remove entry '+(i+1)+'" data-drop="'+i+'">Remove</button>')).join('')||'<p class="small">No other work or supply entered for '+p.year+'.</p>';
   $('stockLine').innerHTML=state.roster.map(l=>'<option>'+l.id+'</option>').join('');
   for(const key of ['workFrom','workTo'])Object.assign($(key),{min:p.year+'-01-01',max:p.year+'-12-31'});
   const show=r.blocked[0]?.date||(r.land.short?r.land.when:M.plant(p));
   draw(show);writeDate(show);kind()
 }
}
