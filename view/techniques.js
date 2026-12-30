{
const schedule=(j,title,when)=>{
 const shares=comparison.schedules[j][1].map(v=>Math.round(100*v));
 return '<article class="panel"><div class="flex"><h3>'+title+'</h3><small>'+when+'</small></div><div class="weightline">'+shares.map(v=>'<span style="width:'+v+'%"></span>').join('')+'</div><small>'+['Yield','Dry matter','Stress performance'].map((name,i)=>'<span style="display:inline-block">'+name+' <b>'+shares[i]+'%</b></span>').join(' &nbsp; · &nbsp; ')+'</small></article>'
};
$('weightGrid').innerHTML=schedule(0,'Stable · same priorities','All 24 cycles')+schedule(2,'Shift · new priorities','Starts like Stable, then changes at cycle 13');
const methods={
 elite:['8 elite','Choose the eight highest combined scores among the plants that passed.'],
 random:['8 random','Draw eight eligible plants without replacement. No plant can fill two places.'],
 tournament:['Tournament','Shuffle the eligible plants into eight groups of similar size. Take the top score from each group.'],
 rank:['Rank lottery','Sample without replacement, favoring higher ranks. At the first draw, rank 1 has about 2.83 times the chance of rank 2.'],
 front:['First front','Favor candidates that no other plant equals or beats on every benefit while improving at least one. Use combined scores to sort and fill remaining places.'],
 'pareto-4':['4 elite + 4 front','Choose four by score, then favor the first Pareto front among those left. Many of these candidates already score highly.'],
 'discount-0.25':['Screen discount','Reduce the score more for plants just inside the screen cutoff. Pick the top eight adjusted scores.'],
 spread:['Pareto spread','Take successive groups of plants that no other remaining plant can match on all traits and beat on one. Favor widely spaced traits in the last group. This rule ignores score weights when choosing.'],
 'spread-2':['6 elite + 2 spread','Take six by score and use Pareto spread for two places among the remaining plants.']
};
for(const n of [1,2,4]) methods['lottery-'+n]=[(8-n)+' elite + '+n+' random','Choose the top '+(8-n)+' eligible plants by score. Draw '+n+' at random from the remaining plants that passed. A draw can still pick the next highest score.'];
const mixes=['elite','lottery-1','lottery-2','lottery-4','random'];
let selected='lottery-1',all=false;
$('compareCell').innerHTML='<option value="average">All four scenarios</option>' + labels.map((v,i)=>'<option value="'+studies[0].scenarios[i]+'">'+v+' error</option>').join('');
function showComparison(){
 const cycle=$('compareCycle').value,cell=$('compareCell').value;
 const byName=Object.fromEntries(comparison.rows.filter(r=>r.scenario===cell&&r.cycle===cycle).map(r=>[r.policy,r]));
 const visible=all?[...mixes,...Object.keys(methods).filter(k=>!mixes.includes(k))]:mixes;
 const bar=(v,max)=>'<i style="width:calc((100% - 62px) * '+(v/max)+')"></i><span>'+fmt(v)+'</span>';
 $('results').innerHTML=table(['Selection rule','Score','Diversity'],visible.map(k=>[
 '<button data-policy="'+k+'" aria-pressed="'+(selected===k)+'">'+methods[k][0]+'</button>',
 bar(byName[k].value,1),bar(byName[k].diversity,.5)]));
 const row=$('results').querySelector('[aria-pressed=true]');row.closest('tr').className='chosen';
 const r=byName[selected],base=byName.elite;
 const difference=100*(r.diversity/base.diversity-1);
 $('selectedRule').innerHTML='<div class="label">Cycle '+cycle+' · '+$('compareCell').selectedOptions[0].text+'</div><h3 style="margin:9px 0">'+methods[selected][0]+'</h3><p>'+methods[selected][1]+'</p>'+
 '<div class="rule"><small>Score difference from eight elite picks</small><div class="big">'+signed(+r.mean)+'</div><small>'+(selected==='elite'?'Reference rule':'95% paired interval from '+signed(+r.low)+' to '+signed(+r.high))+'</small></div>'+
 '<div class="rule"><b class="num">'+signed(difference,1)+'%</b><small>Relative change in diversity before selection</small></div>'+
 '<div class="rule"><b class="num">'+fmt(100*r.exceed,2)+'%</b><small>Chosen places above the hidden cutoff, compared with '+fmt(100*base.exceed,2)+'% for elite</small></div>';
}
$('results').onclick=e=>{const b=e.target.closest('button');if(b){selected=b.dataset.policy;showComparison();$('results').querySelector('[aria-pressed=true]').focus({preventScroll:true})}};
$('mixes').onclick=$('allrules').onclick=e=>{
 all=e.currentTarget.id==='allrules';
 $('mixes').setAttribute('aria-pressed',!all);$('allrules').setAttribute('aria-pressed',all);
 if(!all&&!mixes.includes(selected))selected='lottery-1';
 showComparison()
};
$('compareCell').onchange=$('compareCycle').onchange=showComparison;
showComparison()
}
