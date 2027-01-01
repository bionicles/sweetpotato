// Keep forecasting in the published browser engine. No field outcomes for 2019 are provided.
const {data,train,seasons}=JSON.parse(require('node:fs').readFileSync(0,'utf8'));
const model=makePlanner({...data,weather:data.weather.slice(0,2019-1991)});
const kgHaToLbAcre=4046.8564224/10000/0.45359237;
function setup(s){
 return {...model.defaults,year:+s.year,start:s.plant.slice(5),days:+s.days}
}
const output=[];
for(const source of train){
 for(const water of [0,1]){
   const p={...setup(seasons[1]),water,yield:source.total*kgHaToLbAcre,pass:100*source.market/source.total};
   const result=model.predict(p,{id:source.line},[],model.histories(p));
   output.push({line:source.line,rule:water?'automatic':'rain',total:result.gross/kgHaToLbAcre,market:result.gross*result.grade/kgHaToLbAcre})
 }
}
// Separate post-outcome context. Never an input to the forecasts above.
const full=makePlanner(data);
const station=seasons.map(s=>{
 const p=setup(s),weather=full.histories(p).find(r=>r.year===p.year);
 return {...s,harvest:full.harvest(p),airport_rain_cm:+(weather.rain/10).toFixed(2)}
});
process.stdout.write(JSON.stringify({output,station}));
