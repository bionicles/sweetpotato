// SP-15. The source reader and local upload use the same prediction and scoring functions.
function transferStudy(){
 const methods={site:'Site average',line:'Same line',blend:'Half of each',both:'Line across sites',recent:'Up to three years'};
 const labels={...methods,adaptive:'Best so far'};
 const average=a=>a.reduce((s,v)=>s+v,0)/a.length;
 function grouped(rows,key){
   const groups=new Map();
   for(const r of rows){
     if(!groups.has(r[key]))groups.set(r[key],[]);
     groups.get(r[key]).push(r)
   }
   return groups
 }
 const close=(a,b)=>Math.abs(a-b)<1e-9;
 function prepare(rows,partial){
   const sites=new Map();
   for(const [site,records] of grouped(rows,'site')){
     const seasons=new Map();
     for(const [year,plots] of grouped(records,'year')){
       const lines=new Map(),all=grouped(plots,'id');
       for(const [id,group] of all){
         const known=group.filter(r=>r.value!==null);
         if(known.length&&(partial||known.length===group.length))
           lines.set(id,{role:group[0].role,value:average(known.map(r=>r.value))})
       }
       seasons.set(year,{site,year,lines,planned:all.size,plots:plots.length,missing:plots.filter(r=>r.value===null).length,
         mean:lines.size?average([...lines.values()].map(r=>r.value)):null})
     }
     sites.set(site,seasons)
   }
   return sites
 }
 function recentAverage(local,year){
   const prior=[1,2,3].map(n=>local.get(year-n)?.mean).filter(v=>v!=null);
   return prior.length?average(prior):null
 }
 function predict(sites,site,year,id){
   const local=sites.get(site),prior=local.get(year-1);
   const line=prior.lines.get(id).value;
   const both=average([...sites.values()].map(s=>s.get(year-1)?.lines.get(id)?.value).filter(v=>v!==undefined));
   const recent=recentAverage(local,year);
   return {site:prior.mean,line,blend:(prior.mean+line)/2,both,recent}
 }
 function shortlist(rows){
   if(rows.length<2)return null;
   const chosen=k=>{
     const best=Math.max(...rows.map(r=>r.f[k]));
     return average(rows.filter(r=>close(r.f[k],best)).map(r=>r.actual))
   };
   return {line:chosen('line'),both:chosen('both'),random:average(rows.map(r=>r.actual)),highest:Math.max(...rows.map(r=>r.actual))}
 }
 function score(rows,method){
   const delta=rows.map(r=>r.f[method]-r.actual);
   return {miss:average(delta.map(Math.abs)),bias:average(delta)}
 }
 function collect(rows,mode='complete'){
   const sites=prepare(rows,mode==='partial'),cells=[],detail=[];
   for(const [site,seasons] of sites)for(const [year,current] of seasons){
     const last=seasons.get(year-1);
     const eligible=record=>[...record.lines].filter(([,r])=>mode!=='test'||r.role==='test');
     const prior=last?eligible(last):[],present=eligible(current);
     const matched=present.filter(([id])=>last?.lines.has(id)).map(([id,r])=>
       ({site,year,id,actual:r.value,f:predict(sites,site,year,id)}));
     const n=matched.length;
     const scores=n?Object.fromEntries(Object.keys(methods).map(k=>[k,score(matched,k)])):null;
     const {plots,planned,missing}=current;
     cells.push({site,year,plots,planned,missing,complete:current.lines.size,prior:prior.length,present:present.length,
       n,scores,selection:shortlist(matched)});
     detail.push(...matched)
   }
   cells.sort((a,b)=>a.year-b.year||(a.site<b.site?-1:a.site>b.site?1:0));
   return {cells,detail}
 }
 function evaluate(cells){
   const active=cells.filter(r=>r.n),keys=Object.keys(methods);
   const years=[...new Set(active.map(r=>r.year))].sort((a,b)=>a-b);
   const choices=new Map(),running=Object.fromEntries(keys.map(k=>[k,0]));
   const scored=[];
   for(const year of years){
     let winner=keys[0];
     for(const k of keys)if(running[k]<running[winner]-1e-9)winner=k;
     choices.set(year,winner);
     for(const r of active.filter(r=>r.year===year)){
       scored.push({...r,winner,scores:{...r.scores,adaptive:r.scores[winner]}});
       for(const k of keys)running[k]+=r.scores[k].miss
     }
   }
   const n=scored.reduce((s,r)=>s+r.n,0);
   const stats=!n?[]:Object.keys(labels).map(k=>{
     const diff=r=>r.scores.line.miss-r.scores[k].miss;
     const omitted=years.length>1?years.map(y=>average(scored.filter(r=>r.year!==y).map(diff))):[];
     return {method:k,n,periods:scored.length,miss:average(scored.map(r=>r.scores[k].miss)),
       bias:average(scored.map(r=>r.scores[k].bias)),weighted:scored.reduce((s,r)=>s+r.n*r.scores[k].miss,0)/n,
       wins:scored.filter(r=>diff(r)>1e-9).length,ties:scored.filter(r=>close(diff(r),0)).length,
       gain:average(scored.map(diff)),min:omitted.length?Math.min(...omitted):null,max:omitted.length?Math.max(...omitted):null}
   });
   const select=scored.filter(r=>r.selection);
   const picks=select.length?Object.fromEntries(['line','both','random','highest'].map(k=>[k,average(select.map(r=>r.selection[k]))])):null;
   return {stats,scored,n,choices,periods:select.length,picks}
 }
 return {collect,evaluate,methods,labels,prepare,recentAverage}
}

// A common fixed-plot format for local, historical comparisons only.
function historyTools({require,validName,clean,csv,number}){
 const header='site,year,plot,line,role,total_kg,commercial_kg';
 function parse(text){
   const [h,...data]=clean(text),seen=new Set(),roles=new Map(),names=new Map();
   require(h===header&&data.length>0&&data.length<=10000,'Use the history template with 1 to 10,000 plots.');
   const rows=data.map((row,i)=>{
     const [site,y,plot,id,role,a,b,...extra]=row.split(','),where=' on row '+(i+2)+'.';
     require(b!==undefined&&!extra.length&&[site,plot,id].every(validName)&&/^\d{4}$/.test(y)&&+y>=1900&&+y<=2100,'Check the site, year, plot and line'+where);
     for(const [key,label] of [['s',site],['l',id]]){
       const idKey=key+label.toLowerCase();
       require(!names.has(idKey)||names.get(idKey)===label,'Use consistent capitalization'+where);
       names.set(idKey,label)
     }
     require(['test','check'].includes(role)&&(!roles.has(id)||roles.get(id)===role),'Use one role per line, test or check'+where);
     roles.set(id,role);
     const key=[site,y,plot.toLowerCase()].join(',');
     require(!seen.has(key),'Repeated plot'+where);seen.add(key);
     const total=a===''?null:number(a,0,100000,'total kilograms'+where);
     require(b===''||total!==null,'Include total weight with commercial weight'+where);
     const commercial=b===''?null:number(b,0,total,'commercial kilograms'+where);
     return {site,year:+y,plot,id,role,total,commercial}
   });
   require(new Set(rows.map(r=>r.site)).size<=50,'Use at most 50 comparable sites.');
   return rows
 }
 function example(){
   const rows=[];
   for(const site of ['Farm A','Farm B'])for(const year of [2022,2023,2024,2025])
    for(let i=0;i<8;i++){
      const total=30+(year*7+i*11+site.charCodeAt(5)*(i+1))%23;
      rows.push([site,year,i+1,'Line '+(i%4+1),i%4?'test':'check',total,total-5-i%3])
    }
   return header+'\r\n'+csv(rows)
 }
 function predictions(detail,choices,labels){
   return csv([['site','year','line','actual_kg',...Object.keys(labels),'adaptive_rule'],...detail.map(r=>{
     const k=choices.get(r.year);
     return [r.site,r.year,r.id,r.actual,...Object.values(r.f),r.f[k],k]
   })])
 }
 return {parse,example,predictions}
}
