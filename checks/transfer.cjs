const input=JSON.parse(require('node:fs').readFileSync(0,'utf8'));
const service=transferStudy(),result={};
for(const [name,r] of Object.entries(input)){
 const cells=r.rows?service.collect(r.rows,r.mode).cells:r.cells;
 const {stats,scored,periods,picks}=service.evaluate(cells);
 result[name]={cells,stats,scored,periods,picks}
}
process.stdout.write(JSON.stringify(result));
