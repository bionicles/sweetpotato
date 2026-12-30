const months=['May','Jun','Jul','Aug','Sep'];
function color(temp,shade){
 const stops=[[95,172,202],[155,212,186],[255,224,138],[226,118,76]];
 const t=Math.max(0,Math.min(2.999,(temp-26)*.3)),i=Math.floor(t);
 return 'rgb('+stops[i].map((v,k)=>Math.round((v+(stops[i+1][k]-v)*(t-i))*shade)).join(',')+')'
}
function terrain(){
 const angle=+$('angle').value*Math.PI/180;
 const flat=$('flat').getAttribute('aria-pressed')==='true';
 const p=(x,y,z)=>flat?[80+19*x,36+58*y]:[169+x*16-y*30*Math.sin(angle),154+x*4*Math.sin(angle)+y*21-z*.36];
 const poly=(pts,fill)=>'<polygon points="'+pts.map(t=>t.join(',')).join(' ')+'" fill="'+fill+'" stroke="#133b36" stroke-width=".4"/>';
 let h='';
 for(let y=0;y<5;y++){
 const [u,v]=p(0,y+.55,0);h+=txt(56,v+4,months[y],'end')+line(60,v,u-5,v,'#628579');
 h+=line(...p(0,y,0),...p(35,y,0),'#42645f')
 }
 for(let x=0;x<=35;x+=5)h+=line(...p(x,0,0),...p(x,5,0),'#42645f');
 for(let x of [0,9,19,29,34])h+=txt(...p(x+.2,flat?5.6:6,0),1991+x,'middle');
 if(!flat)for(let mm of [0,100,200,300,400]){
 let [u,v]=p(35.3,0,mm);h+=line(u,v,u+9,v,'#70928a')+txt(u+13,v+5,mm)}
 wx.forEach((r,i)=>{
 let x=+r.year-1991,y=+r.month-5,z=+r.PRCP,t=+r.TMAX;
 let a=p(x,y,z),b=p(x+.88,y,z),c=p(x+.88,y+.87,z),d=p(x,y+.87,z),e=p(x+.88,y,0),f=p(x+.88,y+.87,0),g=p(x,y+.87,0);
 h+='<g data-id="'+i+'">'+(flat?'':poly([b,e,f,c],color(t,.63))+poly([c,f,g,d],color(t,.85)))+poly([a,b,c,d],color(t,1));
 if(flat)h+=poly([p(x+.1,y+.85),p(x+.77,y+.85),p(x+.77,y+.85-z/480),p(x+.1,y+.85-z/480)],'#174240');
 h+='</g>' 
 });
 $('angle').disabled=flat;
 $('terrain').innerHTML=h+'<g id="marker" style="pointer-events:none"></g>';
 function focus(i){
 let r=wx[i];$('date').textContent=months[r.month-5]+' '+r.year;$('climate').textContent=fmt(r.PRCP,1)+' mm · '+fmt(r.TMAX,1)+' °C';
 $('year').value=r.year;$('month').value=r.month;
 let [u,v]=p(r.year-1991+.44,r.month-5+.44,+r.PRCP);
 $('marker').innerHTML=line(u,v,u,v-21,'white',2)+dot(u,v-21,'#ed7449',5);
 }
 const pick=e=>{let g=e.target.closest('[data-id]');if(g)focus(+g.dataset.id)};
 $('terrain').onpointerover=pick;$('terrain').onclick=pick;
 $('year').oninput=$('month').oninput=()=>focus((+$('year').value-1991)*5+(+$('month').value-5));
 $('year').oninput()
}
$('flat').onclick=()=>{
 const flat=$('flat').getAttribute('aria-pressed')!=='true';
 $('flat').setAttribute('aria-pressed',flat);
 $('flat').textContent=flat?'Show 3D columns':'Show flat grid';
 $('wxnote').textContent=flat?'Dark bars show monthly rainfall from 0 to 400 mm. Tile color shows mean daily high.':'Hover or tap a column to inspect it. Use the year and month controls for precise selection.';
 terrain()
};
$('angle').oninput=terrain;terrain()
