{
const H=horizon, A=H.lock.adaptive, C=['#136e63','#c85228','#81579c'];
const definitions={
 [A]:['Adaptive','Reserve round(3 × fraction of starting diversity lost) places at random, except during the eight-generation pause.'],
 'feedback-0-3-0':['Adaptive without pause','Use measured diversity to adjust the ratio every generation, including immediately after a change.'],
 'pause-only':['Fixed with pause','Give three places to chance except for eight generations of all-elite picks after each change.'],
 tournament:['Tournament','Randomly divide eligible plants into eight groups. Pick the highest weighted score in each.'],
 front:['First Pareto front','Favor plants no other plant can beat on one benefit while matching or exceeding all others. Break ties by weighted score.'],
 spread:['Pareto spread','Fill successive Pareto groups. When one overflows, favor endpoints and widely spaced benefits. Ignore current weights.'],
 'novel-8':['Novelty only','Pick the eight most different from recent selections in measured traits, even if their scores are low.'],
 'novel-2':['6 elite + 2 novel','Pick six by score and two by distance to the three nearest selections in the last four generations.'],
 distant:['6 elite + 2 distant','After six elite picks, twice choose the candidate with the greatest genetic distance from its nearest selected neighbor.'],
 weakest:['Best weakest trait','Rank each candidate by its lowest benefit across all twelve objectives.'],
 specialists:['Specialist team','Let each group of three traits choose its best remaining plant, twice.'],
 niches:['Trait leaders','Group plants by strongest trait. Give priority to the highest weighted score in each group.']
};
for(let n=0;n<=8;n++)definitions['random-'+n]=[n===0?'8 elite':n===8?'8 random':(8-n)+' elite + '+n+' random','Give '+(8-n)+' places to the highest scores, then draw '+n+' at random from the remaining eligible plants.'];
const name=id=>definitions[id][0], pct=v=>fmt(v*100,1)+'%', ci=(r,level='')=>signed(+r['low'+level])+' to '+signed(+r['high'+level]);
const compare=$('challenger'),setting=$('setting'),slider=$('generation');
compare.innerHTML=Object.keys(definitions).filter(k=>k!==A).map(k=>'<option value="'+k+'">'+name(k)+'</option>').join('');
compare.value=H.lock.fixed;
function plot(id,lines,lo,hi,ticks,selected=0,shift=false){
 const count=lines[0].length,x=i=>57+545*(i-1)/(count-1),y=v=>209-175*(v-lo)/(hi-lo);
 let h='';
 if(shift)for(let j=51;j<300;j+=50) h+='<rect x="'+x(j-9)+'" y="28" width="'+(x(j+9)-x(j-9))+'" height="181" fill="#efe9da"/>';
 for(let j=0;j<=4;j++){let v=lo+(hi-lo)*j/4;h+=line(57,y(v),602,y(v))+txt(49,y(v)+5,fmt(v,hi>1?0:hi<.2?3:2),'end')}
 for(let t of ticks) h+=txt(x(t),235,t,'middle');
 if(shift)h+=txt(325,16,'Shaded bands show possible change dates','middle');
 if(selected)h+=line(x(selected),26,x(selected),209,'#224943',1,'3 2');
 lines.forEach((r,j)=>{
 h+='<polyline fill="none" stroke="'+C[j]+'" stroke-width="2.3" stroke-linejoin="round" stroke-dasharray="'+(j===1?'6 2':'')+'" points="'+r.map((v,i)=>x(i+1).toFixed(2)+','+y(v).toFixed(2)).join(' ')+'"/>';
 if(selected)h+=dot(x(selected),y(r[selected-1]),C[j])
 });
 $(id).innerHTML=h
}
function update(){
 const which=setting.value,b=compare.value,z=+slider.value,m=$('signal').value,series=H.paths[which],shift=which.endsWith('shift');
 $('conditions').textContent=(which.startsWith('open')?'Open brings back two stored founders every fifth generation. ':'Closed uses descendants only. ')+(shift?'Shift moves 85% of the score to a different group of three traits five times.':'Stable keeps 85% on the same three traits.')+' The remaining nine traits share 15%.';
 const notes={value:'Mean of the eight chosen scores. A hidden burden above the cutoff earns zero. Each curve averages 96 worlds.',diversity:'Chance that two sampled chromosome copies carry different variants, averaged over 30 positions before selection.',random:'Places assigned uniformly at random among eligible plants. Other uses of chance, such as forming tournament groups, do not count.',exceed:'Share of chosen places above the true simulated cutoff despite passing the measurement screen.'};
 $('signalNote').textContent=notes[m];$('round').textContent=z;
 const lines=[series[A][m],series[b][m]];
 const ymax={value:1,diversity:.5,random:8,exceed:Math.max(.05,Math.ceil(100*Math.max(...lines.flat()))/100)}[m];
 const ymin=m==='value'?Math.max(0,Math.floor(10*Math.min(...lines.flat()))/10-.05):0;
 plot('longchart',lines,ymin,ymax,[1,50,100,150,200,250,300],z,shift);
 $('longLegend').innerHTML=[A,b].map((k,i)=>'<div style="border-color:'+C[i]+'"><small>'+name(k)+'</small><strong class="num">'+fmt(lines[i][z-1],m==='random'?2:4)+'</strong></div>').join('');
 const r=H.effects.find(e=>e.contrast===which+'/mean/feedback-minus-'+b);
 const rows=H.summaries.filter(o=>o.setting===which);
 const find=k=>rows.find(o=>o.policy===k);
 $('longCard').innerHTML='<div class="label">Adaptive minus '+name(b)+'</div><div class="big">'+signed(+r.mean)+'</div><small>Mean score difference over all 300 generations<br>95% paired interval from '+ci(r)+'</small>'+
 table(['Selection','Mean score',shift?'After changes':'Same dates'],[A,b].map(k=>[name(k),fmt(find(k).mean),fmt(find(k).early)]))+
 '<small>Last column averages the first 15 generations starting at each of five change dates.</small><p class="rule"><b>'+name(b)+'</b> · '+definitions[b][1]+'</p>';
 const n=series[A].random[z-1];
 $('seats').innerHTML=Array.from({length:8},(_,i)=>{let start=Math.max(0,Math.min(100,(8-n-i)*100));return '<span style="background:linear-gradient(90deg,#136e63 '+start+'%,#cd572a '+start+'%)"></span>'}).join('');
 $('seatNote').innerHTML='Generation '+z+' &nbsp; <b style="color:#136e63">'+fmt(8-n,2)+' elite</b> &nbsp; <b style="color:#af4520">'+fmt(n,2)+' random</b>';
 $('allLong').innerHTML=table(['Rule','Mean','Early','Diversity','Active'],rows.sort((x,y)=>y.mean-x.mean).map(o=>[o.policy===A?'<b>Adaptive</b>':'<button data-compare="'+o.policy+'" aria-pressed="'+(o.policy===b)+'">'+name(o.policy)+'</button>',fmt(o.mean),fmt(o.early),fmt(o.diversity),o.survivors]));
}
$('allLong').onclick=e=>{const k=e.target.dataset.compare;if(k){compare.value=k;update();$('longrun').scrollIntoView()}};
$('longchart').onclick=e=>{const box=e.currentTarget.getBoundingClientRect();slider.value=1+Math.round(((e.clientX-box.left)*620/box.width-57)/545*299);update()};
for(const el of [compare,setting,slider,$('signal')])el.oninput=update;
$('trainBars').innerHTML=Array.from({length:9},(_,i)=>{const v=H.lock.scores['random-'+i];return '<div><small>'+fmt(v,4)+'</small><i style="height:'+Math.round(v*55)+'px;background:'+(i===3?C[1]:C[0])+'"></i>'+i+'</div>'}).join('');
$('adaptiveTrain').textContent=fmt(H.lock.scores[A]);
$('frontBars').innerHTML=H.fronts.map(r=>'<div><span>'+r.traits+' benefits</span><i style="width:'+pct(r.share)+';background:'+C[0]+'"></i><b>'+pct(r.share)+'</b></div>').join('');
let mode='offspring';
function offer(){
 const t=$('forkTarget').value,keys=['wide','narrow','none'];
 const lines=keys.map(k=>H.forks.filter(r=>r.mode===mode&&r.target===t&&r.offer===k).map(r=>+r.value));
 const r=H.forkEffects.find(x=>x.contrast===mode+'/later/wide-minus-narrow/'+t);
 plot('forkChart',lines,Math.max(0,Math.floor(10*Math.min(...lines.flat()))/10-.05),1,[1,5,10,15,20]);
 $('forkLegend').innerHTML=['Eight different','Eight copies','No offer'].map((v,i)=>'<b style="color:'+C[i]+'">'+v+'</b>').join('')+'<small>Response generation →</small>';
 $('forkCard').innerHTML='<div class="label">Wide minus narrow · generations 2–20</div><div class="big">'+signed(+r.mean)+'</div><small>97.5% paired interval from '+ci(r,'975')+'</small><p class="rule">'+r.positive+' of 96 worlds improved. The median difference was '+signed(+r.median)+'. '+(mode==='offspring'?'Each new plant inherits contributions from two parents.':'Each selected plant is copied six times. There are no new inherited combinations.')+'</p>';
}
for(const k of ['offspring','copies'])$(k).onclick=()=>{mode=k;for(const a of ['offspring','copies'])$(a).setAttribute('aria-pressed',a===mode);offer()};
$('forkTarget').onchange=offer;
$('carryTable').innerHTML=table(['Past rule','First 100','Same goal','New goal'],H.carry.map(r=>[name(r.policy),fmt(r.past),fmt(r.stable),fmt(r.shift)]));
$('timingBars').innerHTML='<div><b>Timing</b><span></span><b>Mean</b><b>Early</b></div>'+H.times.map((r,i)=>'<div><b>'+['Regular','Immediate','5 later','15 later'][i]+'</b><i style="background:'+(i===1?'#ffc186':'#89c5b4')+';width:'+pct(r.mean)+'"></i><span>'+fmt(r.mean,3)+'</span><span>'+fmt(r.early,3)+'</span></div>').join('');
const timing=H.timeEffects.find(r=>r.contrast==='mean/delay-0-minus-regular');
$('timingNote').textContent='Immediate access gained '+signed(+timing.mean)+' over regular access (95% paired interval '+ci(timing)+') and improved '+timing.positive+' of 96 worlds.';
update();offer();
}
