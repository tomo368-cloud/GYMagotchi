// Pravidlá hladu, smädu a spánku. Rovnaké pravidlá sú v Logic.java (notifikácie).
const MEALS=[['Raňajky',510],['Desiata',690],['Obed',840],['Olovrant',990],['Večera',1110]];
const minOf=t=>{const d=new Date(t);return d.getHours()*60+d.getMinutes()};
const at=(t,min)=>{const d=new Date(t);d.setHours(0,min,0,0);return d.getTime()};
const hm=s=>{const[h,m]=s.split(':').map(Number);return h*60+m};
function inWindow(s,t){const a=hm(s.sleep.from),b=hm(s.sleep.to),m=minOf(t);return a===b?false:a<b?m>=a&&m<b:m>=a||m<b}
function isHungry(s,now){
 if(!s.meals.set)return false;
 const passed=MEALS.filter((m,i)=>s.meals.on[i]&&at(now,m[1])<=now).map(m=>at(now,m[1]));
 if(!passed.length)return false;
 const prev=passed.length>1?passed[passed.length-2]:at(now,0);
 return s.lastFood<=prev}
function lastSleepEnd(s,now){let e=at(now,hm(s.sleep.to));if(e>now){const d=new Date(e);d.setDate(d.getDate()-1);e=d.getTime()}return e}
const dayKey=t=>new Date(t).toDateString();
const drunkToday=(s,now)=>s.drunk.day===dayKey(now)?s.drunk.ml:0;
function isThirsty(s,now){
 if(drunkToday(s,now)>=s.water.goal)return false;
 const base=Math.max(s.lastDrink,s.sleep.wokeAt,s.installed,lastSleepEnd(s,now));
 return now-base>=7200000}
function stateOf(s,now){
 if(s.sleep.on)return'spanok';
 if(s.boost.until>now)return s.boost.type;
 if(inWindow(s,now))return'unava';
 const h=isHungry(s,now),t=isThirsty(s,now);
 if(h&&t)return Math.floor(now/6000)%2?'smad':'hlad';
 return h?'hlad':t?'smad':'ok'}
if(typeof module!=='undefined')module.exports={isHungry,isThirsty,stateOf,inWindow};
