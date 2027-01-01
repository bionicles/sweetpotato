// Independent capacity illustration. A family row is a joint draw, not a local match.
function nursery(p,responses){
 let x=8191;
 const next=()=>((x=x*16807%2147483647)/2147483647);
 function count(n,prob){
   let sum=0;
   for(let i=0;i<n;i++)if(next()<prob)sum++;
   return sum
 }
 const runs=512,starts=[],kept=[];
 for(let i=0;i<runs;i++){
   let grown=0;
   for(let pair=0;pair<6;pair++){
     const [rate,seeds,germ]=responses[Math.floor(next()*responses.length)];
     const pods=count(p.attempts,rate/100);
     const supply=pods*Math.floor(seeds)+count(pods,seeds%1);
     grown+=count(supply,germ/100)
   }
   starts.push(grown);
   kept.push(count(Math.min(grown,p.nursery),p.advance/100))
 }
 const avg=a=>a.reduce((x,y)=>x+y,0)/runs;
 return {starts:avg(starts),over:starts.filter(n=>n>p.nursery).length/runs,
   retained:avg(kept),enough:kept.filter(n=>n>=p.goalLines).length/runs}
}
