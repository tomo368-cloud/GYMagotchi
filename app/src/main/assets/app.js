// Obrazovky aplikácie
const N=window.Native;
const DEF={name:'',ready:false,hair:1,beard:0,gear:0,installed:Date.now(),
 meals:{set:false,notify:true,on:[true,true,true,true,true]},lastFood:0,
 water:{glass:250,goal:2500,notify:true,from:8,to:21,every:2},lastDrink:0,drunk:{day:'',ml:0},creatine:'',
 sleep:{from:'22:00',to:'06:30',on:false,wokeAt:0},boost:{type:'',until:0}};
let st=DEF;
try{const j=JSON.parse(N?N.load():localStorage.getItem('gym'));if(j)st=Object.assign({},DEF,j)}catch(e){}
function save(){const j=JSON.stringify(st);if(N)N.save(j);else try{localStorage.setItem('gym',j)}catch(e){}}
save();
Object.assign(S,{hair:st.hair,beard:st.beard,gear:st.gear});
const app=document.getElementById('app'),shell=document.createElement('div');
shell.className='shell';const status=document.createElement('p');shell.append(c,status);
let screen='home',flash=null,update={state:'',version:''};
function el(tag,props={},...kids){const e=document.createElement(tag);Object.assign(e,props);e.append(...kids.filter(k=>k!=null));return e}
function icn(name){const ic=I[name],n=Math.max(ic[0].length,ic.length),k=el('canvas',{width:n*4,height:n*4});
 icon(ic,(n-ic[0].length)*2,(n-ic.length)*2,4,k.getContext('2d'));return el('img',{src:k.toDataURL(),alt:''})}
const btn=(label,fn,ic,cls='')=>{const b=el('button',{type:'button',onclick:fn,className:cls},ic?icn(ic):null,label);return b};
const askNotif=()=>{if(N)N.askNotifications()};
const TEXT={ok:'Pripravený na tréning',hlad:'Som hladný!',smad:'Som smädný!',unava:'Už by som mal spať',spanok:'Spím, nerušiť',crea:'Creatine boost!',pre:'IDEME!!!',eat:'Mňam!',drink:'Glg glg'};
function current(){const now=Date.now();if(flash&&flash.until>now)return flash.mood;flash=null;return stateOf(st,now)}
function tickMood(){const m=screen==='design'?'ok':current();if(m!==mood){mood=m;f=0}status.textContent=TEXT[m];
 const p=document.getElementById('water');if(p){const ml=drunkToday(st,Date.now());p.value=ml;p.nextSibling.textContent=ml+' / '+st.water.goal+' ml'}draw()}
function go(s){screen=s;render()}
window.back=()=>{const d=document.querySelector('dialog');if(d){d.remove();if(screen==='food'&&!st.meals.set)go('main');return true}
 const to={design:'home',main:'home',food:'main',water:'main',sleep:'main','water-set':'water','sleep-set':'sleep'}[screen];
 if(!to)return false;go(to);return true};
function header(title,gearTo){return el('header',{},btn('←',()=>window.back()),el('h1',{textContent:title}),
 gearTo?btn('',typeof gearTo==='function'?gearTo:()=>go(gearTo),'gear'):el('span'))}
const bottom=(...k)=>el('div',{className:'row bottom'},...k);
function field(label,input){return el('div',{},el('h2',{textContent:label}),input)}
function check(label,value,fn){const i=el('input',{type:'checkbox',checked:value});i.onchange=()=>fn(i.checked);return el('label',{className:'check'},i,label)}
function select(value,options,fn){const s=el('select',{},...options.map(([v,t])=>el('option',{value:v,textContent:t})));s.value=value;s.onchange=()=>fn(s.value);return s}

const SCREENS={
home(){
 const name=el('input',{value:st.name,maxLength:16,placeholder:'napr. Gym Bro'});name.oninput=()=>{st.name=name.value;save()};
 const up=el('div',{className:'col bottom'});
 if(st.ready)up.append(btn('ENTER',()=>go('main'),null,'main'));
 if(update.state==='available')up.append(btn('Stiahnuť novú verziu '+update.version,()=>N.installUpdate(),null,'main'));
 else if(N)up.append(btn('Skontrolovať aktualizáciu',()=>{update={state:'checking'};render();N.checkUpdate()}));
 if(N)up.append(el('p',{className:'mut',textContent:({checking:'Kontrolujem…',current:'Máš najnovšiu verziu.',downloading:'Sťahujem, potom potvrď inštaláciu.',error:'Nepodarilo sa overiť. Skontroluj internet a či je repozitár verejný.'}[update.state]||'Verzia '+N.version())}));
 return [el('h1',{textContent:'GYMagotchi'}),shell,field('Meno postavičky',name),btn('Dizajn postavičky',()=>go('design')),up]},
design(){
 const rows=[['hair','Vlasy'],['beard','Brada'],['gear','Náradie']].map(([k,t])=>field(t,el('div',{className:'row'},...OPT[k].map((o,i)=>{
  const b=btn(o,()=>{S[k]=st[k]=i;f=0;save();render()});b.setAttribute('aria-pressed',S[k]===i);return b}))));
 return [header('Dizajn'),shell,...rows,bottom(btn('OK',()=>{st.ready=true;save();go('home')},null,'main'))]},
main(){return [header(st.name.trim()||'Gym Bro'),shell,bottom(
 btn('Jedlo',()=>{go('food');if(!st.meals.set)mealDialog()},'food'),btn('Voda',()=>{go('water');if(st.water.notify)askNotif()},'water'),btn('Spánok',()=>go('sleep'),'moon'))]},
food(){
 const eat=kind=>{st.lastFood=Date.now();st.sleep.on=false;save();eating=kind;flash={mood:'eat',until:Date.now()+3500};tickMood()};
 return [header('Jedlo',mealDialog),shell,bottom(btn('Kura a ryža',()=>eat('food'),'food'),btn('Ryba',()=>eat('fish'),'fish'),btn('Steak',()=>eat('steak'),'steak'))]},
water(){
 const drink=()=>{const now=Date.now();st.drunk={day:dayKey(now),ml:drunkToday(st,now)+st.water.glass};st.lastDrink=now;st.sleep.on=false;save();flash={mood:'drink',until:now+3000};tickMood()};
 const boost=(type)=>{const now=Date.now();st.boost={type,until:now+10*60000};if(type==='crea')st.creatine=dayKey(now);save();tickMood();render()};
 return [header('Voda','water-set'),shell,el('div',{},el('progress',{id:'water',max:st.water.goal}),el('p',{className:'mut'})),
  bottom(btn('Voda +'+st.water.glass,drink,'water'),btn(st.creatine===dayKey(Date.now())?'Creatine ✓':'Creatine',()=>boost('crea'),'bolt'),btn('Preworkout',()=>boost('pre'),'shaker'))]},
'water-set'(){
 const w=st.water,glass=el('input',{type:'number',inputMode:'numeric',min:50,max:1000,value:w.glass});
 glass.onchange=()=>{w.glass=Math.min(1000,Math.max(50,parseInt(glass.value)||250));glass.value=w.glass;save()};
 const out=el('h2',{textContent:'Denný cieľ: '+w.goal+' ml'}),goal=el('input',{type:'range',min:1500,max:6500,step:100,value:w.goal});
 goal.oninput=()=>{w.goal=+goal.value;out.textContent='Denný cieľ: '+w.goal+' ml';save()};
 const hours=[...Array(24).keys()].map(h=>[h,h+':00']);
 return [header('Nastavenie vody'),field('Veľkosť pohára (ml)',glass),el('div',{},out,goal),
  check('Upozorňovať na pitný režim',w.notify,v=>{w.notify=v;save();if(v)askNotif()}),
  el('div',{className:'row'},field('Od',select(w.from,hours,v=>{w.from=+v;save()})),field('Do',select(w.to,hours,v=>{w.to=+v;save()}))),
  field('Ako často',select(w.every,[[1,'Každú 1 hodinu'],[2,'Každé 2 hodiny'],[3,'Každé 3 hodiny']],v=>{w.every=+v;save()}))]},
sleep(){return [header('Spánok','sleep-set'),shell,bottom(
 btn('Ísť spať',()=>{st.sleep.on=true;flash=null;st.boost.until=0;save();tickMood()},'bed'),
 btn('Zobudiť',()=>{if(st.sleep.on){st.sleep.on=false;st.sleep.wokeAt=Date.now();save()}tickMood()},'sun'))]},
'sleep-set'(){
 const time=k=>{const i=el('input',{type:'time',value:st.sleep[k]});i.onchange=()=>{if(i.value){st.sleep[k]=i.value;save()}};return i};
 return [header('Čas spánku'),field('Zvyčajne idem spať o',time('from')),field('Zvyčajne vstávam o',time('to')),
  el('p',{className:'mut',textContent:'V tomto čase nechodia upozornenia a Gym Bro nie je hladný ani smädný.'})]}
};
function mealDialog(){
 const m=st.meals,d=el('dialog',{}),on=[...m.on];let notify=m.notify;
 d.append(el('h2',{textContent:'Ktoré jedlá ješ?'}),
  ...MEALS.map((x,i)=>check(x[0]+' do '+String(x[1]/60|0).padStart(2,'0')+':'+String(x[1]%60).padStart(2,'0'),on[i],v=>on[i]=v)),
  el('hr'),check('Upozorniť, keď je Gym Bro hladný',notify,v=>notify=v),
  el('div',{className:'row'},btn('OK',()=>{Object.assign(m,{set:true,on,notify});save();d.remove();if(notify)askNotif();tickMood()},null,'main')));
 d.oncancel=e=>{e.preventDefault();window.back()};
 document.body.append(d);d.showModal()}
function render(){app.replaceChildren(...SCREENS[screen]());tickMood()}
window.onUpdate=(state,version)=>{update={state,version};if(screen==='home'&&document.activeElement.tagName!=='INPUT')render()};
render();
setInterval(()=>{f++;tickMood()},110);
if(N){N.checkUpdate()}
