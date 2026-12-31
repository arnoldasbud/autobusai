// Botas pereina lygius pagal jų sprendimą ir tikrina, ar laimima.
//   node tests/bot.mjs 9 13 18 28 51        – nurodyti lygiai
//   SPEED=6 DELAY=5000 node tests/bot.mjs 13 – greitesnis laikas, lėtesnis žaidėjas (piko valandoje turi likti ★ už eilę)
import {begin,finish,open,bot,check,exit} from './lib.mjs';
const levels=process.argv.slice(2).map(Number),SPEED=+(process.env.SPEED||6),DELAY=+(process.env.DELAY||400),PAR=+(process.env.PAR||3);
if(!levels.length)levels.push(9,13,18,28,51);
await begin();
await Promise.all(Array.from({length:PAR},async()=>{for(let L;(L=levels.shift());){
  const p=await open({level:L,speed:SPEED});await bot(p,DELAY);
  await p.waitForFunction(()=>game.status!=='play',null,{timeout:120000}).catch(()=>{});await p.waitForTimeout(300);
  const r=await p.evaluate(()=>{const g=game,el=(endT||performance.now())-startT;return {status:g.status,reason:g.reason,left:g.inLot.size,qi:g.qi+'/'+g.queue.length,s:Math.round(el/1000),stars:g.status==='win'?g.stars(el):0,lt:g.lt,maxBack:g.maxBack,chal:g.chalOk(el),slots:g.slots.map(s=>s&&[s.busId,s.ready]),marks:document.querySelectorAll('.twb,.twm').length}});
  check(r.status==='win'&&!r.marks&&!p.errors.length&&(r.lt!=='rush'||r.maxBack<=24),`${L} lygis: ${r.s} s, ${r.stars}★${r.chal?', užduotis įvykdyta':''}${r.lt==='rush'?', ilgiausia eilė '+r.maxBack:''}`,{...r,errors:p.errors});
  await p.done()}}));
await finish();exit();
