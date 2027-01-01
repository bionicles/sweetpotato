// Trial requirements and the separate, read-only cross-site study.
function buyerPanel(){
 const catalog=fieldData.traits,Q=R.quality;
 $('traitKey').innerHTML=Object.entries(catalog).map(([key,c])=>'<option value="'+key+'">'+c.name+'</option>').join('');
 function edit(){
   const key=$('traitKey').value,c=catalog[key],rule=state.p.buyer.rules.find(r=>r.key===key);
   $('traitUnits').textContent=c.unit+' · Sheet code '+key;
   for(const [id,value] of [['ruleMin',rule?.min??c.low],['ruleMax',rule?.max??c.high]]){
     Object.assign($(id),{min:c.low,max:c.high,value})
   }
   $('ruleYears').value=state.p.buyer.years
 }
 $('traitKey').onchange=edit;
 $('ruleForm').onsubmit=safely(e=>{
   e.preventDefault();requireSaved();
   const key=$('traitKey').value,min=+$('ruleMin').value,max=+$('ruleMax').value;
   const rules=state.p.buyer.rules.filter(r=>r.key!==key).concat({key,min,max});
   change({...state.p,buyer:{rules,years:+$('ruleYears').value}},'Requirements updated. Check the list below.');
   $('editBuyer').open=false;$('buyer').scrollIntoView()
 });
 $('buyerRules').onclick=safely(e=>{
   const key=e.target.dataset.remove;if(!key)return;
   requireSaved();
   const buyer=state.p.buyer;
   change({...state.p,buyer:{...buyer,rules:buyer.rules.filter(r=>r.key!==key)}},'Requirement removed.')
 });
 $('clearQuality').onclick=safely(()=>{
   requireSaved();state.quality='';render();notify('Sheet cleared. Checks can still use past dry matter records.')
 });
 $('example').onclick=safely(()=>{
   requireSaved();
   const {buyer,readings}=fieldData.practiceQuality,p={...state.p,buyer};
   const header=Q.template(p,state.roster).split('\r\n')[0];
   const rows=readings.flatMap((pair,i)=>[1,2].flatMap(offset=>pair.map((value,j)=>
     [p.site,state.roster[i+1].id,(p.year-offset)+'-09-30',(p.year-offset)+'-10-05','Test-'+i,buyer.rules[j].key,'Practice',value])));
   state.quality=header+'\r\n'+R.csv(rows);
   change(p,'Example loaded with invented readings.');$('buyer').scrollIntoView()
 });
 $('sample').onclick=safely(()=>{
   requireSaved();
   const draw=Q.sample(state.p,screenReport);
   $('pickedAudit').innerHTML=draw.selected.map(d=>tile(d.group,d.id+' · 1 in '+d.size)).join('');
   $('sample').disabled=true;
   $('sampleLog').hidden=false;
   $('sampleLog').onclick=()=>save(planName()+'-follow-up.csv',draw.log)
 });
 function display(check){
   const c=catalog[check.key];
   const range=check.lowest===null?'No reading':check.lowest===check.highest?check.lowest:check.lowest+' to '+check.highest;
   return '<p><b>'+c.name+'</b> · '+range+'<br><small>'+check.source+' · '+check.plots+' plots · '+check.years+' years</small><br>'+(check.reason||'Within range')+'</p>'
 }
 return function update(report){
   edit();
   $('sampling').hidden=report.eligible.length===report.tests.length;
   $('sample').disabled=false;$('sampleLog').hidden=true;$('sampleLog').onclick=null;
   $('pickedAudit').textContent='';
   const {rules,years}=state.p.buyer;
   const status=rules.length?report.eligible.length+' of '+report.tests.length+' candidates meet all requirements.':'No buyer requirements set.';
   $('ruleSummary').innerHTML=status+' <a href="#trials">Review buyer requirements</a>';
   $('buyerStatus').innerHTML=note(status+(rules.length?' Each quality needs '+years+' harvest year'+(years>1?'s':'')+'. The search needs three candidates.':''),rules.length&&report.eligible.length<3);
   $('example').hidden=!state.demo||!!state.quality||!!rules.length||!!state.completed.length;
   $('clearQuality').disabled=$('downloadQuality').disabled=!state.quality;
   $('fileStatus').textContent=report.used+' rows available from the quality sheet. '+report.excluded+' set aside. Only earlier harvest years reported before '+date(report.cutoff,true)+' count. That is the earliest planting date in the search.';
   $('buyerRules').innerHTML=rules.map(({key,min,max})=>tile(catalog[key].name+' · '+min+' to '+max+'<br><small>'+catalog[key].unit+'</small>',
     '<button class="light" data-remove="'+key+'" aria-label="Remove '+catalog[key].name+'">Remove</button>')).join('');
   $('saveChecks').disabled=!rules.length;
   $('checks').innerHTML=rules.length?report.tests.map(t=>'<details><summary>'+t.id+' · '+(t.pass?'Meets all':t.checks.filter(c=>!c.pass).map(c=>catalog[c.key].name).join(', ')+' on hold')+'</summary>'+t.checks.map(display).join('')+'</details>').join(''):''
 }
}
function requirementsStudy(){
 const labels={yield:'Yield only',average:'Average passes',both:'Both pass'};
 function update(){
   const rows=fieldData.screening.filter(r=>r.minimum===$('studyFloor').value&&r.zeros===$('studyZeros').value);
   const missed=fieldData.missed.filter(r=>r.minimum===$('studyFloor').value&&r.rule==='both');
   $('missed').innerHTML=missed.map(r=>tile(r.site,r.kept+' of '+r.qualified+' kept')+
     '<p class="small">'+r.low+' below the limit elsewhere · '+r.missing+' without both readings</p>').join('');
   $('comparison').innerHTML=[...new Set(rows.map(r=>r.site))].map(site=>'<h3>'+site+'</h3>'+
     table(['Rule','Meet / 3','Empty','Weight'],rows.filter(r=>r.site===site).map(r=>[
       labels[r.rule],r.meets+' / 3',r.empty,num(+r.lower,2)+(r.upper===''?' or more':+r.upper>+r.lower?' to '+num(+r.upper,2):'')]))).join('')
 }
 $('studyFloor').onchange=$('studyZeros').onchange=update;update()
}
