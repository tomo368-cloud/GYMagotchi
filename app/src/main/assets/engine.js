// Kreslenie postavičky (rovnaké ako v schválenom prototype)
const OPT={hair:['Plešatý','Normálne','Mullet'],beard:['Oholený','Fúz','Brada'],gear:['Činky','Kettlebell','Nič']};
let S={hair:1,beard:0,gear:0},mood='ok',eating='food';
const imgs={};for(const k in SPR){const i=new Image();i.onload=()=>draw();i.src='data:image/png;base64,'+SPR[k];imgs[k]=i}
const c=Object.assign(document.createElement('canvas'),{width:460,height:550}),x=c.getContext('2d');
const off=document.createElement('canvas');off.width=460;off.height=550;const o=off.getContext('2d');
const K='#000',W='#fff',G='#808080',U=7.4,OX=75,OY=100;
let f=0;
const R=(a,b,w,h,col=K)=>{o.fillStyle=col;o.fillRect(Math.round(a),Math.round(b),Math.ceil(w),Math.ceil(h))};
const PAL={'#':'#111',o:'#fff','+':'#808080',b:'#8a4513',n:'#d9822b',l:'#f4ae4a',c:'#fff1d0',u:'#2f7de1',s:'#9fd6ff',r:'#e0362c',y:'#ffd21f',a:'#ff8a00',p:'#8b3fd1',g:'#2fa84f'};
function icon(rows,a,b,u,ctx=x){rows.forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch!=='.'){ctx.fillStyle=PAL[ch];ctx.fillRect(Math.round(a+i*u),Math.round(b+j*u),Math.ceil(u),Math.ceil(u))}}))}
const I={
food:[
'...bbbb.............',
'..bllnnb............',
'.bllnnnnb...........',
'.blnnnnnb....####...',
'.bnnnnnnb..##oooo##.',
'..bnnnnb..#oocooocc#',
'...bbnnb..#cooocooo#',
'....#cc#.##########.',
'.....#cc##uuuuuuuu#.',
'....#cccc#usssssuu#.',
'.....#..#.#uuuuuu#..',
'...........######...'],
water:['#.........#','#ooooooooo#','#ooooooooo#','#sssssssss#','.#uuusuuu#.','.#uusuuuu#.','.#uuuuuuu#.','.#uuuuuuu#.','..#######..'],
batt:['###########..','#ooooooooo#..','#rroooooooo##','#rroooooooo##','#rroooooooo##','#ooooooooo#..','###########..'],
shaker:['...####..','...#gg#..','.#######.','.#ggggg#.','.#ooooo#.','.#ooooo#.','.#ppppp#.','.#pyypp#.','.#ppppp#.','.#######.'],
bolt:['....###','...#ya#','..#ya#.','.#yyyy#','.###ya#','..#ya#.','.#a##..','.##....'],
z:['uuuuu','...u.','..u..','.u...','uuuuu'],
moon:['..yyy.','.yy...','yy....','yy....','yy...y','.yyyyy','..yyy.'],
drop:['..u..','..u..','.usu.','usuuu','uuuuu','.uuu.'],
star:['..a..','..y..','ayoya','..y..','..a..'],
db:['.##....##.','#++#..#++#','#++####++#','#++####++#','#++#..#++#','.##....##.'],
kb:['..####..','.#....#.','.#....#.','..####..','.######.','########','##++####','##+#####','.######.'],
ok:['.rr.rr.','rorrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...']};
function bubble(ic){const a=306,b=6,w=148,h=108;
 const Q=(c,...r)=>{x.fillStyle=c;x.fillRect(...r)};
 Q(K,a+8,b,w-16,h);Q(K,a,b+8,w,h-16);Q(W,a+8,b+6,w-16,h-12);Q(W,a+6,b+8,w-12,h-16);
 Q(K,a+10,b+h-4,16,16);Q(W,a+14,b+h-8,8,16);Q(K,a-2,b+h+14,10,10);
 const u=Math.floor(Math.min((w-20)/ic[0].length,(h-20)/ic.length));
 icon(ic,a+(w-ic[0].length*u)/2,b+(h-ic.length*u)/2,u)}
// face helpers, coordinates relative to the sprite
let dx=0,dy=0;
const P=(a,b,w,h,col)=>R(OX+dx+a,OY+dy+b,w,h,col);
const EY=[105,182];
function eyes(type){for(const e of EY){P(e-2,113,27,39,W);
 if(type==='closed'){P(e,134,23,7);P(e-4,128,7,7);P(e+20,128,7,7)}
 if(type==='half'){P(e-3,126,29,7);P(e+4,133,15,15);P(e+4,156,15,4,G)}
 if(type==='wide'){P(e-2,113,27,37);P(e+2,117,11,11,W);P(e+15,138,6,6,W)}
 if(type==='sad'){P(e+2,122,19,26);P(e+5,125,7,7,W)}}}
function brows(type){P(92,88,48,24,W);P(170,88,48,24,W);
 for(let s=0;s<2;s++)for(let i=0;i<6;i++){const inner=s?5-i:i; // inner: 0 = outer end
  const t=type==='sad'?-inner:type==='angry'?inner:0, base=type==='sad'?108:type==='angry'?89:97;
  P((s?172:94)+i*7.4,base+t*2.6,8,9)}}
function mouth(type){const b=S.beard;let y=172;
 if(b===0)P(124,166,64,30,W); if(b===1){y=192;P(132,188,46,22,W)} if(b===2){y=174;P(126,173,58,23,W)}
 const h=b===0?1:.75;
 if(type==='open'){P(141,y,30,22*h);P(148,y+11*h,16,11*h,G)}
 if(type==='tongue'){P(132,y+2,48,7);P(148,y+9,20,17*h);P(152,y+9,12,13*h,G)}
 if(type==='flat'){P(140,y+9,32,7)}
 if(type==='wavy'){for(let i=0;i<6;i++)P(133+i*8,y+(i%2?6:12),9,7)}
 if(type==='grin'){P(130,y+1,52,21*h);P(136,y+6,40,9*h,W);P(154,y+6,4,9*h)}
 if(type==='o'){const s=f%20<10?12:18;P(148,y+4,s,s*h)}}
// idle routine: [arm pose, gear position, ticks]
const flex=[['flex','floor',7],['flex2','floor',3],['flex','floor',7],['flex2','floor',3],['flex','floor',7]];
const reps=[['down','hand',4],['mid','hand',3],['up','hand',6],['mid','hand',3]];
const IDLE=[['hold','hand',28],...reps,...reps,...reps,['down','hand',5],['reach','floor',7],['down','floor',5],...flex,['down','floor',5],['reach','floor',6],['down','hand',5]];
const IDLE0=[['hold','',32],...flex.map(s=>[s[0],'',s[2]])];
function idle(){const seq=S.gear===2?IDLE0:IDLE;let n=f%seq.reduce((s,a)=>s+a[2],0);for(const s of seq){if(n<s[2])return s;n-=s[2]}}
const HAND={down:[65,322],mid:[38,272],up:[54,238],reach:[28,348]};
const img=k=>imgs[k];
// draw a left-arm layer, mirrored for the right side
function layer(k,right,ox,oy,lift=0){o.save();if(right){o.translate(2*(OX+dx)+310,0);o.scale(-1,1)}
 o.drawImage(img(k),OX+dx-ox,OY+dy-oy-lift);o.restore()}
function gearAt(px,py){const k=S.gear===0?I.db:I.kb;o.save();icon(k,px-(k[0].length*7.4)/2,py-(S.gear===0?22:8),7.4,o);o.restore()}
function figure(){
 const h=''+S.hair+S.beard, right=S.gear===0;
 if(mood==='ok'){const [pose,where]=idle();
  const floor=()=>{if(where==='floor')gearAt(OX+(right?288:22),OY+435-(S.gear===0?22:58))};
  if(pose==='hold'){o.drawImage(img(h+S.gear),OX+dx,OY+dy);return}
  const P2=pose.startsWith('flex');
  o.drawImage(img(h+(P2?'3':'2')),OX+dx,OY+dy);
  if(P2){const lift=pose==='flex2'?-7:0;layer('flex',false,89,89,lift);layer('flex',true,89,89,lift);floor();return}
  o.save();o.beginPath();o.rect(right?OX+dx+155:0,0,right?300:OX+dx+155,550);o.clip();o.drawImage(img(h+'3'),OX+dx,OY+dy);o.restore();layer(pose,right,89,89);
  floor();
  if(where==='hand'){const [hx,hy]=HAND[pose];gearAt(OX+dx+(right?310-hx:hx),OY+dy+hy)}
  return}
 if(mood==='spanok'){o.drawImage(img(h+'3'),OX+dx,OY+dy);layer('down',false,89,89);layer('down',true,89,89);return}
 o.drawImage(img(h+S.gear),OX+dx,OY+dy)}
function draw(){
 if(!c.isConnected)return;
 o.globalCompositeOperation='source-over';R(0,0,460,550,W);
 if(Object.values(imgs).some(i=>!i.complete||!i.naturalWidth))return;
 dx=0;dy=0;const slow=Math.floor(f/8)%2;
 if(mood==='ok'&&slow&&idle()[0]==='hold')dy=-U;if(mood==='spanok')dy=slow*U;if(mood==='unava')dy=U;
 if(mood==='pre')dx=(f%2?4:-4);if(mood==='crea')dy=f%8<4?-U*2:0;
 R(105,OY+435,250,7,'#bcbcbc');
 o.imageSmoothingEnabled=false;figure();
 if(mood==='ok'&&f%40>37)eyes('closed');
 if(mood==='hlad'){brows('sad');eyes('sad');mouth('open');if(f%10<6)for(const s of[60,240]){P(s,300,8,8);P(s+(s<150?-9:9),309,8,16);P(s,326,8,8)}}
 if(mood==='smad'){brows('sad');eyes('sad');mouth('tongue')}
 if(mood==='unava'){brows('sad');eyes('half');mouth('wavy')}
 if(mood==='spanok'){eyes('closed');mouth('o')}
 if(mood==='crea'){brows('angry');mouth('grin')}
 if(mood==='pre'){brows('angry');eyes('wide');mouth('grin')}
 if(mood==='eat')mouth(f%6<3?'open':'flat');
 if(mood==='drink')mouth('o');
 if(mood==='ok'&&idle()[0].startsWith('flex'))mouth('grin');
 x.globalCompositeOperation='source-over';x.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--lcd').trim();x.fillRect(0,0,460,550);
 x.globalCompositeOperation='multiply';
 if(mood==='spanok'){o.globalCompositeOperation='multiply';R(0,0,460,550,'#aab4dc')}
 x.drawImage(off,0,0);
 x.globalCompositeOperation='source-over';
 if(mood==='hlad')bubble(I.food);
 if(mood==='eat')bubble(I[eating]);
 if(mood==='drink')bubble(I.water);
 if(mood==='smad'){bubble(I.water);icon(I.drop,OX+278,OY+40+(f%12)*4,6)}
 if(mood==='unava'){bubble(I.batt);icon(I.drop,OX+10,OY+70+(f%20)*3,6)}
 if(mood==='spanok'){for(let i=0;i<3;i++){const p=(f+i*10)%30;icon(I.z,330+p*2+i*4,120-p*3.6,3+p/7)}icon(I.moon,28,30,9)}
 if(mood==='crea'){bubble(I.bolt);[[30,200],[400,260],[55,380],[390,430],[70,90]].forEach((p,i)=>{if((f+i*3)%10<6)icon(I.star,p[0],p[1],7)});
  x.font='700 30px Pix,monospace';x.textAlign='center';x.fillStyle='#1557c0';x.fillText('+ CREATINE',180,48+(f%8<4?0:-3))}
 if(mood==='pre'){bubble(I.shaker);
  for(let i=0;i<7;i++){const h=30+((f*13+i*29)%60),y=170+i*48+((f+i)%3)*6;x.fillStyle=(f+i)%3?'#ff8a00':'#e0362c';x.fillRect(8+(i%2)*12,y,8,h);x.fillRect(440-(i%2)*12,y+12,8,h)}
  icon(I.bolt,20,40,9);if(f%4<2)icon(I.bolt,80,20,6)}
 x.fillStyle='rgba(0,0,0,.03)';for(let y=0;y<550;y+=4)x.fillRect(0,y,460,1)}
I.fish=['.............','....uuuu..u..','..uusssuu.uu.','.us#sssssuuu.','.ussssssuuuu.','..uussuuu.uu.','....uuuu..u..'];
I.steak=['...rrrrr....','.rrrrrrrrr..','rrrccrrrrrr.','rrcoocrrrrrr','rrrccrrrrrrr','.rrrrrrrrrr.','..bbbbrrbbb.','.....bbbb...'];
I.bed=['#...........','#...........','#.oo........','#oooouuuuuu#','#uuuuuuuuuu#','############','#..........#'];
I.sun=['....a....','.a.....a.','...yyy...','..yyyyy..','a.yyyyy.a','..yyyyy..','...yyy...','.a.....a.','....a....'];
I.gear=['...##...','.#.##.#.','..####..','###..###','###..###','..####..','.#.##.#.','...##...'];
