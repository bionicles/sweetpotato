// An empirical comparison that never changes the local plan or its assumptions.
function waterTradeoffs(lines){
 const sorted=key=>[...lines].sort((a,b)=>b[key]-a[key]);
 const wet=sorted('wet'),dry=sorted('dry');
 const frontier=lines.filter(a=>!lines.some(b=>b.wet>=a.wet&&b.dry>=a.dry&&
                     (b.wet>a.wet||b.dry>a.dry)));
 const thresholds=new Set([0,1]);
 for(let i=0;i<frontier.length;i++)for(const b of frontier.slice(i+1)){
   const a=frontier[i],p=(a.wet-b.wet)/(a.wet-b.wet+b.dry-a.dry);
   if(p>0&&p<1)thresholds.add(p)
 }
 function mix(prob){
   const score=a=>a.wet*(1-prob)+a.dry*prob;
   return lines.map(a=>({...a,average:score(a),low:Math.min(a.dry,a.wet),
     regret:Math.max(wet[0].wet-a.wet,dry[0].dry-a.dry),front:frontier.includes(a)}))
     .sort((a,b)=>b.average-a.average)
 }
 const cuts=[...thresholds].sort((a,b)=>a-b);
 const regions=[];
 for(let j=1;j<cuts.length;j++){
   const low=cuts[j-1],high=cuts[j],leader=mix((low+high)/2)[0].line;
   if(regions.length&&regions.at(-1).leader===leader)regions.at(-1).high=high;
   else regions.push({low,high,leader})
 }
 return {mix,frontier,regions,wet,dry}
}
