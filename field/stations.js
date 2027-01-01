function stationView(){
 const study=transferStudy(),labels=study.labels,tools=R.history;
 let custom=null,downloadable=null;
 const mode=$('stationMode'),trait=$('stationTrait');
 function draw(){
   const chosen=mode.value,measure=trait.value;
   const {cells,detail}=custom?study.collect(custom.map(r=>({...r,value:r[measure]})),chosen):
     {cells:fieldData.stations[measure+'_'+chosen]};
   const {stats,n,scored,picks,periods,choices}=study.evaluate(cells);
   const count=k=>cells.reduce((s,r)=>s+r[k],0);
   $('stationSource').textContent=custom?'Your history file · separate from the active plan':'North Carolina · 2008–2015';
   $('stationNote').hidden=!!custom;
   $('stationClear').hidden=!custom;
   $('stationExport').hidden=!custom||!n;
   $('stationMode').querySelector('[value=grades]').disabled=!!custom;
   downloadable=custom&&n?tools.predictions(detail,choices,labels):null;
   $('stationCounts').innerHTML=metrics([['Plots in the file',num(count('plots'))],['Missing or held weights',num(count('missing'))],
      ['Matched line results',num(n)],['Earlier results without a later match',num(count('prior')-n)]]);
   $('stationCoverage').innerHTML=table(['Year','Site','Plots','Missing or held','Earlier eligible','Matched'],
     cells.map(r=>[r.year,r.site,r.plots,r.missing,r.prior,r.n]));
   if(!n){
     $('stationScores').innerHTML=note('No matching line results. Check the years, site names, roles and missing weights.',true);
     $('stationPairs').innerHTML=$('stationDetails').innerHTML='';return
   }
   const high=Math.max(1,...stats.map(r=>r.miss)),top=[...stats].sort((a,b)=>a.miss-b.miss);
   const recent=stats.find(r=>r.method==='recent'),same=stats.find(r=>r.method==='line');
   $('stationScores').innerHTML='<p>Average miss per plot in kilograms across '+scored.length+' site and year combinations. Shorter bars mean smaller misses.</p>'+
     top.map(r=>'<div class="methodBar">'+labels[r.method]+'<span class="measure"><i style="width:'+100*r.miss/high+'%"></i><b>'+num(r.miss,2)+'</b></span></div>').join('')+
     '<p class="small">The longer site average beat the same line’s previous weight in '+recent.wins+' of '+scored.length+' comparisons. They tied in '+recent.ties+'.</p>'+
     (recent.min===null?'':'<p class="small">Leave out each test year in turn. The advantage of the longer average ranges from '+num(recent.min,2)+' to '+num(recent.max,2)+' kg. Negative values favor the line’s last result.</p>')+
     '<p class="small">Giving each matched line equal weight instead, the longer average missed by '+num(recent.weighted,2)+' kg and the line’s own result by '+num(same.weighted,2)+' kg.</p>';
   $('stationPairs').innerHTML=picks?'<p>We could compare at least two returning lines in '+periods+' cases. Here is the average later weight when keeping one line.</p>'+
     table(['Choice','kg per plot'],[['Best at this site last year',picks.line],['Best across sites last year',picks.both],['Random returning line',picks.random],['Best possible in hindsight',picks.highest]].map(([k,v])=>[k,num(v,2)]))+
     '<p class="small">We give tied choices equal chances. A site average alone gives every line the same prediction. We cannot score lines that never returned.</p>':
     note('At least two returning lines at a site are needed for a choice.');
   $('stationDetails').innerHTML=table(['Year','Site','Matches','Same line','Longer average','Best so far used'],
     scored.map(r=>[r.year,r.site,r.n,num(r.scores.line.miss,2),num(r.scores.recent.miss,2),labels[r.winner]]))
 }
 function change(rows){
   custom=rows;mode.value='complete';trait.value='commercial';draw()
 }
 mode.onchange=trait.onchange=draw;
 $('stationClear').onclick=()=>change(null);
 draw();
 return {load:text=>change(tools.parse(text)),download:()=>save('line-forecasts.csv',downloadable)}
}
