// A simple, repeatable comparator for trials with measured preceding seasons.
function plotRate(row,key){
 return row[key]*43560/row.area
}
function previousHarvest(p,id,history,cutoff){
 const last=history.filter(r=>r.site===p.site&&r.id===id&&r.plot?.startsWith((p.year-1)+'-'));
 if(!last.length||last.some(r=>r.available>=cutoff||r.status==='missing'))return null;
 const perAcre=key=>last.reduce((s,r)=>s+plotRate(r,key),0)/last.length;
 return {total:perAcre('pounds'),sorted:perAcre('passed')}
}
function recentSite(p,history,cutoff){
 const rows=history.filter(r=>r.site===p.site&&r.plot).map(r=>({...r,year:Number(r.plot.slice(0,4))}))
   .filter(r=>r.year<p.year&&r.year>=p.year-3);
 if(!rows.length)return null;
 const service=transferStudy();
 const estimate=k=>{
   const data=rows.map(r=>({...r,value:r.available>=cutoff||r.status==='missing'?null:plotRate(r,k)}));
   return service.recentAverage(service.prepare(data,false).get(p.site),p.year)
 };
 const total=estimate('pounds');
 return total===null?null:{total,sorted:estimate('passed')}
}
function compareHarvests(scored){
 const paired=scored.filter(r=>r.truth!==null&&r.last);
 const rows=[];
 for(const [label,truth,model,prior] of [['Total','truth','forecast','total'],['First sort','sorted','gradeForecast','sorted']]){
   if(!paired.length)break;
   const error=f=>paired.reduce((s,r)=>s+Math.abs(r[truth]-f(r)),0)/paired.length;
   rows.push({label,model:error(r=>r[model]),prior:error(r=>r.last[prior]),recent:error(r=>r.recent[prior])})
 }
 return {rows,n:paired.length,missing:scored.filter(r=>r.truth===null).length,count:scored.length}
}
function reviewTable(scored){
 const {rows,n,missing,count}=compareHarvests(scored);
 if(!rows.length)return '<p class="small">No matching plots yet. Compare after two consecutive harvests with the same lines.</p>';
 return '<h3>Did the model beat the previous harvest?</h3>'+
   '<p>Average miss in pounds per acre on the same '+n+' plots. Smaller is better.</p>'+
   table(['Weight','Model','Previous harvest','Site average'],rows.map(r=>[r.label,num(r.model),num(r.prior),num(r.recent)]))+
   '<p class="small">'+missing+' current results missing. '+(count-n-missing)+' measured plots lack a complete, timely comparison for that line from the previous year. Failed crops count as zero. Plots share seasons and may not be independent.</p>'
}
function reviewFile(scored,csv){
 return csv([['site','plot','line','status','harvest','available','total_lb_acre','model_total','prior_total','sorted_lb_acre','model_sorted','prior_sorted','paired','site_total','site_sorted'],
   ...scored.map(r=>[r.site,r.plot,r.id,r.status,r.date,r.available,r.truth,r.forecast,r.last?.total,r.sorted,r.gradeForecast,r.last?.sorted,r.truth!==null&&!!r.last,r.recent?.total,r.recent?.sorted])])
}
