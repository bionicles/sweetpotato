// Published line means never enter the current trial's plot ledger.
function charlestonView(){
 const d=fieldData.local,keys={market:'Marketable yield',total:'Total yield',no1:'U.S. No. 1 yield',uninjured:'Uninjured roots'};
 const methods={...keys,balance:'Balance yield and injury',random:'Random choice'};
 const models={mean:'2018 average',line:'Each line’s 2018 result',half:'Half line, half average',quarter:'¼ line, ¾ average',rain:'Field model, rain only',automatic:'Field model, automatic water'};
 const options=o=>Object.entries(o).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('');
 const format=(v,key)=>key==='uninjured'?num(+v,1):num(+v);
 const unit=k=>k==='uninjured'?'%':'kg/ha';
 const value=(r,k)=>+r[k+(k==='uninjured'?'_pct':'_kg_ha')];
 const years=['2018','2019'];
 const pairs=d.lines.filter(v=>v.year===years[0]).map(first=>[first,d.lines.find(v=>v.line===first.line&&v.year===years[1])]);
 const outcomes=d.choices.filter(r=>r.rule==='random');
 const names=r=>r.lines.split(' / ');
 let picks=[];
 $('localTrait').innerHTML=$('forecastTrait').innerHTML=options(keys);
 $('localRule').innerHTML=options({...keys,balance:methods.balance,manual:'Choose my own'});
 $('localFact').innerHTML=metrics([['Lines tested',num(pairs.length)],['Possible groups of three',num(outcomes.length)]]);
 $('localRules').innerHTML='<h3>What other rules picked</h3><p class="small">Average 2019 marketable kg/ha and how many of the top three marketable yields each rule kept.</p>'+
   table(['2018 rule','kg/ha','Kept'],d.summary.map(r=>[methods[r.rule],num(r.market),num(r.overlap)+' of 3']));
 function results(){
   const key=$('localTrait').value;
   const chosen=outcomes.find(r=>names(r).every(n=>picks.includes(n))&&picks.length===3);
   $('localBrief').textContent=chosen?'2019 marketable yield · '+num(chosen.market)+' kg/ha':picks.length+' selected · choose three';
   if(!chosen){
     $('localResult').innerHTML=note(picks.length+' of 3 selected. '+(picks.length>3?'Remove a line.':'Choose three to compare.'));return
   }
   const lower=outcomes.filter(r=>r.market<chosen.market).length;
   const equal=outcomes.filter(r=>r.market===chosen.market).length;
   $('localResult').innerHTML='<p><b>'+picks.join(' · ')+'</b></p>'+
     '<b class="localScore">'+num(chosen.market)+' kg/ha</b><p>Average marketable yield. '+lower+' of '+outcomes.length+' groups had less. '+equal+' had this value, including yours.</p>'+
     metrics([['Top three marketable yields kept',chosen.overlap+' of 3'],['Roots free of injury',num(chosen.uninjured,1)+'%'],['Total kg/ha',num(chosen.total)],['U.S. No. 1 kg/ha',num(chosen.no1)]])+
     '<p class="small">Range across all groups for '+keys[key].toLowerCase()+' · '+format(Math.min(...outcomes.map(r=>r[key])),key)+' to '+format(Math.max(...outcomes.map(r=>r[key])),key)+' '+unit(key)+'</p>'
 }
 function chart(){
   const k=$('localTrait').value;
   const top=k==='uninjured'?100:Math.ceil(Math.max(...d.lines.map(r=>value(r,k)))/5000)*5000;
   const ranked=[...pairs].sort((a,b)=>value(b[0],k)-value(a[0],k));
   $('localLegend').innerHTML='<p><span class="chip first"></span> 2018 &nbsp; <span class="chip later"></span> 2019 · '+unit(k)+'</p>';
   $('localRows').innerHTML=ranked.map(pair=>{
     const n=pair[0].line;
     return '<label class="lineChoice"><input type="checkbox" value="'+n+'" '+(picks.includes(n)?'checked':'')+'><span>'+n+
     pair.map((r,i)=>'<span class="measure"><i class="'+(i?'later':'first')+'" style="width:'+100*value(r,k)/top+'%"></i><span><span class="reader">'+r.year+' </span>'+format(value(r,k),k)+'</span></span>').join('')+'</span></label>'
   }).join('');
   $('letterTable').innerHTML=table([keys[k]+' · '+unit(k),...years],ranked.map(pair=>[pair[0].line,...pair.map(r=>format(value(r,k),k)+' '+r[k+'_group'])]));
   results()
 }
 function choose(){
   const k=$('localRule').value;
   if(k!=='manual'){
     const choices=d.choices.filter(r=>r.rule===k);
     picks=names(choices[0]);
     $('localTrait').value=k==='balance'?'market':k;
     $('ruleNote').textContent=k==='balance'?'Rank each line by marketable yield and by the share free of damage. Choose the best average rank.':
       choices.length>1?'Two lines tied for third. We show the first in the paper. The other list gave '+num(choices[1].market)+' kg/ha in 2019.':'Select the three highest 2018 values.';
   }else $('ruleNote').textContent='Uncheck a selected line to replace it.';
   chart()
 }
 $('localRule').onchange=choose;$('localTrait').onchange=chart;
 $('localRows').onchange=()=>{
   picks=[...$('localRows').querySelectorAll('input:checked')].map(e=>e.value);
   $('localRule').value='manual';$('ruleNote').textContent='Your choices stay selected when you change the measurement.';
   results()
 };
 choose();
 function misses(){
   const k=$('forecastTrait').value,all=d.errors.filter(r=>r.trait===k).sort((a,b)=>a.mae-b.mae);
   $('localErrors').innerHTML=table([k==='uninjured'?'Points':'kg/ha','Average miss','Average bias'],all.map(r=>[models[r.rule],format(r.mae,k),format(r.bias,k)]));
   $('localForecasts').innerHTML=all.map(r=>'<h3>'+models[r.rule]+'</h3>'+table(['Line','Estimate','Measured'],d.predictions.filter(v=>v.trait===k&&v.rule===r.rule).map(v=>[v.line,format(v.predicted,k),format(v.actual,k)]))).join('')
 }
 $('forecastTrait').onchange=misses;misses();
 $('localWeather').innerHTML=table(['Year','Planted','Trial rain','Airport'],d.weather.map(r=>[r.year,date(r.plant),r.reported_rain_cm+' cm',r.airport_rain_cm+' cm']));
 $('weedReadings').innerHTML=table(['Weeks','2018 kg/ha','2019 kg/ha'],['0','2','3','4'].map(w=>[w,...d.weeks.filter(r=>r.weeks===w).map(r=>num(+r.market_kg_ha)+' '+r.market_group)]))+
   '<p>Zero means cultivation alone. Different letters in 2018 separate the comparison from the other groups. The authors found no clear difference in 2019.</p>';
 $('weedPrice').value=fieldData.localExample.price;$('weedCost').value=fieldData.localExample.cost;
 function compare(){
   const selected=d.weeks.filter(r=>r.weeks===$('weedWeeks').value);
   const price=+$('weedPrice').value,cost=+$('weedCost').value;
   $('weedResult').innerHTML=note('To cover the extra cost, sell at least '+num(Math.ceil(cost/price))+' additional kg/ha.')+
     table(['Year','Added kg/ha','After cost per ha'],selected.map(r=>[r.year,num(r.extra_market),money(r.extra_market*price-cost)]))
 }
 $('weedForm').oninput=()=>{$('weedResult').textContent='Choose Compare both years to update the result.'};
 $('weedForm').onsubmit=e=>{e.preventDefault();compare()};compare()
}
