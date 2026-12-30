// Keeps progress the same on every device through one secret gist in the learner's own GitHub account.
// Each device writes only its own encrypted file there and reads the others, so two devices can never overwrite each other.
{
const {ACT,render,toast,sheet}=App,$=s=>document.querySelector(s);
const API='https://api.github.com/gists',ABOUT='Cap France progress (encrypted)',MAKE='https://github.com/settings/personal-access-tokens/new?name=Cap+France+sync&description=Keeps+Cap+France+progress+the+same+on+my+devices&expires_in=none&gists=write';
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{Store.onerror('This browser is not saving your progress.')}};
const rid=()=>[...crypto.getRandomValues(new Uint8Array(8))].map(b=>b.toString(16).padStart(2,'0')).join('');
// token, gist: the connection. mine: answers counted on this device only. pm: when each setting last changed. dirty: something here is not uploaded yet
let S=read('capfr.sync',null)||{dev:rid(),mine:{days:{},topics:{}},pm:{},dirty:0};
const keep=()=>write('capfr.sync',S);
const say=(state,msg='')=>{Sync.state=state;Sync.msg=msg;const e=document.getElementById('syncstat');if(e)e.textContent=line()};

/* ---- noticing changes ---- */
const COUNT=['days','topics'],num=v=>Number.isFinite(v)?v:0;
let soon;
// pasted progress may already be counted by another device, so it is settled the way a new connection is
Store.pasted=()=>{if(S.token)sync(true).catch(()=>{})};
Store.touch=(k,id,old,v)=>{
  if(k==='cards')v.m=Date.now();
  else if(Store.pasting&&COUNT.includes(k));
  else if(k==='profile'){for(const x in v)if(v[x]!==old[x])S.pm[x]=Date.now()}
  else if(COUNT.includes(k)){const o=S.mine[k][id]??={};for(const x in v){const d=num(v[x])-num(old[x]);if(d>0)o[x]=num(o[x])+d}}
  S.dirty++;keep();if(S.token){clearTimeout(soon);soon=setTimeout(sync,8000)}};

/* ---- encryption: only someone holding the code can read the files ---- */
const pipe=async(b,s)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer());
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)},un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
let keyFor,theKey;
const key=async t=>{if(keyFor!==t){theKey=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',new TextEncoder().encode('cap-france:'+t)),'AES-GCM',false,['encrypt','decrypt']);keyFor=t}return theKey};
const seal=async(o,t)=>{const iv=crypto.getRandomValues(new Uint8Array(12)),z=await pipe(JSON.stringify(o),new CompressionStream('gzip')),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(t),z));const u=new Uint8Array(12+c.length);u.set(iv);u.set(c,12);return b64(u)};
const open=async(s,t)=>{const u=un64(s.trim());return JSON.parse(new TextDecoder().decode(await pipe(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12)},await key(t),u.subarray(12)),new DecompressionStream('gzip'))))};

/* ---- GitHub ---- */
class Trouble extends Error{constructor(code,m){super(m);this.code=code}}
async function hub(path,t,method='GET',body,last){let r;const b=body&&JSON.stringify(body);
  try{r=await fetch(API+path,{method,cache:'no-cache',headers:{Authorization:'Bearer '+t,Accept:'application/vnd.github+json'},...(b?{body:b}:{}),keepalive:!!(last&&b.length<6e4)})}catch{throw new Trouble('offline','GitHub can\'t be reached.')}
  if(r.ok)return r.json();
  if(r.status===401)throw new Trouble('bad','GitHub doesn\'t accept this code any more. Create a new one and paste it on each device.');
  if(r.status===404&&path)throw new Trouble('gone','');
  if(r.status===403||r.status===404){if(r.headers.get('x-ratelimit-remaining')==='0'||r.headers.get('retry-after'))throw new Trouble('later','GitHub asked for a pause.');throw new Trouble('bad','This code may not save gists. Create it again with the button above, without changing its settings.')}
  throw new Trouble('later','GitHub had a problem ('+r.status+').')}
async function find(t){for(let p=1;p<6;p++){const l=await hub('?per_page=100&page='+p,t);const g=l.find(g=>g.description===ABOUT&&!g.public);if(g)return g.id;if(l.length<100)return ''}return ''}
const name=()=>'device-'+S.dev+'.txt';
const mineNow=()=>({v:1,cards:P.cards,profile:P.profile,pm:S.pm,days:S.mine.days,topics:S.mine.topics,units:App.units});

/* ---- merging: the same result whatever the order ---- */
const order=c=>[num(c.m),num(c.r),String(c.d),JSON.stringify(c)],newer=(a,b)=>{const x=order(a),y=order(b);for(let i=0;i<4;i++)if(x[i]!==y[i])return x[i]>y[i];return false};
function merge(all,link){let changed=false;const own=all[S.dev],others=Object.keys(all).filter(d=>d!==S.dev).map(d=>all[d]);
  for(const f of Object.values(all))for(const id in f.cards||{})if(!P.cards[id]||newer(f.cards[id],P.cards[id])){P.cards[id]=f.cards[id];changed=true}
  if(link)for(const k in P.profile)S.pm[k]??=others.length?0:1;
  for(const f of Object.values(all))for(const k in f.pm||{})if(num(f.pm[k])>num(S.pm[k])&&k in f.profile){P.profile[k]=f.profile[k];S.pm[k]=f.pm[k];changed=true}
  for(const k of COUNT){const mine=S.mine[k],sum={};
    for(const id in own?.[k]||{}){const o=mine[id]??={};for(const x in own[k][id])o[x]=Math.max(num(o[x]),num(own[k][id][x]))}
    for(const f of others)for(const id in f[k]||{}){const o=sum[id]??={};for(const x in f[k][id])o[x]=num(o[x])+num(f[k][id][x])}
    // answers from before syncing count as this device's, unless another device already brought them
    if(link)for(const id in P[k])for(const x in P[k][id])if(typeof P[k][id][x]==='number'){const o=mine[id]??={};o[x]=Math.max(num(o[x]),P[k][id][x]-num(sum[id]?.[x]))}
    for(const id of new Set([...Object.keys(sum),...Object.keys(mine)])){const o=P[k][id]??={};for(const x of new Set([...Object.keys(sum[id]||{}),...Object.keys(mine[id]||{})])){const n=num(sum[id]?.[x])+num(mine[id]?.[x]);if(n>num(o[x])){o[x]=n;changed=true}}}}
  const have=new Set(App.units.map(u=>u.id)),more=[];for(const f of others)for(const u of f.units||[])if(!have.has(u.id)){have.add(u.id);more.push(u)}
  if(more.length){const was=App.units.map(u=>u.id).join(),l=[...App.units,...more].sort((a,b)=>a.id<b.id?1:-1).slice(0,12);if(l.map(u=>u.id).join()!==was){App.units=l;changed=true}}
  if(changed)write('capfr',P);keep();return changed}

/* ---- one round: read the other devices, then upload what is new here ---- */
let busy=null,again=false,seen='';
async function round(link){const t=S.token;let g;
  if(!S.gist){S.gist=await find(t);link=true}
  if(S.gist)try{g=await hub('/'+S.gist,t)}catch(e){if(e.code!=='gone')throw e;S.gist='';link=true}
  if(g&&(link||g.updated_at!==seen)){const all={};
    for(const f of Object.values(g.files||{})){const d=/^device-(\w+)\.txt$/.exec(f.filename)?.[1];if(!d||f.truncated)continue;try{all[d]=await open(f.content,t)}catch{}}
    if(S.token!==t)return;if(merge(all,link))Store.onchange()}
  else if(!g)merge({},true);
  if(!g||link||S.dirty){const n=S.dirty,files={[name()]:{content:await seal(mineNow(),t)}};
    const r=S.gist?await hub('/'+S.gist,t,'PATCH',{files}):await hub('',t,'POST',{description:ABOUT,public:false,files});
    if(S.token!==t)return;S.gist=r.id;S.dirty-=n;keep()}
  // another device may have written between the read and the upload, so only a read marks a version as seen
  if(g)seen=g.updated_at;S.at=Date.now();keep()}
function sync(link){if(!S.token||Store.mode!=='local')return Promise.resolve();if(busy){again=true;return busy}clearTimeout(soon);
  busy=(async()=>{say('busy');try{await round(link===true);say('ok')}catch(e){say(e.code==='offline'||e.code==='later'?'wait':'bad',e.code?e.message:'Syncing hit a problem.');if(Sync.state==='bad')Store.onchange();if(!e.code)console.error(e);if(link===true)throw e}
    finally{busy=null;if(again){again=false;clearTimeout(soon);soon=setTimeout(sync,1000)}}})();return busy}
async function lastCall(){if(!S.token||!S.gist||!S.dirty||busy)return;const n=S.dirty,t=S.token;try{await hub('/'+S.gist,t,'PATCH',{files:{[name()]:{content:await seal(mineNow(),t)}}},true);S.dirty-=n;keep()}catch{}}
document.addEventListener('visibilitychange',()=>document.hidden?lastCall():sync());
addEventListener('online',()=>sync());setInterval(()=>{if(!document.hidden)sync()},60000);
// a second tab of the app in this browser
addEventListener('storage',e=>{if(e.key==='capfr.sync'){S=read('capfr.sync',S)}else if(e.key==='capfr'){const s=read('capfr',null);if(s&&Store.mode==='local'){P.profile={...P.profile,...s.profile};for(const k of KINDS)P[k]=s[k]||{};Store.onchange()}}});

/* ---- connecting ---- */
const pack=o=>b64(new TextEncoder().encode(JSON.stringify(o))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),unpack=s=>{try{const o=JSON.parse(new TextDecoder().decode(un64(s.replace(/-/g,'+').replace(/_/g,'/'))));return typeof o?.t==='string'?o:null}catch{return null}};
const link=()=>location.origin+location.pathname+'#link='+pack({t:S.token,g:S.gist,...(window.Gem?.key?{k:Gem.key}:{})});
const parse=v=>{const m=/#link=([\w-]+)/.exec(v);return m?unpack(m[1]):/^(github_pat_|ghp_)\w{20,}$/.test(v)?{t:v}:null};
async function join(o){const old={token:S.token,gist:S.gist};if(busy)await busy;S.token=o.t;S.gist=/^\w+$/.test(o.g||'')?o.g:'';seen='';
  try{await sync(true)}catch(e){Object.assign(S,old);keep();throw e}
  if(o.k&&window.Gem&&!Gem.key)try{await Gem.connect(o.k);await openVoiceAndAI();AI.sample=await claude.use('sample')}catch{toast('Syncing is on. Gemini could not be connected, so add your key under Speak.')}}
function qr(text){const q=qrcode(0,'L');q.addData(text);q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x+4} ${y+4}h1v1h-1z`;return `<svg class="qr" viewBox="0 0 ${n+8} ${n+8}" role="img" aria-label="Code to scan with your phone"><path d="M0 0h${n+8}v${n+8}H0z" fill="#fff"/><path d="${d}" fill="#000"/></svg>`}
const line=()=>{const m=S.at?Math.round((Date.now()-S.at)/60000):0,w=!S.at?'':m<1?'just now':m<60?m+' min ago':new Date(S.at).toLocaleString('en-GB',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
  return Sync.state==='bad'?Sync.msg:Sync.state==='wait'?Sync.msg+' Your progress is safe here and will sync later.':Sync.state==='busy'&&!S.at?'Syncing…':w?`Last synced ${w}.`:'Syncing…'};
const form=()=>`<label for="synccode">Code from GitHub, or a link from your other device</label><input id="synccode" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_…"><div class="row"><button class="go" data-act="syncon">Turn on syncing</button></div>`;
window.Sync={state:'',msg:'',now:()=>sync(),get on(){return !!S.token},
  box:()=>`<h2 id="sync">Sync your devices</h2>`+(S.token?`<div class="tip"><p id="syncstat" role="status">${esc(line())}</p>${Sync.state==='bad'?`<p><a href="${MAKE}" target="_blank" rel="noopener">Create a new code on GitHub</a></p>${form()}`:''}<div class="row"><button data-act="syncshow">Connect another device</button><button data-act="syncoff">Stop syncing here</button></div></div>`
    :`<div class="tip"><p>Keep the same progress on your laptop and phone. It is stored, encrypted, in your own GitHub account.</p><ol><li><a href="${MAKE}" target="_blank" rel="noopener">Open GitHub</a>. Everything is filled in: press <b>Generate token</b> and copy the code.</li><li>Paste it here.</li></ol>${form()}<p class="soft small">Already syncing on another device? Press <b>Connect another device</b> there instead.</p></div>`)};
const loadQr=()=>window.qrcode?Promise.resolve():new Promise((y,n)=>{const s=document.createElement('script');s.src='qr.js';s.onload=y;s.onerror=n;document.head.append(s)});
const show=h=>{document.getElementById('sheetbody').innerHTML=h;if(!sheet.open)sheet.showModal()};
let asked=null;
Object.assign(ACT,{
  syncon:async b=>{const o=parse($('#synccode').value.trim());if(!o)return toast('That isn\'t a GitHub code. It starts with github_pat_.');b.disabled=true;b.textContent='Connecting…';
    try{await join(o);toast('Syncing is on.');render()}catch(e){b.disabled=false;b.textContent='Turn on syncing';toast(e.code==='bad'?'GitHub didn\'t accept this code. Copy the whole code, or create it again.':e.message)}},
  syncoff:async()=>{await lastCall();clearTimeout(soon);S.token='';S.gist='';S.at=0;keep();Sync.state='';render();toast('Syncing is off here. Your progress stays in this browser.')},
  syncshow:async()=>{try{await loadQr()}catch{return toast('The code could not be loaded. Check your connection.')}
    show(`<h2>Connect another device</h2><p>Point your phone's camera at this code and open the link.</p>${qr(link())}<p class="small">It works like a password: it opens your progress${window.Gem?.key?' and carries your Gemini key':''}. Don't share it or post a picture of it.</p><p class="small">On another computer, or in an app you added to an iPhone's home screen, copy the link and paste it under Progress.</p><div class="row"><button data-act="synccopy">Copy the link</button><button data-act="close">Close</button></div>`)},
  synccopy:async()=>{try{await navigator.clipboard.writeText(link());toast('Copied.')}catch{toast('This browser did not allow copying.')}},
  syncjoin:async b=>{b.disabled=true;b.textContent='Connecting…';try{await join(asked);asked=null;sheet.close();render();toast('Connected. Your progress is here.')}catch(e){b.disabled=false;b.textContent='Try again';toast(e.code==='bad'?'This link no longer works. Make a new one on your other device.':e.message)}}});
// the link holds a secret, so it leaves the address bar at once and nothing happens without a tap
function arrive(){const m=/^#link=([\w-]+)$/.exec(location.hash);if(!m)return;history.replaceState(null,'',location.pathname+'#'+App.view);asked=unpack(m[1]);if(!asked)return toast('This link is incomplete. Copy it again.');
  sheet.addEventListener('close',()=>render(),{once:true});
  show(`<h2>Connect this device?</h2><p>Your progress here and on your other device will be put together and kept the same from now on${asked.k&&!Gem.key?', and Gemini will be connected with the same key':''}.</p><p class="small">Only continue if you made this link yourself.</p><div class="row"><button class="go" data-act="syncjoin">Connect</button><button data-act="close">Not now</button></div>`)}
addEventListener('hashchange',arrive);arrive();sync();
}
