// Žaidimas dviese: abu telefonai rodo tą patį tramvajaus laukimą, o du botai kartu įveikia lygį.
//   node tests/coop.mjs 58        – 58 lygyje tramvajaus dažnai tenka laukti abiem
import {begin,finish,open,tap,bot,broker,check,exit} from './lib.mjs';
const LEVEL=+(process.argv[2]||58),SPEED=+(process.env.SPEED||3);
await begin();
const wire=broker(),[h,g]=await Promise.all([1,2].map(()=>open({level:LEVEL,speed:SPEED,wire}))),both=f=>Promise.all([h,g].map(f));
await h.evaluate(()=>hostStart());const room=await h.evaluate(()=>MP.room);await h.waitForFunction(()=>netOk());await g.evaluate(r=>guestStart(r),room);
await both(p=>p.waitForFunction(()=>MP.open&&MP.peerVer,null,{timeout:15000}));
await h.evaluate(L=>{VS.cfg.mode='coop';VS.cfg.L=L;vsStart('coop',L)},LEVEL);
await both(p=>p.waitForFunction(()=>COOP.on&&!VS.lock,null,{timeout:15000}));check(true,'telefonai susijungė, žaidimas dviese prasidėjo');
const off=await both(p=>p.evaluate(()=>Math.max(...[...game.inLot].map(id=>{const r=lotEl(id).getBoundingClientRect(),m=busMid(game.buses[id]);return Math.hypot(r.left+r.width/2-m.x,r.top+r.height/2-m.y)}))));
check(off.every(d=>d<2),'autobusai nupiešti ten, nuo kur pajudės',off);

// kiekvienas paspaudžia savo ekrane matomą autobusą, kuriam dabar tektų laukti tramvajaus
const find=p=>p.evaluate(()=>{const seen=id=>{const r=lotEl(id).querySelector('.bimg').getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!e&&!!e.closest(`.bus[data-id="${id}"]`)};const g=game,me=COOP.host?0:1,now=performance.now();for(const id of g.inLot){const b=g.buses[id];if(coopForeign(id,me)||b.lock>0||b.kind==='esc'||b.hidden||!seen(id))continue;const r=g.ray(b);if(r.blocked||g.inCells(g.robs,r.x,r.y)>=0||[0,400,800].some(t=>g.movers.some((m,i)=>g.moverAt(i,now+t).some(c=>c[0]===r.x&&c[1]===r.y))))continue;   // kol paspaudimas nukeliaus pas kūrėją, tramvajus gali pajudėti
   
    const l=g.inCells(g.lights,r.x,r.y);if(l>=0&&(g.red(l,now)||g.red(l,now+900)))continue;const si=g.S[me].slots.findIndex(s=>!s),rg=route(r.x,r.y,cBayCenter(me,si,b.len).x,me?g.H:-1);if(tramDelay(rg,Math.min(3200,rg.length*170+500))>=3500)return id}return null});
let a=null,b=null;if(await h.evaluate(()=>game.movers.some(m=>m.kind==='tram'))){
  for(let i=0;i<300&&(a==null||b==null);i++){[a,b]=await both(find);if(a==null||b==null)await h.waitForTimeout(50)}
  if(a==null||b==null)throw new Error('nerasta autobusų, kuriems tektų laukti tramvajaus');
  await Promise.all([tap(h,a),tap(g,b)]);await h.waitForTimeout(400);
  const see=()=>both(p=>p.evaluate(()=>({w:[...TW].map(([id,w])=>({id,st:w.st,si:w.si,left:Math.round(w.t1-performance.now())})).sort((x,y)=>x.id-y.id),badges:document.querySelectorAll('.twb').length,marks:[0,1].map(st=>[...SD(st).bays.children].map((e,i)=>e.querySelector('.twm')?i:-1).filter(i=>i>=0).join())})));
  const [x,y]=await see(),ids=[a,b].sort((p,q)=>p-q).join();
  check(x.w.map(w=>w.id).join()===ids&&y.w.map(w=>w.id).join()===ids&&x.badges===2&&y.badges===2,'abu mato abu laukiančius autobusus',{x,y});
  check(x.w.every((w,i)=>y.w[i]&&w.st===y.w[i].st&&w.si===y.w[i].si&&Math.abs(w.left-y.w[i].left)<400),'sekundės ir vietos abiejuose telefonuose sutampa',{x,y});
  check(x.marks.every(m=>m!=='')&&x.marks.join('|')===y.marks.join('|'),'vieta pažymėta kiekvieno savo stotelėje',[x.marks,y.marks]);
  await tap(g,b);check(/Laukia tramvajaus/.test(await g.evaluate(()=>document.getElementById('toast').textContent)),'svečio antras paspaudimas – paaiškinimas');
  const end=await both(p=>p.waitForFunction(()=>!TW.size&&!document.querySelector('.twb,.twm'),null,{timeout:20000}).then(()=>true,()=>false));check(end.every(Boolean),'abiem atvažiavus žymų nebelieka')}

await both(p=>bot(p,500));await both(p=>p.waitForFunction(()=>game.status!=='play',null,{timeout:150000}).catch(()=>{}));await h.waitForTimeout(500);
const r=await both(p=>p.evaluate(()=>({status:game.status,left:game.inLot.size,s:Math.round(((endT||performance.now())-startT)/1000),marks:document.querySelectorAll('.twb,.twm').length,S:game.S.map(s=>s.slots.map(q=>q&&[q.busId,q.ready]))})));
check(r.every(q=>q.status==='win'&&!q.marks),`${LEVEL} lygis įveiktas dviese per ${r[0].s} s`,r);
check(!h.errors.length&&!g.errors.length,'be klaidų',[h.errors,g.errors]);
await finish();exit();
