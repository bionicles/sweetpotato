const $=id=>document.getElementById(id),fmt=(v,n=4)=>Number(v).toFixed(n),signed=v=>(v>0?'+':'')+fmt(v),pct=v=>fmt(100*v,2)+'%';
const line=(x,y,X,Y,stroke='#d7dfd3',w=1)=>'<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
const txt=(x,y,v,anchor='start')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+v+'</text>';
const dot=(x,y,c,r=4)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="white" stroke-width="1.5"/>';
const table=(head,rows)=>'<table><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
const options=(id,pairs)=>$(id).innerHTML=pairs.map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('');
const money=v=>v.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2});
const example=[['Pounds harvested per acre',20000,18000],['Pass first sort (%)',70,85],['Lost later (% of those passing)',10,5],['Price per paid pound ($)',.30,.30],['Cost per acre ($)',2900,3200]];
function accounting(){
 const inputs=[...$('inputs').querySelectorAll('input')];
 if(inputs.some(i=>!i.checkValidity()||!Number.isFinite(i.valueAsNumber))){
 $('money').textContent='Enter a nonnegative number in every box. Percentages must be between 0 and 100.';$('ledger').innerHTML='';return}
 const lots=['A','B'].map((k,j)=>{
 const [w,p,l,price,cost]=inputs.filter((_,i)=>i%2===j).map(i=>i.valueAsNumber);
 const paid=w*p/100*(1-l/100),net=paid*price-cost;
 return {net,values:[k,paid.toLocaleString('en-US',{maximumFractionDigits:1}),paid?'$'+fmt(cost/paid,3):'—',money(net)]}
 });
 const diff=lots[1].net-lots[0].net;
 $('money').textContent=Math.abs(diff)<.005?'Both leave the same amount per acre.':'Harvest '+(diff>0?'B':'A')+' leaves '+money(Math.abs(diff))+' more per acre.';
 $('ledger').innerHTML=table(['Harvest','Paid pounds','Break-even per pound','Left per acre'],lots.map(l=>l.values))
}
function resetExamples(){
 $('inputs').innerHTML='<b>Per acre</b><b>Harvest A</b><b>Harvest B</b>'+example.map(([title,...pair])=>'<span>'+title+'</span>'+pair.map((v,i)=>'<input type="number" required min="0" max="'+(title.includes('%')?100:1e9)+'" step="any" value="'+v+'" aria-label="Harvest '+(i?'B':'A')+' '+title+'">').join('')).join('');
 accounting()
}
$('reset').onclick=resetExamples;$('inputs').oninput=accounting;resetExamples();
const modes={
 changing:['All four kinds of change','Each kind counts equally. The steady case is kept separate.'],
 stable:['Stable','The same three features matter most for all 2,400 rounds.'],
 random:['Random changes','In each round after the first, there is a 1 in 50 chance of a new goal.'],
 bursts:['Bursts of change','After 90 to 180 quiet rounds, four changes follow, spaced 3 to 12 rounds apart.'],
 delayed:['News arrives late','The same random changes happen, but the breeder hears about them ten rounds late.'],
 reversals:['Temporary changes','The first priority returns after each switch lasting 5 to 25 rounds. Quiet stretches last 25 to 130 rounds.']
};
const rules={
 two:'Two groups', 'novel-2':'Six top scores + two unusual', 'novel-8':'Eight unusual',
 'feedback':'More random picks as variety falls, with pauses','feedback-no-pause':'More random picks as variety falls',
 pause:'Three random picks, with pauses', tournament:'Winner of each of eight contests',
 front:'Best trade-offs, then score',spread:'Widely spaced trade-offs','spread-2':'Six top scores + two spread out',
 distant:'Six top scores + two genetically different',weakest:'Best weakest feature',
 specialists:'Two leaders for each goal',niches:'Leaders with different strengths',
 discount:'Lower scores near the pass mark',rank:'Draw favoring high scores',
 'fixed-two':'Fixed groups of five and three',pooled:'Two groups, parents can mix',
 'vary-novelty':'Two groups, vary unusual picks','constant-transfer':'Two groups, one exchange allowed',
 'no-migration':'Two groups, no voluntary exchange','no-novelty':'Two groups, no unusual picks',
 'fixed-size':'Two groups, four parents each','regular-two':'Two groups, regular returns',
 'other-side':'Two groups, returns to main group','same-calendar':'Six top + two unusual, split timing',
 'matched-elite':'Top scores, split timing','matched-feedback':'Adjust random picks, split timing',
 'pareto-4':'Four top scores + four trade-offs'
};
for(let i=0;i<=8;i++)rules['random-'+i]=i===0?'Eight highest scores':i===8?'Eight random picks':(8-i)+' top scores + '+i+' random';
const aliases={'feedback-0-3-8':'feedback','feedback-0-3-0':'feedback-no-pause','pause-only':'pause',elite:'random-0',random:'random-8','discount-0.25':'discount'};
const name=k=>k.endsWith('-prompt')?name(k.slice(0,-7))+' · prompt returns':rules[aliases[k]||k.replace('lottery-','random-')];
const detail={
 'novel-2':'After six top scores, choose two plants that differ most from recent parents.',
 'novel-8':'Pick all eight for differences from recent parents.',
 feedback:'Allow up to three random picks as genetic variety falls. Pause them for eight rounds after news of a change.',
 'feedback-no-pause':'Allow up to three random picks as genetic variety falls, even after a change.',
 pause:'Choose five by score and three at random. Use only scores for eight rounds after news of a change.',
 tournament:'Shuffle plants into eight groups and take the highest score in each. This is called tournament selection.',
 front:'Favor plants no rival can match on every feature and beat on at least one. Rank those plants by score. This is the first Pareto group.',
 spread:'Favor plants no rival can match on all features and beat on one, then favor extremes and plants with few close neighbors. This is called Pareto spread.',
 'spread-2':'After six top scores, favor two widely separated trade-offs among the rest.',
 distant:'After six top scores, add plants whose inherited features differ most from those already chosen.',
 weakest:'Rank each plant by its lowest measured feature.',
 specialists:'Give each of the four possible goals two places.',
 niches:'Group plants by their strongest feature and give each group’s best score priority.',
 discount:'Reduce scores near the pass mark where a small measurement error could change a decision.',
 rank:'Draw without repeats, giving higher scores better odds.',
 'fixed-two':'Keep three parents in the second group, one unusual choice and up to one exchange. Return two stored entries every fifth round.',
 pooled:'Keep both selection rules, but let each new plant draw its parents from all eight.',
 'vary-novelty':'Give unusual plants one extra place after a 70% loss of genetic variety and subtract one for ten rounds after news of a change.',
 'constant-transfer':'Allow up to one exchange even after news of a change.',
 'no-migration':'Exchange only when there are too few eligible plants to fill the places.',
 'no-novelty':'Choose on score within each group.',
 'fixed-size':'Keep the second group at four parents even after a change.',
 'regular-two':'Bring two entries back every fifth round.',
 'other-side':'Stored plants enter the main group instead of the second group.',
 'same-calendar':'The single group uses the same return rule as the split. Actual dates can differ when variety changes.',
 'matched-elite':'The eight best scores use the same return rule as the split.',
 'matched-feedback':'Adjust random picks with variety, pause them after changes and use the split’s return rule.'
};
const metrics={
 product:['Trial score','Average score for the eight plants put forward. Higher is better.'],
 parent:['Parent score','Average score of the eight parents. This can differ from the trial score.'],
 misses:['Missed failures (%)','Percent of trial choices that secretly failed the check. Lower is better.'],
 diversity:['Genetic variety','Chance that two copies of the same part of the genetic instructions differ.'],
 group:['Second group size','Average number of the eight parent places in the second group. Multiply by six for test places.'],
 moves:['Exchanges','Average number of voluntary swaps of parents between the two groups per round.'],
 novel:['Unusual picks','Average number of parents picked for differences from recent parents.'],
 reserve:['Stored plants returned','Average number of test places used for returns per round, up to two.']
};
options('mode',Object.entries(modes).map(([k,v])=>[k,v[0]]));
options('metric',Object.entries(metrics).map(([k,v])=>[k,v[0]]));
const rivals=[decision.single,...chart.names.filter(k=>k!=='two'&&k!==decision.single)];
options('rival',rivals.map(k=>[k,name(k)]));
const paired=results.filter(r=>r.policy===decision.single);
$('headline').innerHTML=table(['Priorities','Two groups','One group','Difference'],paired.map(r=>[modes[r.mode][0],fmt(+r.product + +r.mean),fmt(r.product),signed(r.mean)]));
const split=results.filter(r=>r.policy==='two');
$('usage').innerHTML=table(['Per round','Second group','Swaps','Unusual picks'],split.map(r=>[modes[r.mode][0],...[r.group,r.moves,r.novel].map(v=>fmt(v,2))]));
function draw(){
 const mode=$('mode').value,rival=$('rival').value,key=$('metric').value,j=+$('block').value;
 const data=results.filter(r=>r.mode===mode),a=data.find(r=>r.policy==='two'),b=data.find(r=>r.policy===rival);
 const describe=k=>detail[k]||'Take the highest scores first and fill any random places by drawing from the remaining eligible plants.';
 $('explain').textContent=modes[mode][1];
 $('method').textContent=describe(rival.replace('-prompt',''))+(rival.endsWith('-prompt')?' Bring back two stored plants per round for up to 12 rounds after each announcement, subject to the shared limit.':chart.names.indexOf(rival)<chart.names.indexOf('two')?' Bring back two stored plants every fifth round.':'');
 $('other').textContent=name(rival);
 $('measure').textContent=metrics[key][1]+' Each point averages 50 rounds across the 32 test sets. The vertical scale adjusts to the comparison.';
 const values=[a,b].map(r=>chart.series[chart.modes.indexOf(mode)][chart.names.indexOf(r.policy)].map(t=>t[chart.fields.indexOf(key)]*(key==='misses'?100:1)));
 const all=values.flat(),lo=Math.min(...all),hi=Math.max(...all),pad=Math.max(.001,(hi-lo)*.1),min=Math.max(0,lo-pad),max=hi+pad;
 const x=i=>75+555*i/47,y=v=>215-195*(v-min)/(max-min),colors=['#14654e','#ca5a28'];
 let svg='';
 for(let i=0;i<=4;i++){
 const v=min+(max-min)*i/4;svg+=line(75,y(v),630,y(v))+txt(67,y(v)+5,fmt(v,(max-min)<.01?4:3),'end');
 }
 for(const i of [0,11,23,35,47])svg+=txt(x(i),244,(i+1)*50,'middle');
 svg+=line(x(j),18,x(j),216,'#879389',1.5);
 values.forEach((vs,i)=>{svg+='<polyline fill="none" stroke="'+colors[i]+'" stroke-width="3.4" stroke-dasharray="'+(i?'8 5':'none')+'" points="'+vs.map((v,k)=>x(k)+','+y(v)).join(' ')+'"/>'+dot(x(j),y(vs[j]),colors[i],5)});
 $('graph').innerHTML=svg;
 $('readout').textContent='Rounds '+(j*50+1)+'–'+((j+1)*50)+' · Two groups '+fmt(values[0][j])+' · Other '+fmt(values[1][j]);
 $('gap').innerHTML='<b>Trial score difference</b><span class="big">'+signed(b.mean)+'</span>Two groups minus the other rule over all rounds.<p class="note">95% range from '+signed(b.low)+' to '+signed(b.high)+'. Two groups scored higher in '+b.wins+' of 32 sets.</p>'+(mode==='stable'?'No change to recover from.':'First 15 rounds after changes<br><b>'+signed(a.early_value-b.early_value)+'</b>')+'<br>Last 200 rounds<br><b>'+signed(a.last200-b.last200)+'</b>';
 $('rank').innerHTML=table(['Rule','Trial score','After','Missed','Stopped'],data.sort((u,v)=>v.product-u.product).map(r=>[r===a?'Two groups':'<button data-choice="'+r.policy+'">'+name(r.policy)+'</button>',fmt(r.product),r.early_value?fmt(r.early_value):'—',pct(r.misses),r.stopped]));
}
$('rank').onclick=e=>{if(e.target.dataset.choice){$('rival').value=e.target.dataset.choice;draw();$('rival').focus()}};
for(let id of ['mode','metric','rival','block'])$(id).oninput=draw;
draw();
options('oldMode',[['open-shift','Shifts, with reserve'],['closed-shift','Shifts, without reserve'],['open-stable','Stable, with reserve'],['closed-stable','Stable, without reserve']]);
options('shortMode',[['average','All four conditions'],...['stable','shift'].flatMap(k=>['0.45','1.10'].map((e,i)=>[k+'-'+e,(k==='shift'?'Shift':'Stable')+', '+(i?'higher':'lower')+' error']))]);
function earlier(){
 const render=(id,records,field,title)=>$(id).innerHTML=table(['Rule',title,'Genetic variety','Missed'],records.sort((a,b)=>b[field]-a[field]).map(r=>[name(r.policy),fmt(r[field]),fmt(r.diversity),pct(r.exceed)]));
 render('oldRows',long.filter(r=>r.setting===$('oldMode').value),'mean','Average score');
 render('shortRows',short.filter(r=>r.scenario===$('shortMode').value&&r.cycle==='24'),'value','Final score')
}
$('shortMode').oninput=$('oldMode').oninput=earlier;earlier();

$('lag').innerHTML=table(['Rounds late','Wrong goal','One group','Two groups','Loss for one group'],delays.filter(r=>r.policy===decision.single).map(r=>{
 const b=delays.find(d=>d.policy==='two'&&d.delay===r.delay);
 return [r.delay,pct(r.wrong),fmt(r.score),fmt(b.score),'<div class="bar" style="width:'+Math.max(0,-r.mean/.08*100)+'%"></div>'+fmt(Math.abs(r.mean))];
}));
