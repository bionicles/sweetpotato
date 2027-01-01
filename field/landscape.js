// Original pixel landscape. The number of beds and water equipment follow the plan.
function landscape(canvas,p,night){
 const g=canvas.getContext('2d');
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))};
 const disk=(x,y,r,c)=>{for(let j=-r;j<=r;j++){let a=Math.floor(Math.sqrt(r*r-j*j));box(x-a,y+j,a*2+1,1,c)}};
 let seed=36;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const gradient=g.createLinearGradient(0,0,0,90);
 gradient.addColorStop(0,night?'#25305a':'#86cee0');gradient.addColorStop(1,night?'#c28382':'#fff3bd');
 box(0,0,384,152,gradient);
 if(night)for(let i=0;i<70;i++)box(rand()*384,rand()*54,1,1,'#fff1ca');
 disk(300,27,15,night?'#fff8d2':'#fff3b1');if(night)disk(306,22,13,'#505079');
 function cloud(x,y,s){
   for(let [u,v,w,h] of [[0,0,48,3],[9,-5,33,6],[17,-10,15,8],[20,-12,9,3],[-7,2,59,2]])
     box(x+u*s,y+v*s,w*s,h*s,night?'#997e99':'#fff8df');
 }
 cloud(21,24,.8);cloud(186,19,1.1);cloud(316,39,.7);
 for(let x=0;x<384;x+=2){
   let top=48+5*Math.sin(x*.05)+7*Math.sin(x*.024+.9);
   box(x,top,2,47,night?'#4b5272':'#80b2a4');
   box(x,top+4,2,42,night?'#444e66':'#79a79c');
   box(x,63+8*Math.sin(x*.028),2,37,night?'#364e55':'#67987b');
 }
 box(0,74,384,78,'#abc659');
 function tree(x,y,s){
   const trunk='#68472e';box(x-2,y-15,4,18,trunk);
   disk(x,y-14,s,'#2d654b');disk(x-3,y-15,s-1,'#40804a');disk(x+3,y-20,s-3,'#73a44a');
   disk(x-5,y-19,s-4,'#98b94e');box(x-3,y+3,s+3,2,'#74963e')
 }
 for(let i=0;i<43;i++)tree(rand()*384,74+rand()*4,6+Math.floor(rand()*5));
 // A shaded barn and a small grain silo.
 const wood='#a44f36',dark='#573e38',cream='#ffeece';
 box(63,37,20,49,'#8ca8a0');disk(73,38,10,'#799294');box(65,38,10,47,'#c7d6c2');
 for(let i=0;i<6;i++)box(63,39+7*i,20,2,'#67817d');
 box(69,25,7,4,'#536864');
 box(71,83,97,7,'#79973f');box(78,54,37,32,'#d46843');box(115,54,43,32,wood);
 for(let i=0;i<19;i++)box(79+i*4,56,1,29,i<9?'#bd5439':'#904634');
 for(let i=0;i<23;i++){
   const w=Math.floor(i*.99);
   box(96+w,33+i,46,1,i<3?'#2e4b4e':'#4b6565');
   box(96-w,33+i,2*w,1,'#cf5e3a');
   box(94-w,33+i,4,2,dark);box(96+w,33+i,3,2,dark);
 }
 for(let i=0;i<6;i++)for(let j=0;j<20;j++)box(100+i*7+j,36+j,1,1,'#385356');
 box(119,55,44,3,dark);box(85,63,23,23,cream);box(87,65,19,21,'#924433');
 for(let i=0;i<19;i++){box(87+i,66+i,2,2,cream);box(105-i,66+i,2,2,cream)}
 box(92,47,9,9,cream);box(94,49,5,5,dark);
 for(let i=0;i<2;i++){box(122+i*19,65,11,10,cream);box(124+i*19,66,7,7,'#40504e');box(127+i*19,66,1,7,cream)}
 for(let y=85;y<152;y++)box(91-(y-85)*.95,y,12+(y-85)*.7,1,'#e2b570');
 for(let i=0;i<900;i++)box(rand()*384,90+rand()*61,rand()*4,1,rand()>.5?'#92b54c':'#bed56c');
 for(let x=170;x<370;x+=17){box(x,76,3,13,'#906139');box(x,76,2,11,cream);box(x,79,17,2,cream);box(x,84,17,2,cream)}
 tree(32,94,19);tree(54,97,13);tree(361,92,16);tree(346,85,12);
 function wheel(x,y,r){disk(x,y,r,'#393a32');disk(x,y,r-2,'#f0bd54');disk(x,y,1,dark)}
 box(127,91,26,9,'#357452');box(130,81,11,12,'#2c574f');box(132,83,7,8,'#b2dcdb');
 box(126,80,17,3,'#e8a344');box(148,84,2,8,'#3b483e');box(151,93,3,3,cream);wheel(132,100,7);wheel(150,101,4);
 for(let block=0;block<p.reps;block++){
   const h=53/p.reps,y=93+block*h;
   for(let col=0;col<4;col++){
     const w=38+block*4,x=179+col*(w+6)-block*9;
     for(let i=0;i<h-3;i++)box(x-i*.55,y+i,w+i*.65,1,i<h-6?'#b36b39':'#864830');
     for(let i=0;i<w-1;i+=5){
        const u=x+i,v=y+2+rand()*3;
        disk(u,v,4,'#386237');disk(u-2,v-2,3,col===0?'#66983f':'#44824c');
        box(u,v-5,4,3,col===0?'#bfd557':'#8cba4c');box(u-2,v-4,1,2,'#cee070');
     }
     box(x+w-3,y-4,1,10,dark);box(x+w-7,y-6,7,5,col===0?'#ffe791':cream)
   }
 }
 if(p.water)for(let s=0;s<3;s++){
   const x=206+54*s;box(x,101,2,22,'#477986');box(x-2,100,6,3,'#385e6e');
   for(let i=-18;i<=18;i+=2)box(x+i,93+(Math.abs(i)-9)**2*.1,1,2,'#c4f0f4')
 }
 for(let x=0;x<133;x+=4){disk(x,151-Math.floor(rand()*5),6,'#39764a');box(x,141+rand()*5,4,3,'#84af47');if(rand()<.4)box(x,140,2,3,'#ffe495')}
 if(night){box(0,55,384,100,'#16223c55');box(94,49,5,5,'#ffd47c');for(let i=0;i<2;i++)box(124+i*19,66,7,7,'#ffbe69')}
}
