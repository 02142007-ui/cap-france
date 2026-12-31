// Data, scheduling, answer checking, voice and Claude calls. No page markup here.
const TOPICS=window.TOPICS, SCENES=window.SCENES, topic=id=>TOPICS.find(t=>t.id===id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const day=(n=0,from)=>{const d=from?new Date(from+'T12:00'):new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const BUILTIN={};TOPICS.forEach((t,ti)=>t.cards.forEach((c,i)=>{BUILTIN[t.id+'-'+i]={id:t.id+'-'+i,topic:t.id,level:t.level,order:i*100+ti,fr:c[0],en:c[1],es:c[2],note:c[3]}}));
// vocabulary: a word is reviewed in a different sentence each time, c.s counts the sentences already met
const WORDS={};window.UNITS.forEach(u=>u.words.forEach(w=>WORDS[w.id]={...w,topic:'',level:u.level,unit:u.id}));
const LEN={5:{news:3,cap:12,drills:3,fixes:1},10:{news:5,cap:25,drills:4,fixes:2},20:{news:8,cap:50,drills:6,fixes:3}};

/* ---- saved progress: the artifact database when available, else this browser ---- */
const P={profile:{level:'A2',minutes:10,hint:'both',rate:.9,pause:2.5,callwait:1400,callfix:'after',target:'2028-06-30'},cards:{},days:{},topics:{}};
const Store={mode:'loading',base:null,db:null,got:{},chain:{},waiting:[],onchange(){},onerror(){}};
const KINDS=['cards','days','topics'];
Store.ref=(k,id)=>k==='profile'?Store.db.doc(Store.base):Store.db.doc(Store.base).collection(k).doc(id);
// change() edits the latest data, so it runs only once saved data has been read
function change(k,id,fn){
  const go=()=>{const old=k==='profile'?P.profile:P[k][id];const v=fn(structuredClone(old??{}));
    if(k==='profile')P.profile=v;else P[k][id]=v;Store.touch?.(k,id,old||{},v);
    if(Store.mode==='local'){try{localStorage.setItem('capfr',JSON.stringify(P))}catch{Store.onerror('This browser is not saving your progress.')}return}
    const key=k+'/'+id,c=Store.chain[key]??={busy:false};c.next=v;
    if(!c.busy)(async()=>{c.busy=true;while(c.next){const v=c.next;c.next=null;
      try{await Store.ref(k,id).set(v)}catch(e){if(e?.code==='unavailable'){await new Promise(r=>setTimeout(r,1500+Math.random()*1000));try{await Store.ref(k,id).set(c.next||v);c.next=null;continue}catch{}}Store.onerror('Your last answer could not be saved. Check your connection.')}}c.busy=false})()};
  if(Store.mode==='loading'){Store.waiting.push(go)}else go();
}
const ready=mode=>{if(Store.mode!=='loading')return;Store.mode=mode;Store.waiting.splice(0).forEach(f=>f());Store.onchange()};
function local(){try{const s=JSON.parse(localStorage.getItem('capfr')||'null');if(s){Object.assign(P.profile,s.profile);for(const k of KINDS)P[k]=s[k]||{}}}catch{}ready('local')}
async function openStore(){
  if(!window.claude?.use)return local();
  const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);
  const uid=db&&user&&await user.id().catch(()=>null);
  if(!uid)return local();
  Store.db=db;Store.base='data/users/'+uid+'/profile';
  const timer=setTimeout(()=>Store.mode==='loading'&&Store.onerror('Your saved progress is taking a while to load. Reviews start once it arrives.'),10000);
  const seen=(k,s)=>{if(!s.metadata.fromCache)Store.got[k]=1;
    if(Store.mode==='loading'&&['profile',...KINDS].every(k=>Store.got[k])){clearTimeout(timer);Store.onerror('');ready('synced')}else Store.onchange()};
  const fail=()=>{clearTimeout(timer);Store.onerror('Saved progress is unavailable right now. Reopen the page to try again.')};
  const idle=(k,id)=>!Store.chain[k+'/'+id]?.busy;
  Store.ref('profile').onSnapshot(s=>{if(s.exists&&idle('profile','me'))P.profile={...P.profile,...s.data()};seen('profile',s)},fail);
  for(const k of KINDS)Store.db.doc(Store.base).collection(k).onSnapshot(s=>{const n={};s.docs.forEach(d=>n[d.id]=d.data());for(const id in P[k])if(!idle(k,id))n[id]=P[k][id];P[k]=n;seen(k,s)},fail);
}
const setProfile=o=>change('profile','me',p=>({...p,...o}));
const bump=(o)=>change('days',day(),d=>{for(const k in o)d[k]=(d[k]||0)+o[k];return d});
const tally=(t,ok)=>{if(topic(t))change('topics',t,d=>({ok:(d.ok||0)+(ok?1:0),miss:(d.miss||0)+(ok?0:1)}))};

/* ---- backup: carry progress between editions, browsers and devices ---- */
const backup=()=>JSON.stringify({capfrance:1,profile:P.profile,cards:P.cards,days:P.days,topics:P.topics});
function restore(text){let b;try{b=JSON.parse(text)}catch{}if(b?.capfrance!==1)return -1;
  Store.pasting=true;const num=v=>Number.isFinite(+v)?+v:0,isDay=s=>/^\d{4}-\d\d-\d\d$/.test(s),str=v=>String(v??'').slice(0,2000);let n=0;
  for(const [id,c] of Object.entries(b.cards||{})){if(!/^[\w-]{1,60}$/.test(id)||!c||!isDay(c.d)||!(BUILTIN[id]||WORDS[id]||c.own?.fr)||(P.cards[id]?.r||0)>num(c.r))continue;
    const v={d:c.d,i:num(c.i),e:num(c.e)||2.5,r:num(c.r),l:num(c.l),...(c.s?{s:num(c.s)}:{}),...(Array.isArray(c.x)?{x:goodCtx(c.x).slice(-6)}:{}),...(c.own&&!BUILTIN[id]&&!WORDS[id]?{own:{...(Array.isArray(c.own.ctx)?{ctx:goodCtx(c.own.ctx).slice(0,6)}:{}),fr:str(c.own.fr),en:str(c.own.en),es:str(c.own.es),note:str(c.own.note),topic:str(c.own.topic)}}:{})};change('cards',id,()=>v);n++}
  const most=(kind,id,x)=>change(kind,id,o=>{for(const k in x)if(/^\w{1,24}$/.test(k))o[k]=Math.max(num(o[k]),num(x[k]));return o});
  for(const [d,x] of Object.entries(b.days||{}))if(isDay(d))most('days',d,x);for(const [t,x] of Object.entries(b.topics||{}))if(topic(t))most('topics',t,x);
  const p=b.profile||{};setProfile({...(LV.includes(p.level)?{level:p.level}:{}),...(LEN[p.minutes]?{minutes:p.minutes}:{}),...(isDay(p.target)?{target:p.target}:{}),...(['both','en','es'].includes(p.hint)?{hint:p.hint}:{})});Store.pasting=false;Store.pasted?.();return n}

/* ---- cards and scheduling ---- */
const card=id=>{const b=BUILTIN[id]||WORDS[id],s=P.cards[id];return b||(s?.own&&{id,level:'mine',topic:s.own.topic,...s.own})||null};
const LV=['A1','A2','B1','B2'];
const due=()=>Object.keys(P.cards).filter(id=>card(id)&&P.cards[id].d<=day()).sort((a,b)=>P.cards[a].d<P.cards[b].d?-1:1);
const fresh=()=>{const from=LV.indexOf(P.profile.level||'A1');return Object.values(BUILTIN).filter(c=>!P.cards[c.id]&&LV.indexOf(c.level)>=from).sort((a,b)=>LV.indexOf(a.level)-LV.indexOf(b.level)||a.order-b.order)};
function schedule(id,grade){change('cards',id,c=>{const e=c.e||2.5,i=c.i||0;c.r=(c.r||0)+1;
  if(grade==='again'){c.e=Math.max(1.3,e-.2);c.i=1;c.l=(c.l||0)+1}
  else if(grade==='hard'){c.e=Math.max(1.3,e-.1);c.i=i<1?1:Math.max(i+1,Math.round(i*1.3))}
  else{c.e=e;c.i=i<1?1:i<3?3:Math.round(i*e)}
  if(contexts(id).length)c.s=(c.s||0)+1;
  c.d=day(c.i);return c})}
const goodCtx=a=>(Array.isArray(a)?a:[]).filter(x=>x&&typeof x.s==='string'&&x.s.length<300&&/^[^{}]*\{[^{}]+\}[^{}]*$/.test(x.s)).map(x=>({s:x.s,en:String(x.en||'').slice(0,300),es:String(x.es||'').slice(0,300)}));
const contexts=id=>{const w=card(id);return w?.ctx?.length?[...w.ctx,...(P.cards[id]?.x||[])]:[]};
// the next sentence to meet a word in: a new one while there are any, then the ones met longest ago
const nextCtx=id=>{const l=contexts(id),s=P.cards[id]?.s||0;return l[s%l.length]};
const isWord=id=>!!card(id)?.ctx?.length;
const plain=s=>s.replace(/[{}]/g,''), gapOf=s=>/\{([^}]+)\}/.exec(s)[1];
const headword=s=>s.replace(/\s*\(.*?\)/g,'').replace(/^(?:une?|les?|la|des|du|se)\s+|^(?:l|s)['’]/i,'').trim();
// puts braces around the word in a sentence, whatever its ending there; null when it can't be found
function brace(s,fr,form){s=String(s||'').replace(/[{}]/g,'');const all=[...s.matchAll(/[\p{L}]+(?:-[\p{L}]+)*/gu)],h=headword(fr),at=(i,n)=>s.slice(0,i)+'{'+s.slice(i,i+n)+'}'+s.slice(i+n);
  for(const f of [form,h])if(f){const i=(' '+s.toLowerCase()).search(new RegExp('(?<![\\p{L}])'+String(f).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\p{L}])','u'));if(i>0)return at(i-1,String(f).length)}
  const b=bare(h);if(b.includes(' ')||b.length<4)return null;const stem=b.slice(0,Math.max(3,b.length-3)),m=all.find(x=>bare(x[0]).startsWith(stem));return m?at(m.index,m[0].length):null}
// words that have run out of new sentences get three more, written ahead of their next review
async function freshen(ids){if(!AI.sample||freshen.busy)return;const need=(ids||Object.keys(P.cards).filter(id=>P.cards[id].d<=day(2))).filter(id=>P.cards[id]&&isWord(id)&&(P.cards[id].s||0)>=contexts(id).length).slice(0,8);if(!need.length)return;freshen.busy=true;
  try{const r=await AI.json(`${LEARNER()} For each French word below, write 3 new, natural French sentences of 6 to 13 words that use it with the meaning given, in situations unlike the ones already seen. Vary the grammar: tense, singular or plural, question or negative. Put braces around the word exactly as it is used, without its article, for example "Les {vis} sont trop courtes." The rest of the sentence must make the word guessable.\n${need.map((id,i)=>{const w=card(id);return `${i}. ${w.fr} (${w.en}). Seen: ${contexts(id).slice(-4).map(c=>plain(c.s)).join(' ')}`}).join('\n')}\nReturn JSON {"words":[{"n":0,"ctx":[{"s":"","en":"","es":""}]}]}`,{cache:false,fast:true});
    for(const w of r.words||[]){const id=need[w.n],add=goodCtx(w.ctx).slice(0,3);if(!id||!add.length||!P.cards[id])continue;change('cards',id,c=>{c.x=[...(c.x||[]),...add].slice(-6);c.s=(card(id).ctx.length+c.x.length)-add.length;return c})}}catch{}freshen.busy=false}
const addWord=w=>{const ctx=goodCtx(w.ctx);if(!ctx.length)return addOwn(w);const same=[...Object.values(WORDS),...Object.keys(P.cards).map(card)].find(c=>c?.ctx&&bare(headword(c.fr))===bare(headword(w.fr)));if(same&&P.cards[same.id])return false;
  change('cards',same?.id||w.id||'own-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),()=>({i:0,e:2.5,r:0,l:0,s:0,d:day(),...(same?{}:{own:{fr:String(w.fr),en:String(w.en||''),es:String(w.es||''),note:String(w.note||''),topic:'',ctx}})}));return true};
function addOwn(o){const same=[...Object.values(BUILTIN),...Object.keys(P.cards).map(card)].find(c=>c&&norm(c.fr)===norm(o.fr));
  if(same&&P.cards[same.id])return false;const id=same?same.id:'own-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  change('cards',id,()=>({i:0,e:2.5,r:0,l:0,d:day(),...(same?{}:{own:{fr:String(o.fr),en:String(o.en||''),es:String(o.es||''),note:String(o.note||''),topic:topic(o.topic)?o.topic:''}})}));return true}
function weakest(n){const from=LV.indexOf(P.profile.level||'A1');
  return TOPICS.filter(t=>LV.indexOf(t.level)<=from||P.topics[t.id]).map(t=>{const s=P.topics[t.id]||{};return{t,score:((s.ok||0)+1)/((s.ok||0)+(s.miss||0)+2),seen:(s.ok||0)+(s.miss||0)}}).sort((a,b)=>a.score-b.score||a.seen-b.seen||LV.indexOf(b.t.level)-LV.indexOf(a.t.level)).slice(0,n).map(x=>x.t)}
// How a review is done. Words go from filling a gap, to hearing it, to using it in a sentence of your own.
// Sentences are built from tiles at first, then written from memory, with a dictation now and then.
function exercise(id,first){const c=P.cards[id]||{},i=c.i||0,r=c.r||0;
  if(isWord(id)){const x=nextCtx(id);return i>=8&&AI.sample&&r%2?{k:'own'}:{k:i>=3&&r%2===0&&Voice.can()?'heargap':'gap',x}}
  return{k:first?'build':r%3===2&&Voice.can()?'dict':'say'}}
function buildSession(){const L=LEN[P.profile.minutes]||LEN[10],left=Math.max(0,L.news-(P.days[day()]?.fresh||0));
  const q=due().slice(0,L.cap).map(id=>({t:'rev',id,...exercise(id)})),news=fresh().slice(0,left);
  news.forEach((c,i)=>{q.push({t:'new',id:c.id});if(i)q.push({t:'rev',id:news[i-1].id,first:1,k:'build'})});if(news.length)q.push({t:'rev',id:news.at(-1).id,first:1,k:'build'});
  const pool=q.filter(x=>x.t==='rev'&&!isWord(x.id)).map(x=>x.id);if(pool.length&&Voice.can())q.push({t:'dict',id:pool[Math.floor(Math.random()*pool.length)]});
  // grammar is spread between the reviews, not kept for the end
  const ts=weakest(2),dr=[];for(let i=0;i<L.drills&&ts.length;i++){const t=ts[i%ts.length];let k;do k=Math.floor(Math.random()*t.drills.length);while(dr.some(x=>x.topic===t.id&&x.i===k));dr.push({t:'drill',topic:t.id,i:k})}
  // sentences with a mistake to correct, taken in turn up to the learner's level
  const top=LV.indexOf(P.profile.level||'A1'),fx=window.FIXES.map((x,i)=>i).filter(i=>LV.indexOf(window.FIXES[i][3])<=top),from=P.profile.fix||0,nf=Math.min(L.fixes,fx.length);for(let i=0;i<nf;i++)dr.splice(1+i*2,0,{t:'fix',i:fx[(from+i)%fx.length]});if(nf)setProfile({fix:(from+nf)%fx.length});
  const step=Math.max(2,Math.ceil(q.length/(dr.length+1)));dr.forEach((d,i)=>{let at=Math.min(q.length,(i+1)*step+i);while(at<q.length&&q[at-1]?.t==='new')at++;q.splice(at,0,d)});
  return q}
/* A lesson: meet six words in threes, build with them, complete new sentences and work on a dialogue. The order changes from one lesson to the next. */
function buildLesson(u){const W=u.words,shape=Math.max(0,window.UNITS.indexOf(u))%3,can=Voice.can();
  const meet=W.reduce((q,_,i)=>{if(i%3===0){const g=W.slice(i,i+3);g.forEach(w=>q.push({t:'word',w}));g.forEach(w=>q.push({t:'lex',w,k:'build',x:w.ctx[1]||w.ctx[0]}))}return q},[]);
  const gaps=shuffle(W).map((w,i)=>({t:'lex',w,k:i%2&&can?'heargap':'gap',x:w.ctx[2]||w.ctx.at(-1),last:1}));
  if(shape===1)return[...meet,{t:'listen'},...gaps,{t:'fill'}]; // words first, then recognise them in the dialogue
  if(shape===2&&can){const lines=shuffle(u.talk.filter(l=>/^[^{]*\{[^{]*$/.test(l.s)&&l.s.length<70)).slice(0,2).map(l=>({t:'lex',w:lineWord(u,l),k:'dict',x:l})).filter(x=>x.w);
    return[{t:'listen'},...meet.slice(0,6),...gaps.filter(g=>W.indexOf(g.w)<3),...meet.slice(6),...gaps.filter(g=>W.indexOf(g.w)>=3),{t:'match'},...lines,{t:'fill'}]}
  return[{t:'listen'},...meet,{t:'match'},...gaps,{t:'fill'}]}
// the lesson word behind a gap, whatever form it takes there
const wordOf=(u,f)=>u.words.find(w=>w.ctx.some(c=>bare(gapOf(c.s))===bare(f)))||u.words.find(w=>brace(f,w.fr))||u.words.find(w=>bare(f).startsWith(bare(headword(w.fr)).slice(0,3)));
const lineWord=(u,l)=>wordOf(u,gapOf(l.s));
const learnt=u=>u.words.filter(w=>P.cards[w.id]).length;
const chaptersFrom=()=>{const i=LV.indexOf(P.profile.level||'A2');return[...window.PATH.filter(c=>LV.indexOf(c.level)>=i),...window.PATH.filter(c=>LV.indexOf(c.level)<i)]};
const nextUnit=()=>{for(const c of chaptersFrom())for(const [k,id] of c.steps)if(k==='u'){const u=window.UNITS.find(u=>u.id===id);if(learnt(u)<u.words.length)return u}};
const shuffle=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
// words in progress, for the conversation partner to bring back in
const inPlay=()=>{const l=Object.keys(P.cards).filter(isWord).sort((a,b)=>(P.cards[a].i||0)-(P.cards[b].i||0)).slice(0,8).map(id=>card(id).fr);return l.length?`The learner is currently learning these words: ${l.join(', ')}. When one fits the scene naturally, use it or ask something that invites it. Never force them.`:''};

/* ---- answer checking ---- */
const norm=s=>String(s).toLowerCase().replace(/œ/g,'oe').replace(/[’‘'`´-]/g,' ').replace(/[.,!?;:«»"“”…()/]/g,' ').replace(/\s+/g,' ').trim();
const bare=s=>norm(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function check(ans,list){const a=norm(ans);if(!a)return'empty';if(list.some(x=>norm(x)===a))return'right';if(list.some(x=>bare(x)===bare(a)))return'accents';return'wrong'}
function marked(ans,target){ // target words the answer missed, by longest common subsequence
  const A=norm(ans).split(' '),W=target.split(/\s+/),parts=W.flatMap((w,i)=>norm(w).split(' ').filter(Boolean).map(x=>[x,i]));
  const n=A.length,m=parts.length,D=Array.from({length:n+1},()=>Array(m+1).fill(0));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)D[i][j]=A[i]===parts[j][0]?D[i+1][j+1]+1:Math.max(D[i+1][j],D[i][j+1]);
  const bad=new Set(parts.map((_,j)=>j));let i=0,j=0;while(i<n&&j<m){if(A[i]===parts[j][0]){bad.delete(j);i++;j++}else if(D[i+1][j]>=D[i][j+1])i++;else j++}
  const badWords=new Set([...bad].map(j=>parts[j][1]));return W.map((w,k)=>badWords.has(k)?`<span class="no">${esc(w)}</span>`:esc(w)).join(' ')}

/* ---- voice out ---- */
const Voice={tts:null,sys:null,speaking:false,onstate(){}};
// French from France first, then other European French; Canadian only when chosen. Android writes fr_FR.
const region=v=>/^fr(?:[-_]([a-z]{2}))?/i.exec(v.lang)?.[1]?.toUpperCase()||'';
Voice.list=()=>{try{const seen=new Set(),rank=v=>({FR:0,'':1,BE:2,CH:2,LU:2}[region(v)]??3)*10-(/natural|neural|premium|enhanced|siri/i.test(v.name)?3:/google|online/i.test(v.name)?2:0);
  return speechSynthesis.getVoices().filter(v=>/^fr([-_]|$)/i.test(v.lang)).sort((a,b)=>rank(a)-rank(b)).filter(v=>!seen.has(v.voiceURI)&&seen.add(v.voiceURI)).map(v=>Object.assign(v,{region:region(v)}))}catch{return[]}};
// the voice belongs to the device, so this choice is not synced
Voice.pick={get(){try{return localStorage.getItem('capfr.voice')||''}catch{return''}},set(id){try{localStorage.setItem('capfr.voice',id)}catch{}Voice.sys=sysVoice()}};
const sysVoice=()=>{const l=Voice.list();return l.find(v=>v.voiceURI===Voice.pick.get())||l[0]};
try{speechSynthesis.onvoiceschanged=()=>{Voice.sys=sysVoice();if(Store.mode!=="loading")Store.onchange()};Voice.sys=sysVoice()}catch{}
Voice.can=()=>!Voice.off&&!!(Voice.tts||Voice.sys);
Voice.stop=()=>{if(Voice.clip){const a=Voice.clip;Voice.clip=null;a.pause()}try{Voice.tts?.stop()}catch{}try{speechSynthesis.cancel()}catch{}};
// resolves once the words have been heard (or stopped); false when nothing could be said
Voice.say=async(text,slow)=>{const rate=Math.max(.7,(P.profile.rate||.9)*(slow?.78:1));Voice.stop();
  if(Voice.off)return false;
  if(Voice.tts){try{await Voice.tts.speak(text.slice(0,2000),{language:'fr',rate});return true}catch(e){if(e?.code==='stopped')return true;if(e?.code==='not_granted'){Voice.off=true;return false}if(!Voice.sys)return false}}
  if(Voice.sys)return new Promise(done=>{const u=new SpeechSynthesisUtterance(text);const own=Voice.sys.voiceURI&&(Voice.sys.region!=='CA'||Voice.pick.get()===Voice.sys.voiceURI);if(own)u.voice=Voice.sys;u.lang=own?Voice.sys.lang.replace('_','-'):'fr-FR';u.rate=rate;u.onend=u.onerror=()=>done(true);speechSynthesis.speak(u);setTimeout(()=>done(true),3000+text.length*130)});
  return false};

/* a recording of a real speaker, or the French voice when it can't be played */
Voice.play=async(url,text,slow)=>{Voice.stop();if(url){const a=Voice.clip=new Audio(url);a.playbackRate=slow?.7:1;try{await a.play();return true}catch(e){if(Voice.clip!==a)return true}}return Voice.say(text,slow)};

/* ---- voice in: one listening session at a time ----
   Two engines: Claude dictation (every start needs a click) and the browser's speech recognition
   (can reopen by itself, so live talk prefers it; the Claude desktop app does not offer it). */
const SR=/Electron|Claude\//.test(navigator.userAgent)?null:window.SpeechRecognition||window.webkitSpeechRecognition;
const Mic={d:null,SR,on:false,armed:false,text:'',cb:null,r:null};
Mic.can=()=>!!(Mic.d||Mic.SR);
Mic.wire=d=>{Mic.d=d;const live=()=>Mic.on&&Mic.armed;
  d.onPartial(({text})=>{if(live())Mic.cb?.({text:(Mic.text+' '+text).trim()})});
  d.onFinal(({text})=>{if(live()){Mic.text+=text;Mic.cb?.({text:Mic.text.trim()})}});
  d.onState(({state,reason})=>{if(state==='listening')Mic.armed=true;else if(state==='idle'&&live()&&!Mic.r)Mic.end(reason)})};
const DENIED=['not_granted','not-allowed','service-not-allowed','unavailable','language-not-supported'];
Mic.end=(reason,cancelled)=>{if(!Mic.on)return;const cb=Mic.cb,usedSR=!!Mic.r;Mic.on=Mic.armed=false;Mic.cb=Mic.r=null;let err='';
  if(DENIED.includes(reason)){if(usedSR)Mic.SR=null;else Mic.d=null;err=Mic.can()?'That microphone option is off here. Tap again to use the other one.':'Voice input is off here. Type instead, or use the microphone key on your phone\'s keyboard set to French.'}
  else if(['rate_limited','upstream_error','network','audio-capture'].includes(reason))err='The microphone did not work that time. Try again.';
  cb?.({text:cancelled?'':Mic.text.trim(),done:true,err,cancelled:!!cancelled,reason})};
// call from a click; only the browser engine may also be started without one
Mic.start=(cb,preferSR)=>{Voice.stop();Mic.text='';Mic.cb=cb;Mic.on=true;Mic.armed=false;Mic.r=null;
  if(Mic.d&&!(preferSR&&Mic.SR)){Mic.d.start({language:'fr'}).then(()=>{Mic.armed=true},e=>{if(Mic.cb===cb)Mic.end(e?.code)});return}
  const r=Mic.r=new Mic.SR();r.lang='fr-FR';r.interimResults=true;r.continuous=true;let err;
  r.onresult=e=>{if(Mic.r!==r)return;Mic.text=[...e.results].map(x=>x[0].transcript).join(' ').replace(/\s+/g,' ');Mic.cb?.({text:Mic.text.trim()})};r.onerror=e=>err=e.error;r.onend=()=>{if(Mic.r===r)Mic.end(err||'stopped')};
  try{r.start()}catch{Mic.end('upstream_error')}};
Mic.stop=()=>{if(!Mic.on)return;if(Mic.r)Mic.r.stop();else{const cb=Mic.cb,f=()=>{if(Mic.cb===cb)Mic.end('stopped')};Mic.d.stop().then(f,f)}};
// throw away everything heard: nothing reaches the page or Claude
Mic.cancel=()=>{if(!Mic.on)return;const r=Mic.r;Mic.text='';Mic.end('cancelled',true);if(r)try{r.abort()}catch{}else Mic.d?.stop().catch(()=>{})};

/* ---- Claude ---- */
const AI={sample:null,known:false};
const WHO=window.Gem?'Gemini':'Claude';
AI.err=e=>({not_granted:window.Gem?'Connect Gemini first, under Progress.':'Claude is turned off for this page. You can allow it in the page\'s permissions.',bad_key:'Google didn\'t accept your key. Connect a new one under Progress.',rate_limited:'You\'ve reached your '+WHO+' limit for now. Reviews, drills and grammar still work; try this again later.'}[e?.code]||'That didn\'t go through. Try again.');
AI.need=()=>{if(!AI.sample)throw{code:'not_granted'}};
// what can already be read of a JSON answer that is still arriving
function partJSON(t){t=t.slice(Math.max(0,t.search(/[[{]/)));const st=[];let q=false,x=false;for(const c of t){if(q){if(x)x=false;else if(c==='\\')x=true;else if(c==='"')q=false}else if(c==='"')q=true;else if(c==='{'||c==='[')st.push(c==='{'?'}':']');else if(c==='}'||c===']')st.pop()}
  if(x)t=t.slice(0,-1);if(q)t+='"';const end=st.reverse().join('');for(const s of [t,t.replace(/[,:]\s*$/,''),t.replace(/,?\s*"(?:[^"\\]|\\.)*"\s*:?\s*$/,'')])try{return JSON.parse(s+end)}catch{}return null}
// onPart gets the answer so far, again and again, as it arrives
AI.json=async(prompt,{onPart,fast,...opts}={})=>{AI.need();const f=window.Gem?{fast}:{};if(!onPart)return AI.sample.json(prompt,{...opts,...f});
  const onText=({text})=>{const v=partJSON(text);if(v&&typeof v==='object')onPart(v)};if(window.Gem)return AI.sample.json(prompt,{...opts,...f,onText});
  const {text}=await AI.sample(prompt+'\nOutput only the JSON, with no other text.',{...opts,onText});return JSON.parse(text.slice(text.search(/[[{]/),Math.max(text.lastIndexOf('}'),text.lastIndexOf(']'))+1))};
AI.text=async(input,opts)=>{AI.need();return AI.sample(input,opts)};
const hintLang=()=>P.profile.hint==='es'?'Spanish':'English';
const LEARNER=()=>`The learner is at about ${P.profile.level||'A2'} level: understands podcasts and videos well but is a beginner at speaking. They know English and Spanish and are preparing to study in France.`;
const TOPIC_IDS=TOPICS.map(t=>t.id).join(', ');
async function openVoiceAndAI(){if(!window.claude?.use)return;
  claude.use('sample').then(s=>{AI.sample=s;AI.known=true;Store.onchange()});
  claude.use('tts').then(t=>{Voice.tts=t;t?.onState(({state})=>{Voice.speaking=state==='speaking';Voice.onstate()});Store.onchange()});
  claude.use('dictation').then(d=>{if(d)Mic.wire(d);Store.onchange()});}
