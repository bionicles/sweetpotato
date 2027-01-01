const M=makePlanner(fieldData),R=recordTools(fieldData,M),$=id=>document.getElementById(id);
const num=(v,n=0)=>v.toLocaleString('en-US',{maximumFractionDigits:n,minimumFractionDigits:n});
const date=(iso,year=false)=>new Date(iso+'T00:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:year?'numeric':undefined});
const pct=v=>num(100*v,1)+'%',money=v=>(v<0?'−':'')+'$'+num(Math.abs(v));
const table=(cols,rows)=>'<div class="scroll" tabindex="0"><table><thead><tr>'+cols.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const tile=(title,value)=>'<div class="tile"><span>'+title+'</span><b>'+value+'</b></div>';
const metrics=items=>'<div class="metrics">'+items.map(([key,v])=>'<div><b>'+v+'</b><small>'+key+'</small></div>').join('')+'</div>';
const note=(str,warn=false)=>'<div class="'+(warn?'problem':'call')+'">'+str+'</div>';
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
const night=matchMedia('(prefers-color-scheme:dark)');
function fresh(){return {version:fieldData.version,quality:"",roster:M.lines,demo:true,p:{...M.defaults},done:[],completed:[]}}
let reviewed=[],state=fresh(),screenReport,result,best,pending,jobFile,dirty=false,workDirty=false;
const groups={
 capacity:{attempts:'Attempts per combination',nursery:'Spaces for seedlings',advance:'Chance to advance (%)',goalLines:'New lines needed'},
 season:{site:'Site or farm',year:'Planting year',start:'Planting date',days:'Days until harvest',reps:'Repeats per line',minVariety:'Minimum genetic variety (0–0.5)'},
 water:{water:'Watering option',waterBudget:'Water available this season (mm)',capacity:'Soil storage (mm)',rain:'Share of past rain (%)',warming:'Change to daily highs (°C)',response:'Drought effect multiplier'},
 costs:{land:'Usable square feet',area:'Square feet per plot',hours:'Staff hours per day',budget:'Trial budget ($)',wage:'Hourly pay ($)',fixed:'Other costs per acre ($)',waterCost:'Water cost per acre per mm ($)',price:'Price per accepted pound ($)'},
 traits:{yield:'Starting pounds per acre',pass:'First sort pass rate (%)',loss:'Later weight loss (%)',minSale:'Target accepted pounds per acre',margin:'Low and high case distance (0–0.8)',prior:'Weight of starting guess (plots)'}
};
function settings(){
 for(const [id,fields] of Object.entries(groups)){
   $(id).innerHTML=Object.entries(fields).map(([k,title])=>{
     const b=fieldData.bounds[k],v=state.p[k],attr='name="'+k+'" required ';
     let control;
     if(k==='site')control='<input '+attr+' maxlength="32" value="'+v+'" '+(state.completed.length||state.quality||state.p.book.rows.length?'readonly':'')+'>';
     else if(k==='start'||k==='water'){
       const options=k==='water'?['Rain only','Automatic watering']:b;
       control='<select '+attr+'>'+options.map((o,i)=>'<option value="'+(k==='water'?i:o)+'" '+((k==='water'?i:o)===v?'selected':'')+'>'+(k==='water'?o:date(state.p.year+'-'+o))+'</option>').join('')+'</select>'
     }else control='<input '+attr+'type="number" value="'+v+'" min="'+b[0]+'" max="'+b[1]+'" step="'+b[2]+'">';
     return '<label>'+title+control+'</label>'
   }).join('')
 }
 $('goal').value=state.p.objective;dirty=false
}
function change(p,message){
 R.check(p,state.roster);
 if(state.completed.some(c=>c.p.year>=p.year))throw Error('Choose a year after the last harvest.');
 const revised=M.tasks(p).some((j,i)=>result.jobs[i].date!==j.date);
 if(revised&&state.done.length)message+=' Work dates changed. Checked tasks reset.';
 if(revised||['site','year','start','days','reps','picks','area','seed'].some(k=>String(p[k])!==String(state.p[k])))state.done=[];
 state.p=p;render();notify(message)
}
function notify(message){$('notice').textContent=message}
function requireSaved(){if(workDirty)throw Error('Apply work limits in Jobs before continuing.');if(dirty)throw Error('Choose Update plan before using the new settings.')}
function safely(fn){return async e=>{try{await fn(e)}catch(err){notify(err.message);$('notice').scrollIntoView({block:'center'})}}}
$('pipeline').oninput=$('settings').oninput=()=>{dirty=true;notify('Settings edited. Update the plan to recalculate.')};
$('pipeline').onsubmit=$('settings').onsubmit=safely(e=>{
 e.preventDefault();if(workDirty)throw Error("Apply work limits in Jobs before changing the plan.");const p={...state.p};
 for(const f of [$('settings'),$('pipeline')])if(!f.reportValidity())return;
 for(const [k,v] of [...new FormData($('settings')),...new FormData($('pipeline'))])p[k]=typeof p[k]==='number'?Number(v):v;
 change(p,'Plan updated.');if(e.target.id==='settings')window.scrollTo(0,0)
});
$('settings').addEventListener('invalid',e=>{const d=e.target.closest('details');if(d)d.open},true);
function season(){
 const p=state.p,r=result;
 $('site').textContent=p.site+' · '+p.year;
 $('intro').textContent=(state.demo?'Practice trial with simulated lines. ':'Your line list. ')+'Uses Charleston weather from 1991–2025. No live field connection.';
 landscape($('farm'),p,night.matches);
 $('caption').textContent=4*p.reps+' plots   ·   '+num(r.area)+' sq ft   ·   '+(p.water?'Automatic watering':'Rain only');
 $('timeline').innerHTML=[['Plant',M.plant(p)],['Review',result.jobs[5].date],['Harvest',M.harvest(p)],['Storage',result.jobs[10].date]].map(([k,d])=>'<div>'+date(d)+'<small>'+k+'</small></div>').join('');
 const job=r.jobs.find((_,i)=>!state.done.includes(i));
 $('next').innerHTML=note(job?'<b>Next open task · '+date(job.date)+'</b><br>'+job.title+' · '+job.role:'All draft tasks are checked off.');
 $('hero').innerHTML='<span class="num">'+num(r.paid)+'</span>lb / acre<p class="small">Middle 80% of cases &nbsp; '+num(r.low)+' – '+num(r.high)+' lb / acre</p>'+
   metrics([['Modeled chance of '+num(p.minSale)+' lb / acre or more',pct(r.prob)],['Accepted across all plots',num(r.paid*r.area/43560)+' lb'],['Trial cost',money(r.cost)],['Staff time',num(r.hours,1)+' h']]);
 $('limits').innerHTML=r.risks.length?note('<b>Plan needs attention.</b> '+r.risks.join(' '),true):'';
 $('economics').innerHTML='<h2>What does the trial cost?</h2>'+tile('Area for '+4*p.reps+' plots',num(r.area)+' sq ft')+tile('Staff time, including reviews',money(r.hours*p.wage))+tile('Field and packing',money(p.fixed*r.area/43560))+tile('Added water, '+num(r.water)+' mm on average',money(p.waterCost*r.water*r.area/43560))+tile('Highest cost across all 35 years',money(r.maxCost))+tile('Possible receipts at your price',money(r.net+r.cost))+tile('Left if accepted roots could be sold',money(r.net))+'<p class="small">A research plot may generate no sales. The cash budget still has to cover the full cost. Automatic watering assumes equipment is already available.</p>';
 const history=R.ledger(state);
 $('sensitivity').innerHTML=[['Half as much rain',{rain:p.rain/2}],['Daily highs up 2 °C',{warming:p.warming+2}],['No drought penalty',{response:0}],['Five more points lost in storage',{loss:Math.min(100,p.loss+5)}]].map(([k,delta])=>{
   const diff=M.run({...p,...delta},state.roster,history,screenReport)(p.picks).paid-r.paid;
   return tile(k,(diff>0?'+':'')+num(diff)+' lb / acre')
 }).join('');
 historical();
}
function historical(){
 const j=+$('yearbar').value-1991,r=result,c=r.weather[j];
 $('bars').innerHTML=r.series.map((v,i)=>'<i class="'+(i===j?'active':'')+'" style="height:'+(100*v/Math.max(1,...r.series))+'%"></i>').join('');
 $('historical').textContent=c.year+' · '+num(c.rain)+' mm rain · '+num(c.added)+' mm added · '+num(r.series[j])+' accepted lb / acre'
}
$('yearbar').oninput=historical;
night.addEventListener('change',()=>landscape($('farm'),state.p,night.matches));
$('goal').onchange=()=>{state.p.objective=$('goal').value;$('best').innerHTML='';best=null};
$('find').onclick=safely(()=>{
 requireSaved();
 const s=M.search(state.p,state.roster,R.ledger(state),screenReport);best=s.best;
 let html=note(num(s.feasible)+' of '+num(s.tried)+' plans fit the limits.',!best);
 const c=s.conflicts;
 if(c.dates||c.land||c.stock)html+='<p class="small">Plans blocked by work dates '+num(c.dates)+', field space '+num(c.land)+', planting material '+num(c.stock)+'. A plan can have several problems. <a href="#jobs">Review Jobs</a></p>';
 if(best){
   const p=best.p,k=p.objective,show=v=>k==='net'?money(v):num(v)+' lb / acre';
   const describe=plan=>'<p><b>'+plan.picks.join(' · ')+'</b><br>Plant '+date(M.plant(plan))+', harvest '+date(M.harvest(plan))+'. '+(plan.water?'Automatic watering.':'Rain only.')+'</p>';
   html+=tile('Current',show(result[k]))+tile('Best in this search',show(best[k]))+
   describe(p)+tile('Average added water',num(best.water)+' mm')+tile('Support dates moved',best.jobs.filter(j=>j.date!==j.original).length)+
   (p.water?note('Automatic watering overestimated marketable weight for all nine lines in one historical check. <a href="#local">Review the Charleston results</a> before acting.',true):'')+
   (best.net<0?note('Possible receipts fall '+money(-best.net)+' short of trial costs.',true):'')+
   (!state.demo&&best.rows.every(r=>!r.n)?note('No earlier records distinguish these lines. The shortlist reflects ties and any genetic minimum.',true):'')+
   '<p class="small">An estimate using the same years for every choice. New weather could change the order. Ties keep the first plan tried.</p><button id="accept">Use this plan</button>'
   if(p.water&&s.rainOnly)html+='<h3 class="otherOption">What if we rely on rain?</h3>'+tile('Best rain-only estimate',show(s.rainOnly[k]))+
     describe(s.rainOnly.p)+tile('Estimated trial cost',money(s.rainOnly.cost))+
     '<p class="small">This option can use different dates and lines. The gap does not measure the effect of watering alone.</p><button class="light" id="rainPlan">Use rain-only plan</button>'
 }else if(screenReport.eligible.length<3)html+='<p>Fewer than three candidates meet the <a href="#trials">buyer requirements</a>.</p>';
 else html+='<p>Review work and supply limits, budget and genetic variety.</p>';
 $('best').innerHTML=html;
 const apply=proposal=>safely(()=>{requireSaved();change(proposal.p,'Comparison plan applied.');window.scrollTo(0,0)});
 if(best)$('accept').onclick=apply(best);
 if($('rainPlan'))$('rainPlan').onclick=apply(s.rainOnly)
});
function picked(){return [...$('lineTable').querySelectorAll('input:checked')].map(i=>i.value)}
function count(){
 const n=picked().length;
 $('count').textContent=n+' of 3 selected';
 $('choose').disabled=n!==3
}
function trial(){
 const p=state.p,r=result,s=r.stats;
 const n=nursery(p,fieldData.responses);
 $('throughput').innerHTML=metrics([['Average seedlings',num(n.starts,1)],['Chance of running out of room',pct(n.over)],['Average lines kept',num(n.retained,1)],['Chance of keeping at least '+p.goalLines,pct(n.enough)]])
 $('lineTable').innerHTML=table(['Line','Yield','Accepted','Dry matter','Records'],r.rows.map((l,i)=>[
   i?'<label><input type="checkbox" value="'+l.id+'" '+(p.picks.includes(l.id)?'checked':'')+'>'+l.id+'</label>':l.id+' (comparison)',num(l.gross),num(l.paid),num(l.dm,1)+'%',l.n]));
 count();
 $('plots').innerHTML=M.plots(p,state.roster).map(x=>'<div class="bed '+(x.id===state.roster[0].id?'ref':'')+'"><b>'+x.id+'</b><small>'+x.plot+'</small></div>').join('');
 $('genes').innerHTML=s?metrics([['Genetic variety',pct(s.variety)],['Positions that vary',s.variable+' of 30'],['Expected mixed positions per offspring',num(s.kept,1)+' of 30'],['Three candidate lines',state.demo?'Simulated':'Your counts']]):note('Missing marker counts. The planner cannot calculate genetic variety for this group.',true)
}
$('lineTable').onchange=count;
$('choose').onclick=safely(()=>{requireSaved();change({...state.p,picks:picked()},'Trial lines updated.');window.scrollTo(0,0)});
$('shuffle').onclick=safely(()=>{requireSaved();change({...state.p,seed:state.p.seed%99999+1},'New plot order. Download a fresh sheet.')});
function tasks(){
 const r=result;
 $('work').innerHTML=metrics([['Tasks checked off',state.done.length+' / '+r.jobs.length],['Busiest day',num(r.peak,1)+' h']])+r.jobs.map((j,i)=>
   '<div class="job"><b>'+date(j.date,true)+(j.date!==j.original?'<br><small>Moved from '+date(j.original)+'</small>':'')+'</b>'+
   '<label><input type="checkbox" value="'+i+'" '+(state.done.includes(i)?'checked':'')+'>'+j.title+'</label>'+
   '<span class="'+(j.why.length?'problem':'small')+'"><input type="text" data-owner="'+i+'" aria-label="Assigned to task '+(i+1)+'" maxlength="32" value="'+j.role+'">'+
   j.hours+' h'+(j.tool?' · '+fieldData.equipment[j.tool]:'')+(j.why.length?'<br>'+j.why.join(' / '):'')+'</span></div>').join('')
}
$('work').onchange=safely(e=>{
 if(e.target.hasAttribute('data-owner')){
   const i=+e.target.dataset.owner,owners=state.p.owners.slice();
   owners[i]=e.target.value.trim();e.target.value=state.p.owners[i];
   R.check({...state.p,owners},state.roster);
   requireSaved();change({...state.p,owners},'Assignment updated.');return
 }
 const i=+e.target.value;
 state.done=e.target.checked?[...state.done,i]:state.done.filter(x=>x!==i);
 $('work').querySelector('.metrics b').textContent=state.done.length+' / '+result.jobs.length;season()
});
function save(name,text,type='text/csv'){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type}));
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
const planName=()=>state.p.site+'-'+state.p.year;
function forecast(){
 const p=state.p,r=result,table=[['version','site','season','plant','harvest','line','expected_lb_acre','first_sort_lb_acre','dry_pct','accepted_lb_acre','target_lb_acre','probability','p10','p90','prior_total_lb_acre','prior_first_sort_lb_acre','site_total_lb_acre','site_first_sort_lb_acre']];
 for(const row of r.selected){
   table.push([state.version,p.site,p.year,M.plant(p),M.harvest(p),row.id,row.gross,row.grade*row.gross,row.dm,row.paid,'','','','',row.last?.total,row.last?.sorted,r.recent?.total,r.recent?.sorted])
 }
 table.push([state.version,p.site,p.year,M.plant(p),M.harvest(p),'All plots','','','',r.paid,p.minSale,r.prob,r.low,r.high,'','','','']);
 save(planName()+'-forecast.csv',R.csv(table))
}
const downloads={forecast,
 history:()=>save('example-history.csv',R.history.example()),
 lineReview:()=>stations.download(),
 agreement:()=>save(planName()+'-comparison.csv',reviewFile(reviewed,R.csv)),
 commitments:()=>save(planName()+'-bookings.csv',R.work.write(state.p,M.work.commitments(state.p,result.jobs,result.land,result.area))),
 entries:()=>save(planName()+'-entries.csv',R.work.write(state.p,state.p.book.rows)),
 currentQuality:()=>save(planName()+'-readings.csv',state.quality),
 qualities:()=>save(planName()+'-qualities.csv',R.quality.template(state.p,state.roster)),
 checks:()=>save(planName()+'-checks.csv',R.quality.exportChecks(state.p,screenReport)),
 plan:()=>save(planName()+'.json',JSON.stringify(state,null,2),'application/json'),
 lines:()=>save('lines.csv','line,markers\r\nComparison,\r\nLine-A,\r\nLine-B,\r\nLine-C,\r\n'),
 jobs:()=>save(planName()+'-work.csv',R.csv([['date','role','task','hours','done','original','equipment','conflicts'],...result.jobs.map((j,i)=>[j.date,j.role,j.title.replaceAll(',',' /'),j.hours,state.done.includes(i),j.original,j.tool,j.why.join(' / ').replaceAll(',',' /')])])),
 calendar:()=>save(planName()+'.ics',R.ical(state.p),'text/calendar'),
 plots:()=>save(planName()+'-plots.csv',R.template(state.p,state.roster))
};
document.querySelectorAll('[data-save]').forEach(b=>b.onclick=safely(()=>{requireSaved();downloads[b.dataset.save]()}));
document.querySelectorAll('[data-load]').forEach(b=>b.onclick=safely(()=>{
 requireSaved();jobFile=b.dataset.load;$('file').value='';$('file').accept=jobFile==='plan'?'.json':'.csv';$('file').click()
}));
function scoreSummary(scored,r){
 const delivered=R.delivery(r,scored);
 const v=scored.filter(r=>r.truth!==null),dm=v.filter(r=>r.dm!==null);
 if(!v.length)return note('All plots missing. No result to score.',true);
 const error=f=>num(avg(v.map(f)));
 return '<p>'+v.length+' measured, including '+v.filter(r=>r.status==='failed').length+' failed. '+(scored.length-v.length)+' missing.</p>'+
 tile('Average yield error',error(r=>r.error)+' lb / acre')+
 tile('Starting yield guess error',error(r=>r.simpleError)+' lb / acre')+
 tile('First sort error',error(r=>Math.abs(r.sorted-r.gradeForecast))+' lb / acre')+
 (dm.length?tile('Dry matter error',num(avg(dm.map(r=>Math.abs(r.dm-r.dmForecast))),1)+' points'):'')+
 (delivered?tile('Final accepted weight',num(delivered.actual)+' lb / acre')+
 tile('Inside the modeled range',delivered.inside?'Yes':'No')+
 tile('Chance estimated before harvest',pct(r.prob))+tile('Target reached',delivered.hit?'Yes':'No')+
 tile('Probability error score',num(delivered.brier,4))+
 '<p class="small">The Brier score is the squared difference between the estimated chance and the result, one for reaching the target or zero for missing it. A score of zero is best. A single trial cannot show that the chances are reliable.</p>':
 '<p class="small">Target probability unscored. Final weights for every original plot at the planned area are required.</p>')+
 '<p class="small">Errors are absolute differences. Smaller is better. Actual harvest dates or conditions may differ from the plan. Keep the dated original for an independent check.</p>'
}
function previous(){
 let history=[];reviewed=[];
 $('log').innerHTML=state.completed.map(c=>{
   const obs=R.observations(c.csv,c.p,state.roster),r=M.run({...c.p,buyer:R.quality.fresh()},state.roster,history)(c.p.picks);
   history.push(...obs);
   const scored=R.score(r,obs);reviewed.push(...scored);
   return '<details><summary>'+c.p.year+' · '+c.p.site+'</summary>'+scoreSummary(scored,r)+
      table(['Plot','Line','Expected','Actual'],scored.map(v=>[v.plot,v.id,num(v.forecast),v.truth===null?'Missing':num(v.truth)]))+'</details>'
 }).join('')||'<p>No completed seasons in this plan.</p>';
 $('historyCheck').innerHTML=reviewed.length?reviewTable(reviewed):'';
 $('saveComparison').disabled=!reviewed.length
}
function preview(text){
 if(state.p.year>=2099)throw Error('The final supported season cannot roll forward.');
 const obs=R.observations(text,state.p,state.roster),scored=R.score(result,obs);
 pending=text;
 $('review').innerHTML='<h3>Before updating the estimates</h3>'+scoreSummary(scored,result)+reviewTable(scored)+
 '<button id="advance">Record harvest and start '+(state.p.year+1)+'</button>';
 $('advance').onclick=safely(()=>{
   requireSaved();
   state.completed.push({p:{...state.p},csv:pending});
   change({...state.p,year:state.p.year+1,book:{...state.p.book,decision:fieldData.operations.decision,rows:[]}},'Harvest recorded. Previous bookings archived. Check the new planning date and enter new work and supply.')
 })
}
$('file').onchange=safely(async e=>{
 const f=e.target.files[0];if(!f)return;
 if(jobFile!=='history'){$('review').innerHTML='';pending=null}
 const limit=jobFile==='plan'?12000000:2000000;
 if(f.size>limit)throw Error('Use a file smaller than '+limit/1000000+' MB.');
 const text=await f.text();
 if(jobFile==='history'){stations.load(text);notify('Historical comparison updated.');$('stationSource').parentElement.scrollIntoView({block:'center'});return}
 if(jobFile==='bookings'){
   const book=R.work.parse(text,state.p,state.roster);
   change({...state.p,book},'Added bookings to this season. Review conflicts.');return
 }
 if(jobFile==='quality'){
   if(!text.trim())throw Error('Choose a filled quality sheet.');
   R.quality.records(text,state.p.site,state.roster);
   state.quality=text;render();notify('Quality sheet loaded. Save your plan to keep it.');return
 }
 if(jobFile==='plots'){preview(text);notify('Review your results before updating.');return}
 let next;
 if(jobFile==='plan')next=R.restore(text);
 else{
   const roster=R.rosterCSV(text);
   next={...fresh(),demo:false,roster,p:{...M.defaults,site:'My farm',picks:roster.slice(1,4).map(l=>l.id)}}
 }
 const old=jobFile==='plan'&&['0.5.0','0.6.0'].includes(JSON.parse(text).version);
 state=next;render();location.hash='plan';
 setTimeout(()=>notify('Opened '+state.p.site+' · '+state.p.year+'.'+(old?' Updated labor rounding can change costs. Keep the earlier version to reproduce the old budget.':'')),50)
});
function measured(){
 const trade=waterTradeoffs(fieldData.paired);
 const update=()=>{
   const chance=Number($('drySlider').value)/100,ordered=trade.mix(chance),best=ordered[0];
   $('dryChoice').textContent=num(chance*100)+'%';
   const waterRows=rows=>table(['Line','Irrigated','Drought','Average'],rows.map(a=>[a.line,num(a.wet,2),num(a.dry,2),num(a.average,2)]));
   $('frontier').innerHTML=note('<b>'+best.line+' · '+num(best.average,2)+' tonnes per hectare</b><br>Highest weighted average at this setting. Its measured yields were '+num(best.wet,2)+' with irrigation and '+num(best.dry,2)+' under drought.')+
   '<p>Only '+trade.frontier.length+' lines had no competitor that matched or beat both yields and improved at least one. These are the best trade-offs, also called the Pareto front.</p>'+
   waterRows(ordered.filter(a=>a.front))+
   '<p class="small">The lead changes as the chance of drought rises. At the exact change point two lines tie. Boundaries below are rounded.</p>'+
   trade.regions.map(r=>tile(pct(r.low)+' to '+pct(r.high),r.leader)).join('');
   $('measuredTable').innerHTML=waterRows(ordered)
 };
 $('drySlider').oninput=update;update()
}
function evidence(){
 const d=fieldData,b=d.bench;
 $('gaps').innerHTML=tile('Areas to verify',d.gaps.length)+d.gaps.map(([title,status,what,need,test])=>
  '<details><summary>'+title+' · '+status+'</summary><p>'+what+'</p><p><b>Needed.</b> '+need+'</p><p><b>How to check.</b> '+test+'</p></details>').join('');
 $('external').innerHTML='<p>In Mozambique only '+b.retained+' of the best eight lines with ample water stayed in the top eight under drought. In Rwanda the yield comparison reversed at all three sites when we excluded zeros. Those zeros might mean lost crops or absent records.</p><p>For North Carolina (NC), we predicted each year using earlier years. For drought, we estimated a line’s yield using the water response of other lines. For Rwanda we predicted a family’s results at each site from its performance elsewhere.</p>'+
 table(['Test','Cases','Average error','Simple guess'],b.results.map(r=>[r.task,r.n,num(r.error,2),num(r.simple_error,2)]))+
 '<p class="small">lb means pounds. t/ha means metric tonnes per hectare. Dry matter errors are percentage points. Positive yield removes zero observations.</p>';
 $('assumptions').innerHTML='<p>Published numbers come from other places. Values marked as guesses are starting points. You can edit many on the Plan tab.</p>'+
 tile('North Carolina average yield, 2017–25',num(b.baseYield)+' lb / acre')+
 tile('North Carolina average price','$'+num(b.price,4)+' / lb')+
 tile('Rwanda average dry matter, positive readings',num(b.dm,1)+'%')+
 tile('Drought yield divided by irrigated yield in Mozambique',pct(b.droughtRatio))+
 '<p>Applying those values to Charleston is a guess. The 35 airport weather histories are measured. Every year has weight 1/35. Simulated genetic differences, 20/60/20 case weights, work dates, job durations and the limits of the search are assumptions.</p>'+
 table(['Assumption','Default','Basis'],Object.values(d.assumptions).map(([v,k,src])=>[k,v,src==='Schultheis'?'<a href="https://doi.org/10.21273/HORTSCI.34.7.1229">Study</a>':src]))
}
function render(){
 R.check(state.p,state.roster);
 const history=R.ledger(state);
 screenReport=R.quality.screen(state.p,state.roster,history,state.quality);
 result=M.run(state.p,state.roster,history,screenReport)(state.p.picks);
 updateBuyer(screenReport);
 best=null;pending=null;$('best').innerHTML='';$('review').innerHTML='';
 settings();season();trial();tasks();updateWork();previous()
}
function navigate(){
 const id=location.hash.slice(1)||'plan';
 if(['farm','selection','earlier','weather','check','calculator'].includes(id)){
   location.replace('research.html#'+id);return
 }
 const key=['plan','trials','jobs','records','audit','local','stations'].includes(id)?id:'plan';
 $('site').textContent=['local','stations'].includes(key)?'Historical comparison':state.p.site+' · '+state.p.year;
 document.querySelectorAll('main>section').forEach(s=>s.hidden=s.id!==key);
 document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+(['local','stations'].includes(key)?'audit':key))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(!dirty&&!workDirty)notify('');
 document.title=$(key).querySelector('h1').textContent+' · Sweetpotato';
 window.scrollTo(0,0);
 if(location.hash)$('main').focus({preventScroll:true})
}
window.addEventListener('hashchange',navigate);
const updateBuyer=buyerPanel(),updateWork=workPanel(),stations=stationView();
render();evidence();measured();requirementsStudy();charlestonView();navigate()
