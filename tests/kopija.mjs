// Progreso kopija: kodas, siuntimas, atkūrimas kitame telefone ir lygio viduryje, grąžinimas, klaidos, „atgal“ gestas, maži ekranai.
//   node tests/kopija.mjs
import {begin,finish,open,bot,check,exit} from './lib.mjs';
await begin();
const OWN=['run','test2','devid','room','kopija','pries'];   // šio telefono įrašai – ne kopijos dalis
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// tikroviškas progresas: įveikta N lygių; pasiekimai jau gauti, kad žaidimas įsijungęs jų nepridėtų testo metu
const ACH='first lv10 lv50 lv100 s4 s4x20 st100 nb10 combo combo25 kombo10 kombo25 fast boss1 boss10 world daily1 daily30 streak7 vs1 vs10 coop1 coop10 help gold1 gold10'.split(' ');
function progress(N,seed=1){const r=rng(seed),stars={},chests={},got={};for(let i=1;i<=N;i++){stars[i]=1+Math.floor(r()*4);if(i%10===0)chests[i]=1}
  if(N)for(const id of ACH)got[id]=1.79e12+Math.floor(r()*4e9);
  return {unlocked:N+1,level:N+1,stars,chests,coins:Math.floor(r()*900),freeB:3,seenHints:{basic:1,tram:1,ice:1,'lt:sprint':1},daily:{d:20818,st:3,streak:2,best:4},ach:{c:{nobump:N,combo:9,kombo:7,boost:3,daily:5,streak:4},got},paint:N>9?'stripe':'none',sfx:1,mus:0,panHint:1,tramTip:1,mudTip:1,frzTip:1}}
const put=(p,o)=>p.evaluate(o=>{for(const k in o)localStorage.setItem('busjam.'+k,JSON.stringify(o[k]))},o);
const SNAP=()=>{window.snap=()=>Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('busjam.')).sort().map(k=>[k.slice(7),localStorage.getItem(k)]));window.loaded=snap()};   // loaded – kas buvo įrašyta dar prieš pasileidžiant žaidimui
const dump=p=>p.evaluate(()=>snap()),loaded=p=>p.evaluate(()=>loaded);
const only=o=>JSON.stringify(Object.entries(o).filter(([k])=>!OWN.includes(k)).sort(([a],[b])=>a<b?-1:1));
const same=(a,b)=>only(a)===only(b),diff=(a,b)=>[...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>!OWN.includes(k)&&a[k]!==b[k]).map(k=>[k,a[k],b[k]]);
const ready=p=>p.waitForFunction(()=>typeof HOME!=='undefined'&&HOME.on&&game);
async function phone({data={},clip=true,share=false,...o}={}){const p=await open({storage:{test2:0,...data},context:{permissions:clip?['clipboard-read','clipboard-write']:[],timezoneId:'Europe/Vilnius'},init:`(${SNAP})();${share?'navigator.share=async d=>{if(window.__abort){const e=Error("x");e.name="AbortError";throw e}window.__sh=d}':''}`,...o});p.setDefaultTimeout(8000);await p.evaluate(()=>showHome());return p}
const press=async(p,q)=>{await p.waitForSelector(q+':not([disabled])');await p.waitForFunction(()=>!document.getElementById('card').getAnimations().length);await p.tap(q)};
const text=(p,q)=>p.textContent(q),says=async(p,re,q='#km')=>{for(let i=0;i<60;i++){if(re.test(await text(p,q)||''))return true;await p.waitForTimeout(50)}return false},errs=(p,w)=>check(!p.errors.length,w+': be klaidų',p.errors);
const restore=async p=>{await Promise.all([p.waitForNavigation(),press(p,'#ky')]);await ready(p);return loaded(p)};

/* ---------- kodas ---------- */
async function code(){const p=await phone();
  for(const N of [0,12,120,1000]){await put(p,progress(N,N));const r=await p.evaluate(async()=>{const d=kpData(),c=await kpPack(d),o=await kpUnpack(c);return {ok:JSON.stringify(o.d)===JSON.stringify(d)&&/^#autobusai1#[A-Za-z0-9+/]+#$/.test(c),n:c.length,keys:Object.keys(d).length}});check(r.ok&&r.keys===16,`${N} lygių progresas telpa į ${r.n} ženklų kodą`,r)}
  await put(p,progress(120));
  const T=await p.evaluate(async()=>{const R={},d=kpData(),want=JSON.stringify(d),c=await kpPack(d),h='#autobusai1#'.length,t=async x=>{try{const o=await kpUnpack(x);return JSON.stringify(o.d)===want?'ok':'kitas'}catch(e){return e.message+(e.who?':'+e.who:'')}};
    const wrap=(s,n,nl)=>s.replace(new RegExp(`.{${n}}`,'g'),'$&'+nl);
    R.vien=await t(c);R.laiškas=await t('Labas!\n🚌 Autobusų spūstis\n2026-12-31 · ⭐ 5\n\n'+c+'\n\n--\nIšsiųsta iš mano telefono');R.eil76=await t(wrap(c,76,'\r\n'));R.eil64=await t('tekstas\n'+wrap(c,64,'\n'));R.citata=await t('> '+wrap(c,70,'\n> '));
    R.nbsp=await t(wrap(c,40,'\u00a0'));R.nulinis=await t(wrap(c,33,'\u200b'));R.minkštas=await t(wrap(c,50,'\u00ad'));R.bePabaigos=await t(c.slice(0,-1));R.bePabaigosSuParašu=await t(c.slice(0,-1)+'\n\nIšsiųsta iš telefono');
    R.kitasPaskuiMano=await t('🛒 #prekes1#AAAAbbbb#\n\n🚌 '+c+'\n🫙 #buteliukai1#zzzz#');
    const old=await kpPack({...d,coins:1});await new Promise(r=>setTimeout(r,5));const mid=await kpPack(d);R.naujausia1=await t(old+'\n'+mid);R.naujausia2=await t(mid+'\n\n'+old);R.vienaBloga=await t(old.slice(0,99)+'#\n'+mid);
    R._kitas=await t('#prekes1#AAAA#');R._kitasIrBlogas=await t('#prekes1#AAAA#\n'+c.slice(0,80)+'#');R._naujesnis=await t(c.replace('#autobusai1#','#autobusai2#'));R._nėra=await t('labas');R._tuščias=await t('');R._tikPradžia=await t('#autobusai1##');R._bePradžios=await t(c.slice(h));
    // sugadinti kodai: pakeistas, ištrintas, įterptas ženklas, sukeisti du ženklai, nukirpta
    const A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',r=rng(7),L=c.length-1-h;R.praleista=0;
    for(let i=0;i<600;i++){const k=h+Math.floor(r()*L),m=i%4;let x;if(m===0){let z;do z=A[Math.floor(r()*64)];while(z===c[k]);x=c.slice(0,k)+z+c.slice(k+1)}else if(m===1)x=c.slice(0,k)+c.slice(k+1);else if(m===2)x=c.slice(0,k)+A[Math.floor(r()*64)]+c.slice(k);else{const q=Math.min(k,c.length-3);if(c[q]===c[q+1])continue;x=c.slice(0,q)+c[q+1]+c[q]+c.slice(q+2)}
      if(/ok|kitas/.test(await t(x)))R.praleista++}
    for(let k=h;k<c.length-1;k+=7)if(/ok|kitas/.test(await t(c.slice(0,k)+'#')))R.praleista++;
    // sutvarkytas kodas, bet netinkamas turinys
    const P=async x=>t(await kpPack(x));R._html=await P({...d,seenHints:{'<img src=x onerror=alert(1)>':1}});R._html2=await P({...d,paint:'"><script>'});R._monetosTekstu=await P({...d,coins:'5'});R._monetosMinus=await P({...d,coins:-5});R._beMonetų=await P({unlocked:3,stars:{}});R._9žvaigždės=await P({...d,stars:{1:9}});R._lygis0=await P({...d,unlocked:0});R._masyvas=await P([]);R._null=await P(null);R._tekstas=await P('labas');
    // sena naršyklė be suspaudimo
    const CS=window.CompressionStream,DS=window.DecompressionStream;window.CompressionStream=undefined;const raw=await kpPack(d);R.nespaustas=await t(raw);window.DecompressionStream=undefined;R.nespaustasSenoje=await t(raw);R._spaustasSenoje=await t(c);window.CompressionStream=CS;window.DecompressionStream=DS;return R});
  const want={_kitas:'other:prekes',_kitasIrBlogas:'bad',_naujesnis:'new',_nėra:'none',_tuščias:'none',_tikPradžia:'bad',_bePradžios:'none',_spaustasSenoje:'old'},{praleista,...rest}=T,bad=Object.entries(rest).filter(([k,v])=>v!==(k[0]==='_'?want[k]||'bad':'ok'));
  check(!bad.length,`kodas randamas bet kokiame tekste, netinkamas atmetamas (${Object.keys(rest).length} atvejai)`,bad);check(praleista===0,'sugadintas ar nukirptas kodas niekada nepriimamas',praleista);errs(p,'kodas');await p.done()}

/* ---------- kopija ir kitas telefonas ---------- */
let msg,src;
async function copy(){const p=await phone({data:progress(146),level:147,share:true});
  await p.waitForTimeout(4200);src=await dump(p);   // palaukiam žaidimo pradžios patikrų (pasiekimai, skrynios)
  await press(p,'#hst');await press(p,'#kop');await p.waitForSelector('#ks:not([disabled])');const none=/dar nedarei/;let ok=none.test(await text(p,'#km'));
  await p.evaluate(()=>window.__abort=1);await press(p,'#ks');await p.waitForTimeout(100);ok=ok&&none.test(await text(p,'#km'));check(ok,'atšauktas siuntimas kopija nelaikomas',await text(p,'#km'));
  await p.evaluate(()=>window.__abort=0);await press(p,'#ks');await p.waitForFunction(()=>window.__sh);msg=(await p.evaluate(()=>window.__sh)).text;
  check(/^🚌 Autobusų spūstis – progreso kopija\n\d{4}-\d\d-\d\d \d\d:\d\d · 🌲 Miškas, 47 lygis · ⭐ \d+ · 🪙 \d+\nAtkurti: .+\n#autobusai1#.+#$/.test(msg)&&await says(p,/perduota/),'siunčiama žinutė',msg);
  await press(p,'#kc');check(await says(p,/Nukopijuota/)&&await p.evaluate(()=>navigator.clipboard.readText())===msg,'iškarpinėje tas pats');
  await press(p,'#kb');await press(p,'#kop');await p.waitForSelector('#kc:not([disabled])');check(/^Paskutinė kopija: .+ · 🌲 47$/.test(await text(p,'#km')),'rodoma paskutinė kopija',await text(p,'#km'));
  const now=await dump(p);check(same(now,src),'darant kopiją progresas nesikeičia',diff(now,src));errs(p,'kopija');await p.done()}
async function other(){const p=await phone();await press(p,'#hst');await press(p,'#kop');await p.waitForSelector('#kc:not([disabled])');const fresh=await dump(p);check(!await p.$('#ks')&&!await p.$('#ku'),'nėra mygtukų, kurie čia neveiktų');
  await p.evaluate(t=>navigator.clipboard.writeText(t),msg);await press(p,'#ka');await press(p,'#kp');await p.waitForSelector('#ky');const tab=(await p.$$eval('.ktab span',e=>e.map(x=>x.textContent))).join('|');check(tab.includes('🏁 Lygis|🏙️ 1|🌲 47'),'palyginimas prieš atkuriant',tab);
  await press(p,'#kb');await p.waitForSelector('#ka');{const now=await dump(p);check(same(now,fresh),'atsisakius niekas nesikeičia',diff(now,fresh))}
  await press(p,'#ka');await press(p,'#kp');const now=await restore(p);check(same(now,src)&&!now.pries&&JSON.parse(now.kopija).lv===147,'naujame telefone atkurta viskas',diff(now,src));
  await p.waitForSelector('#toast.show');check(/Progresas atkurtas.*Miškas, 47 lygis/.test(await text(p,'#toast'))&&/Miškas · 47 lygis/.test(await text(p,'#home')),'žaidimas praneša ir rodo atkurtą lygį',[await text(p,'#toast'),await text(p,'.hchips')]);
  await p.reload();await ready(p);await p.waitForTimeout(700);check(!await p.$('#toast.show'),'pranešama tik kartą');errs(p,'atkūrimas');await p.done()}

/* ---------- atkūrimas lygio viduryje, grąžinimas, klaidos rašant ---------- */
async function midLevel(){const p=await phone({data:progress(20,9),level:21});await p.evaluate(()=>hideHome());await bot(p,300);await p.waitForFunction(()=>game.moves>=3,null,{timeout:30000});await p.evaluate(()=>{openPause();saveRun()});
  await press(p,'#ps');await press(p,'#kop');await press(p,'#ka');await p.fill('#kt','Štai:\n'+msg);await p.waitForSelector('#ky');
  const pre=await dump(p);await p.evaluate(()=>{addEventListener('pagehide',()=>{addCoins(5000);achAdd('nobump',1000);store.set('busjam.unlocked',999);saveRun()});setInterval(()=>store.off&&addCoins(777),1)});   // vėluojantys įrašai
  let now=await restore(p);check(JSON.parse(pre.run).L===21&&same(now,src)&&!now.run&&now.pries,'atkurta lygio viduryje: vėluojantys įrašai nieko nesugadina',[diff(now,src),now.run]);
  await p.evaluate(()=>openCopy());await press(p,'#ku');await p.waitForSelector('#ky');check(/progreso mažiau/.test(await text(p,'#km')),'įspėjama, kai progreso mažiau');
  now=await restore(p);check(same(now,pre),'grąžinta, kas buvo',diff(now,pre));
  const fail=[];for(const at of [0,1,2,5,9,16]){await p.evaluate(()=>openRestore());await p.fill('#kt',msg);await p.waitForSelector('#ky');
    const r=await p.evaluate(at=>{const o=Storage.prototype.setItem,b=JSON.stringify(snap());let k=0;Storage.prototype.setItem=function(x,y){if(k++===at){Storage.prototype.setItem=o;throw new DOMException('x','QuotaExceededError')}return o.call(this,x,y)};document.getElementById('ky').click();const hit=Storage.prototype.setItem===o;Storage.prototype.setItem=o;
      const c=COINS;addCoins(1);const saves=JSON.parse(snap().coins)===c+1;addCoins(-1);return {hit,t:document.getElementById('km').textContent,same:JSON.stringify(snap())===b,saves}},at);if(!r.hit||!/nepavyko/.test(r.t)||!r.same||!r.saves)fail.push([at,r])}
  check(!fail.length,'kai telefonas neleidžia įrašyti, progresas lieka toks, koks buvo, ir žaidimas toliau saugo',fail);
  await p.evaluate(()=>openSettings());await press(p,'#rs');await press(p,'#ry');now=await dump(p);check(!now.pries&&!now.kopija,'anuliavus progresą nieko nelieka',Object.keys(now));errs(p,'lygio viduryje');await p.done()}

/* ---------- klaidų tekstai ir „atgal“ gestas ---------- */
async function back(){const p=await phone({data:progress(12),level:13,clip:false}),title=()=>p.evaluate(()=>document.getElementById('overlay').classList.contains('show')?document.querySelector('#card h2').textContent:'-');
  await press(p,'#hst');await press(p,'#kop');await p.waitForSelector('#kc:not([disabled])');await press(p,'#ka');await press(p,'#kp');check(await says(p,/Palaikyk pirštą/),'be leidimo skaityti iškarpinę – užuomina',await text(p,'#km'));
  const wrong=[];for(const [x,re] of [['labas',/Kodo čia nėra/],['#prekes1#AAAA#',/„prekes“/],[msg.slice(0,-60),/nepilnas/],[msg.replace('#autobusai1#','#autobusai3#'),/naujesnės/],['  ',/^$/]]){await p.fill('#kt',x);if(!await says(p,re))wrong.push([x.slice(0,30),await text(p,'#km')])}check(!wrong.length,'klaidų tekstai',wrong);
  await p.fill('#kt',msg);await p.waitForSelector('#ky');const seq=[await title()];for(let i=0;i<3;i++){await p.goBack().catch(()=>{});for(let k=0;k<40&&await title()===seq[i];k++)await p.waitForTimeout(50);seq.push(await title());await p.touchscreen.tap(206,4);await p.waitForTimeout(40)}
  check(seq.join()==='📥 Atkurti šią kopiją?,💾 Progreso kopija,⚙️ Nustatymai,-','„atgal“ gestas uždaro langus po vieną',seq);errs(p,'„atgal“');await p.done()}

/* ---------- ekranai ---------- */
async function screen(width,height){const p=await phone({width,height,data:{...progress(1347),coins:123456,pries:{t:Date.now()-36e5,d:progress(111)},kopija:{t:Date.now()-864e5,lv:131}},level:1348,share:true}),out=[];
  for(const [n,f] of [['nustatymai',()=>openSettings()],['kopija',()=>openCopy()],['atkurti',()=>{openRestore();kpMsg(KP_ERR.bad,'bad')}],['klausimas',()=>kpAsk(store.get('busjam.pries'),true)]]){await p.evaluate(f);await p.waitForTimeout(120);
    const r=await p.evaluate(()=>{const c=document.getElementById('card'),r=c.getBoundingClientRect();return {t:Math.round(r.top),b:Math.round(innerHeight-r.bottom),w:[...c.querySelectorAll('button,p,span,h2')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)}});if(r.t<8||r.b<8||r.w.length)out.push([n,r])}
  check(!out.length,`${width}×${height}: langai telpa`,out);errs(p,`${width}×${height}`);await p.done()}
await Promise.all([code(),copy().then(()=>Promise.all([other(),midLevel(),back()])),(async()=>{for(const s of [[320,568],[360,640],[412,860]])await screen(...s)})()]);
await finish();exit();
