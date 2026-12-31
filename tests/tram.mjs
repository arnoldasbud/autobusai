// Tramvajaus laukimas: ar matosi, kad autobusas laukia ir kad jo vieta stotelėje užimta, ir ar jis visada atvažiuoja.
//   node tests/tram.mjs
import {begin,finish,open,tap,bot,watchTram,check,exit} from './lib.mjs';
const LEVEL=51;

// palaukia progos ir grąžina autobusą, kuriam dabar tektų laukti bent min ms
async function waiter(p,min){for(let i=0;i<150;i++){
  const r=await p.evaluate(min=>{const g=game,now=performance.now(),o=[];for(const id of g.inLot){const b=g.buses[id],r=g.ray(b);if(b.lock>0||b.kind==='esc'||r.blocked||g.inCells(g.robs,r.x,r.y)>=0||[0,300,600].some(t=>g.movers.some((m,i)=>g.moverAt(i,now+t).some(c=>c[0]===r.x&&c[1]===r.y))))continue;   // kol bakstelės, tramvajus gali pajudėti
      const l=g.inCells(g.lights,r.x,r.y);if(l>=0&&(g.red(l,now)||g.red(l,now+300)))continue;const si=g.slots.findIndex((s,i)=>!s&&g.accepts(i,b));if(si<0)continue;
      const ms=trip(b,{ex:r.x,ey:r.y},bayCenter(si,b.len).x,-1,q=>flyPath(b,q,si)).d;if(ms>=min)o.push({id,si,ms,len:b.len})}
    return o.sort((a,b)=>b.len-a.len)[0]},min);if(r)return r;await p.waitForTimeout(100)}
  throw new Error('nerastas autobusas, kuriam tektų laukti tramvajaus')}
// randa tokį autobusą ir bakstelėja; jei kol bakstelėjo privažiavo tramvajus ar užsidegė raudona – bando iš naujo
async function send(p,min){for(let i=0;i<6;i++){const b=await waiter(p,min),t0=Date.now();await tap(p,b.id);const r=await p.evaluate(id=>({ok:game.slots.some(s=>s&&s.busId===id),moves:game.moves}),b.id);if(r.ok)return {...b,t0,moves:r.moves};await p.waitForTimeout(700)}
  throw new Error('autobusas neišvažiuoja')}
// ką mato žaidėjas
const look=(p,id)=>p.evaluate(id=>{const R=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,b:r.bottom,vis:getComputedStyle(e).visibility}},el=document.querySelector(`#world .bus[data-id="${id}"]`),bays=[...document.getElementById('bays').children];
  const t=document.getElementById('toast');return {car:R(el&&el.querySelector('.bimg')),blink:!!el&&el.classList.contains('tw')&&el.querySelectorAll('.hz').length===4,badge:R(document.querySelector('.twb div')),badges:document.querySelectorAll('.twb').length,text:(document.querySelector('.twb span')||{}).textContent,
    marks:bays.map((b,i)=>b.querySelector('.twm')?i:-1).filter(i=>i>=0),buses:bays.map((b,i)=>b.querySelector('.bbus')?i:-1).filter(i=>i>=0),toast:t.classList.contains('show')?t.textContent:'',moves:game.moves,slots:game.slots.map(s=>s&&{id:s.busId,ready:s.ready}),flies:document.querySelectorAll('#fx .fly').length}},id);
const arrive=(p,si)=>p.waitForFunction(si=>game.slots[si]&&game.slots[si].ready&&document.getElementById('bays').children[si].querySelector('.bbus'),si,{timeout:15000}).then(()=>true,()=>false);

async function basic(){const p=await open({level:LEVEL}),b=await send(p,3000),{t0}=b;await p.waitForTimeout(500);const a=await look(p,b.id);
  check(a.badges===1&&/^\d+ s$/.test(a.text)&&a.blink,'virš autobuso – ženkliukas su sekundėmis, autobusas mirksi',a);
  check(Math.abs(a.badge.x-a.car.x)<12&&a.badge.b<=a.car.y,'ženkliukas yra virš savo autobuso',a);
  check(a.marks.join()===String(b.si)&&!a.buses.length,'jo vieta stotelėje pažymėta',a);
  await tap(p,b.id);await p.waitForTimeout(400);const c=await look(p,b.id);
  check(/Laukia tramvajaus/.test(c.toast)&&/Išvažiuos po \d+ s · vieta stotelėje jau užimta/.test(c.toast),'paspaudus dar kartą – paaiškinimas',c.toast);
  check(c.moves===b.moves&&c.slots.filter(Boolean).length===1,'antras paspaudimas nėra ėjimas',c);
  await p.waitForTimeout(1100);const m=await look(p,b.id);check(parseInt(m.text)<parseInt(a.text)&&m.toast.includes('po '+m.text+' ·'),'sekundės mažėja ir ženkliuke, ir paaiškinime',[a.text,m.text,m.toast]);
  await p.waitForFunction(()=>document.querySelector('#fx .fly'),null,{timeout:20000});const d=Date.now()-t0-b.ms,e=await look(p,b.id);
  check(Math.abs(d-150)<500,'išvažiuoja, kai baigiasi sekundės',d+' ms');
  check(!e.badges&&!e.car&&e.marks.length===1,'važiuojant ženkliuko nebėra, vieta dar pažymėta',e);
  const ok=await arrive(p,b.si),f=await look(p,b.id);check(ok&&!f.marks.length&&f.buses.join()===String(b.si),'atvažiuoja į pažymėtą vietą, žymos nebelieka',f);
  check(!p.errors.length,'be klaidų',p.errors);await p.done()}

async function redraw(){const p=await open({level:LEVEL}),b=await send(p,4000);await p.waitForTimeout(300);const a=await look(p,b.id);
  await p.evaluate(()=>{V.z=.6;applyV()});const z1=await look(p,b.id);await p.evaluate(()=>{V.z=1.4;V.tx-=40;applyV()});const z2=await look(p,b.id);
  check(Math.abs(z1.badge.w-a.badge.w)<1&&Math.abs(z2.badge.w-a.badge.w)<1,'ženkliuko dydis nepriklauso nuo mastelio',[a.badge.w,z1.badge.w,z2.badge.w]);
  await p.evaluate(()=>defaultView());await p.setViewportSize({width:390,height:780});await p.waitForTimeout(450);const r=await look(p,b.id);
  check(r.car&&r.blink&&r.badges===1&&r.marks.join()===String(b.si),'pasikeitus ekrano dydžiui autobusas tebelaukia',r);
  await p.evaluate(()=>{game.addSlot();buildBays();renderSlots();buildWorld()});await p.waitForTimeout(200);const s=await look(p,b.id);
  check(s.car&&s.badges===1&&s.marks.join()===String(b.si),'atsiradus papildomai vietai žyma lieka',s);
  check(await arrive(p,b.si),'po perpiešimo autobusas vis tiek atvažiuoja',await look(p,b.id));
  check(!p.errors.length,'be klaidų',p.errors);await p.done()}

async function restart(){const p=await open({level:LEVEL}),b=await send(p,2500);await p.waitForTimeout(400);await p.evaluate(()=>newGame(51));await p.waitForTimeout(b.ms+600);const a=await look(p,b.id);
  check(!a.badges&&!a.marks.length&&!a.flies&&a.car&&!a.slots.some(Boolean),'pradėjus lygį iš naujo laukimo nebelieka',a);check(!p.errors.length,'be klaidų',p.errors);await p.done()}

async function many(){const p=await open({level:LEVEL}),ids=[];for(let i=0;i<3;i++){ids.push(await send(p,i?1500:4500));await p.waitForTimeout(150)}
  await p.waitForTimeout(300);const a=await look(p,ids[0].id);check(a.badges===3&&a.marks.length===3,'keli laukiantys – kiekvienas su savo ženkliuku ir vieta',a);
  const ok=await Promise.all(ids.map(b=>arrive(p,b.si)));check(ok.every(Boolean)&&!(await look(p,ids[0].id)).marks.length,'visi atvažiuoja į savo vietas',ok);check(!p.errors.length,'be klaidų',p.errors);await p.done()}

// 54 lygyje 5-as autobusas stovi už 37-o: kol priekinis laukia tramvajaus, kiaurai jo nevažiuoja
async function behind(){const p=await open({level:54});await watchTram(p);
  const r=await (await p.waitForFunction(()=>{const g=game,b=g.buses[37],r=g.ray(b),now=performance.now(),l=g.inCells(g.lights,r.x,r.y);if(l>=0&&g.red(l,now)||[0,300].some(t=>g.movers.some((m,i)=>g.moverAt(i,now+t).some(c=>c[0]===r.x&&c[1]===r.y)))||trip(b,{ex:r.x,ey:r.y},bayCenter(0,b.len).x,-1,q=>flyPath(b,q,0)).d<2500)return false;
    onTap(37,lotEl(37));onTap(5,lotEl(5));return [37,5].map(id=>TW.has(id)?Math.round(TW.get(id).t1-now):0)},null,{polling:100,timeout:20000})).jsonValue();
  check(r[0]>2000&&r[1]>=r[0]+50,'už laukiančio stovintis autobusas pajuda tik po jo',r);
  const ok=await Promise.all([arrive(p,0),arrive(p,1)]);check(ok.every(Boolean)&&!await p.evaluate(()=>TRAM.hit.size),'abu atvažiuoja, nė vienas nepravažiuoja kiaurai',ok);check(!p.errors.length,'be klaidų',p.errors);await p.done()}

// VIP palydos džipas irgi palaukia, tik vietos stotelėje jam nereikia
async function jeep(){const p=await open({level:85}),id=await p.evaluate(()=>{game.occ.fill(-1);const td=tramDelay;tramDelay=(...a)=>Math.max(td(...a),3000);return game.esc[0]});
  for(let i=0;i<9&&await p.evaluate(id=>{onTap(id,lotEl(id));return game.inLot.has(id)},id);i++)await p.waitForTimeout(700);await p.waitForTimeout(400);await p.evaluate(id=>onTap(id,lotEl(id)),id);const a=await look(p,id);
  check(a.badges===1&&a.blink&&!a.marks.length&&/Išvažiuos po \d+ s$/.test(a.toast),'palydos džipas laukia, vietos stotelėje neužima',a);
  const ok=await p.waitForFunction(()=>document.getElementById('esczone').children.length===1&&!TW.size,null,{timeout:15000}).then(()=>true,()=>false);check(ok&&!(await look(p,id)).badges,'palydos džipas atvažiuoja į savo zoną');check(!p.errors.length,'be klaidų',p.errors);await p.done()}

// visas lygis: niekas nevažiuoja kiaurai (daug greičiau nei 2 kartus prasuktas laikas čia netinka – vėluoja laikmačiai)
async function through(L){const p=await open({level:L,speed:2});await watchTram(p);await bot(p,400);await p.waitForFunction(()=>game.status!=='play',null,{timeout:90000}).catch(()=>{});
  const r=await p.evaluate(()=>({status:game.status,all:TRAM.all,hit:TRAM.hit.size}));check(r.status==='win'&&!r.hit,`${L} lygis: nė vienas iš ${r.all} autobusų nepravažiavo kiaurai tramvajų ar laukiantį autobusą`,r);check(!p.errors.length,'be klaidų',p.errors);await p.done()}

await begin();
for(const r of await Promise.allSettled([basic(),redraw(),restart(),many(),behind(),jeep(),through(52)]))if(r.status==='rejected')check(false,'testas nutrūko',String(r.reason).split('\n')[0]);
await finish();exit();
