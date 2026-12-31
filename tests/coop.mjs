// Žaidimas dviese: abu telefonai rodo tą patį tramvajaus laukimą, o du botai kartu įveikia lygį.
//   node tests/coop.mjs 61        – 61 lygyje tramvajaus dažnai tenka laukti abiem
import {begin,finish,open,tap,bot,broker,watchTram,check,exit} from './lib.mjs';
const LEVEL=+(process.argv[2]||61),SPEED=+(process.env.SPEED||3);
await begin();
const wire=broker(),[h,g]=await Promise.all([1,2].map(()=>open({level:LEVEL,speed:SPEED,wire}))),both=f=>Promise.all([h,g].map(f));
await h.evaluate(()=>hostStart());const room=await h.evaluate(()=>MP.room);await h.waitForFunction(()=>netOk());await g.evaluate(r=>guestStart(r),room);
await both(p=>p.waitForFunction(()=>MP.open&&MP.peerVer,null,{timeout:15000}));
await h.evaluate(L=>{VS.cfg.mode='coop';VS.cfg.L=L;vsStart('coop',L)},LEVEL);
await both(p=>p.waitForFunction(()=>COOP.on&&!VS.lock,null,{timeout:15000}));check(true,'telefonai susijungė, žaidimas dviese prasidėjo');
const off=await both(p=>p.evaluate(()=>Math.max(...[...game.inLot].map(id=>{const r=lotEl(id).getBoundingClientRect(),m=busMid(game.buses[id]);return Math.hypot(r.left+r.width/2-m.x,r.top+r.height/2-m.y)}))));
check(off.every(d=>d<2),'autobusai nupiešti ten, nuo kur pajudės',off);

// kiekvienas paspaudžia savo ekrane matomą autobusą, kuriam dabar tektų laukti tramvajaus (kiek laukti, abiem nusprendžia kūrėjas)
const find=async st=>{const ids=await h.evaluate(st=>{const g=game,now=performance.now(),o=[];for(const id of g.inLot){const b=g.buses[id];if(coopForeign(id,st)||b.lock>0||b.kind==='esc'||b.hidden)continue;const r=g.ray(b);if(r.blocked||g.inCells(g.robs,r.x,r.y)>=0||[0,400,800].some(t=>g.movers.some((m,i)=>g.moverAt(i,now+t).some(c=>c[0]===r.x&&c[1]===r.y))))continue;   // kol paspaudimas nukeliaus pas kūrėją, tramvajus gali pajudėti
      const l=g.inCells(g.lights,r.x,r.y);if(l>=0&&(g.red(l,now)||g.red(l,now+900)))continue;if(cFlight(st,id,{slot:g.S[st].slots.findIndex(s=>!s),ex:r.x,ey:r.y},now).at-now>=3000)o.push(id)}return o},st);
  return (st?g:h).evaluate(ids=>ids.find(id=>{const r=lotEl(id).querySelector('.bimg').getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!e&&!!e.closest(`.bus[data-id="${id}"]`)}),ids)};
const see=id=>both(p=>p.evaluate(id=>{const w=TW.get(id);return {st:w&&w.st,si:w&&w.si,left:w&&Math.round(w.t1-performance.now()),badges:document.querySelectorAll('.twb').length,marks:[0,1].map(st=>[...SD(st).bays.children].map((e,i)=>e.querySelector('.twm')?i:-1).filter(i=>i>=0).join()).join('|')}},id));
if(await h.evaluate(()=>game.movers.some(m=>m.kind==='tram')))for(const [st,p,who] of [[1,g,'svečio'],[0,h,'kūrėjo']]){
  let id=null;for(let i=0;i<300&&id==null;i++){id=await find(st);if(id==null)await h.waitForTimeout(50)}
  if(id==null){check(false,`${who} autobusas, kuriam tektų laukti tramvajaus, nerastas`);continue}
  await tap(p,id);await h.waitForTimeout(400);const [x,y]=await see(id);
  check(x.badges===1&&y.badges===1&&x.st===st&&y.st===st,`${who} laukiantį autobusą mato abu`,{x,y});
  check(x.si===y.si&&Math.abs(x.left-y.left)<400&&x.marks===y.marks&&x.marks===(st?'|'+x.si:x.si+'|'),`  sekundės ir pažymėta vieta abiejuose telefonuose sutampa`,{x,y});
  await tap(p,id);check(/Laukia tramvajaus/.test(await p.evaluate(()=>document.getElementById('toast').textContent)),'  antras paspaudimas – paaiškinimas');
  const end=await both(p=>p.waitForFunction(()=>!TW.size&&!document.querySelector('.twb,.twm'),null,{timeout:20000}).then(()=>true,()=>false));check(end.every(Boolean),'  atvažiavus žymų nebelieka')}

await both(watchTram);await both(p=>bot(p,500));await both(p=>p.waitForFunction(()=>game.status!=='play',null,{timeout:150000}).catch(()=>{}));await h.waitForTimeout(500);
const r=await both(p=>p.evaluate(()=>({status:game.status,left:game.inLot.size,s:Math.round(((endT||performance.now())-startT)/1000),marks:document.querySelectorAll('.twb,.twm').length,tram:[TRAM.hit.size,TRAM.all],S:game.S.map(s=>s.slots.map(q=>q&&[q.busId,q.ready]))})));
check(r.every(q=>q.status==='win'&&!q.marks),`${LEVEL} lygis įveiktas dviese per ${r[0].s} s`,r);
check(r.every(q=>!q.tram[0]),`nė vienas autobusas nepravažiavo kiaurai tramvajų (${r[0].tram[1]} ir ${r[1].tram[1]})`,r.map(q=>q.tram));
check(!h.errors.length&&!g.errors.length,'be klaidų',[h.errors,g.errors]);
await finish();exit();
