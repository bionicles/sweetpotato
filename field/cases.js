// Invented competing trial and supply limits shared by the walkthrough and SP-13.
function practiceWork(M,p,roster){
 const base={...p,book:{...p.book,rows:[],flex:false,weekdays:false,requireStock:false}};
 const n=base.reps*base.book.slips;
 const lots=roster.map(({id},i)=>({source:'Example batch',key:'slips',line:id,
   from:p.year+(i===2?'-06-01':'-05-01'),to:p.year+'-06-01',qty:n-Number(i===1)}));
 const area=4*p.reps*p.area;
 const bookings=M.work.commitments(base,M.tasks(base),M.work.field(base,area),area)
   .map(r=>({...r,source:'Example neighbor'}));
 return {lots,bookings}
}
