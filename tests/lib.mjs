// Bendri testų įrankiai: vietinis serveris, telefono dydžio naršyklė, botas ir mažas MQTT brokeris žaidimui dviese.
// Reikia Node 20+ ir Playwright su Chromium.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const ROOT=path.resolve(process.env.GAME||path.join(path.dirname(fileURLToPath(import.meta.url)),'..'));   // GAME=kelias – kita žaidimo kopija palyginimui
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};

let srv,br;
export async function begin(){
  srv=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(new URL(q.url,'http://x').pathname));if(f.endsWith(path.sep))f+='index.html';
    if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(f).pipe(r)});
  await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
  br=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})}
export async function finish(){await br.close();srv.close()}

// žaidimo laikas teka S kartų greičiau (laikmačiai, animacijos ir performance.now kartu), kad lygis neužtruktų minutės
function speedUp(S){const p=performance,pn=p.now.bind(p),t0=pn(),st=setTimeout,si=setInterval,raf=requestAnimationFrame,an=Element.prototype.animate;
  p.now=()=>t0+(pn()-t0)*S;window.setTimeout=(f,t=0,...a)=>st(f,t/S,...a);window.setInterval=(f,t=0,...a)=>si(f,t/S,...a);
  window.requestAnimationFrame=f=>raf(()=>f(p.now()));Element.prototype.animate=function(...a){const r=an.apply(this,a);r.playbackRate=S;return r}}

// atidaro žaidimą su norimu lygiu (testo režimas, užuominos jau matytos) ir uždaro pradžios ekraną; context – papildomi naršyklės nustatymai, init – kodas prieš žaidimą
export async function open({level=1,speed=1,width=412,height=860,scale=1,wire,storage={},context={},init}={}){
  const c=await br.newContext({viewport:{width,height},deviceScaleFactor:scale,isMobile:true,hasTouch:true,serviceWorkers:'block',...context});
  if(wire)await wire(c);
  if(speed!==1)await c.addInitScript(speedUp,speed);
  if(init)await c.addInitScript(init);
  await c.addInitScript(o=>{if(localStorage.getItem('busjam.test2'))return;
    for(const [k,v] of Object.entries(o))localStorage.setItem('busjam.'+k,JSON.stringify(v))},{test2:1,level,unlocked:level,tramTip:1,mudTip:1,panHint:1,...storage});
  const p=await c.newPage();p.errors=[];p.on('pageerror',e=>p.errors.push(e.message));
  await p.goto(`http://127.0.0.1:${srv.address().port}/`);
  await p.waitForFunction(()=>typeof HOME!=='undefined'&&HOME.on&&game);
  await p.evaluate(()=>{showHints=()=>{};hideHome()});
  p.done=()=>c.close();return p}

// bakstelėjimas pirštu į autobusą
export async function tap(p,id){const [x,y]=await p.evaluate(id=>{const r=document.querySelector(`#world .bus[data-id="${id}"] .bimg`).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},id);await p.touchscreen.tap(x,y)}

// botas: leidžia autobusus lygio sprendimo tvarka, kai tik kelias laisvas ir stotelėje yra vietos; delay – pauzė tarp paspaudimų (ms)
export const bot=(p,delay=400)=>p.evaluate(delay=>{let last=0;
  const free=id=>{const g=game,b=g.buses[id],now=performance.now();if(b.lock>0&&!b.frz||b.esc>0||b.heat>0||stormCovers(id))return false;if(b.frz)return true;
    const r=g.ray(b),at=l=>l.some(c=>c[0]===r.x&&c[1]===r.y);if(r.blocked||g.inCells(g.robs,r.x,r.y)>=0||g.movers.some((m,i)=>at(g.moverAt(i,now))))return false;
    const a=g.inCells(g.animals,r.x,r.y),l=g.inCells(g.lights,r.x,r.y);if(a>=0&&g.red(a,now,g.animals)||l>=0&&g.red(l,now))return false;
    if(g.S)g.use(COOP.host?0:1);return b.kind==='esc'||g.slots.some((s,i)=>!s&&g.accepts(i,b))};
  setInterval(()=>{const now=performance.now();if(game.status!=='play'||VS.lock||PZ.on||now-last<delay)return;
    const id=game.sol.find(i=>game.inLot.has(i)&&!(COOP.on&&coopForeign(i,COOP.host?0:1))),el=document.querySelector(`#world .bus[data-id="${id}"]`);if(!el||!free(id))return;   // iš laikinos vietos grįžtančio dar nėra aikštelėje
    last=now;onTap(id,el)},50)},delay);

// skaičiuoja į stotelę važiuojančius autobusus (TRAM.all) ir tuos, kurie ekrane užvažiavo ant tramvajaus ar ant laukiančio autobuso (TRAM.hit).
// Dviese – tik savo: draugo stotelės keliai būna už ekrano, todėl jo autobusai čiuožia aikštelės kraštu
export const watchTram=p=>p.evaluate(()=>{const go=animatePath,T=window.TRAM={all:0,hit:new Set()},mine=f=>!COOP.on||game.S[COOP.host?0:1].slots.some(s=>s&&COOP.flies[s.busId]===f);
  animatePath=(f,pts,v,...a)=>{if(v===620&&mine(f))f._to=++T.all;return go(f,pts,v,...a)};
  setInterval(()=>{const z=cell*V.z,m=z*.12,on=(x,y)=>r=>x>r.left+m&&x<r.right-m&&y>r.top+m&&y<r.bottom-m,cars=[...document.querySelectorAll('#world .mov')].filter(e=>game.movers[+e.dataset.m].kind==='tram'&&+getComputedStyle(e).opacity>.5).map(e=>e.getBoundingClientRect()),stay=[...document.querySelectorAll('#world .bus.tw .bimg')].map(e=>e.getBoundingClientRect());
    if(cars.length||stay.length)document.querySelectorAll('#fx .fly').forEach(f=>{const d=f._b3;if(!f._to||!d)return;const r=f.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,a=d.a*Math.PI/180,L=(d.len/2-.15)*z;   // penki taškai išilgai autobuso
      if([-1,-.5,0,.5,1].some(k=>cars.some(on(x+Math.sin(a)*L*k,y-Math.cos(a)*L*k)))||stay.some(on(x,y)))T.hit.add(f._to)})},30)});

// mažas MQTT brokeris pačiame teste – vietoj viešų serverių
export function broker(){const all=new Set();
  const serve=ws=>{const me={ws,subs:new Set()};let buf=Buffer.alloc(0);all.add(me);ws.onClose(()=>all.delete(me));
    ws.onMessage(m=>{buf=Buffer.concat([buf,Buffer.from(m)]);
      for(;;){let i=1,len=0,mul=1,d;do{if(i>=buf.length)return;d=buf[i++];len+=(d&127)*mul;mul*=128}while(d&128);if(buf.length<i+len)return;
        const pkt=Buffer.from(buf.subarray(0,i+len)),body=pkt.subarray(i),type=pkt[0]>>4,str=o=>body.subarray(o+2,o+2+body.readUInt16BE(o)).toString();buf=buf.subarray(i+len);
        if(type===1)ws.send(Buffer.from([0x20,2,0,0]));
        else if(type===8){me.subs.add(str(2));ws.send(Buffer.from([0x90,3,body[0],body[1],0]))}
        else if(type===3)for(const o of all){if(o.subs.has(str(0)))o.ws.send(pkt)}
        else if(type===12)ws.send(Buffer.from([0xd0,0]))}})};
  return c=>c.routeWebSocket(/\/mqtt$/,serve)}

let bad=0;
export function check(ok,name,info=''){if(!ok)bad++;console.log(`${ok?'✓':'✗'} ${name}${ok||info===''?'':' – '+(typeof info==='string'?info:JSON.stringify(info))}`);return ok}
export const exit=()=>{console.log(bad?`\n✗ Nepavyko: ${bad}`:'\n✓ Viskas gerai');process.exitCode=bad?1:0};
