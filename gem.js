// Standalone edition only: Gemini does the talking, the text answers and the voice calls, with the learner's own key.
// It stands in for window.claude, so core.js and app.js are the same files in both editions.
window.Gem=(()=>{
const HOST='generativelanguage.googleapis.com',store={get:k=>{try{return localStorage.getItem('caplive.'+k)}catch{return null}},set:(k,v)=>{try{v===null?localStorage.removeItem('caplive.'+k):localStorage.setItem('caplive.'+k,v)}catch{}}};
const G={key:store.get('key')||'',live:[],text:[],fast:[],at:{},think:{}};
G.api=(path,body)=>fetch(`https://${HOST}/v1beta/${path}`,{method:body?'POST':'GET',headers:{'x-goog-api-key':G.key,...(body?{'content-type':'application/json'}:{})},body:body&&JSON.stringify(body)});
const badKey=t=>/API key not valid|API_KEY_INVALID|leaked/i.test(t);
/* Models change often, so ask Google which ones this key has. The per-minute "duplex" model is never chosen: it is much dearer. */
const remember=()=>store.set('models',JSON.stringify({t:Date.now(),live:G.live,ids:G.ids}));
const order=()=>{const ver=n=>parseFloat(n.split('-')[1])||0,by=(a,b)=>ver(b)-ver(a),full=G.ids.filter(n=>/flash$/.test(n)).sort(by),lite=G.ids.filter(n=>/lite$/.test(n)).sort(by);
  G.text=[...full,...lite];G.fast=[...lite,...full]};
try{const m=JSON.parse(store.get('models'));if(G.key&&m&&Date.now()-m.t<864e5){G.live=m.live;G.ids=m.ids;order()}}catch{}
let finding=null;
G.find=()=>G.live.length||G.text.length?Promise.resolve():finding??=list().finally(()=>finding=null);
const list=async()=>{let all=[],page='';do{const r=await G.api('models?pageSize=1000'+(page&&'&pageToken='+encodeURIComponent(page))),j=await r.json();
    if(!r.ok)throw{code:badKey(JSON.stringify(j))?'bad_key':r.status===429?'rate_limited':'failed',message:j.error?.message};all.push(...(j.models||[]));page=j.nextPageToken||''}while(page);
  const ids=how=>all.filter(m=>(m.supportedGenerationMethods||[]).includes(how)).map(m=>m.name.replace('models/',''));
  const rank=n=>n==='gemini-live-1'?0:n==='gemini-3.8-live'?1:/preview|exp/.test(n)?3:2;
  G.live=ids('bidiGenerateContent').filter(n=>/live|native-audio/.test(n)&&!/duplex|translat|transcri|thinking|music/.test(n)).sort((a,b)=>rank(a)-rank(b)||(a<b?1:-1));
  G.ids=ids('generateContent').filter(n=>/^gemini-[\d.]+-flash(-lite)?$/.test(n));order();remember()};
G.connect=async k=>{const old=G.key;G.key=k;G.live=[];G.text=[];G.at={};G.think={};try{await G.find();store.set('key',k)}catch(e){G.key=old;throw e}};
G.forget=()=>{G.key='';G.live=[];G.text=[];store.set('key',null);store.set('models',null)};
/* text: same shape as Claude's sample() */
/* opts.fast: dictionary-style answers use the light, quick models first. Thinking is kept as low as each model allows. */
const LEVELS=['MINIMAL','LOW',null];
async function ask(input,opts={},json){await G.find();const tier=opts.fast?'fast':'text',L=G[tier];if(!L.length)throw{code:'failed'};G.at[tier]??=0;
  const contents=(typeof input==='string'?[{role:'user',content:input}]:input).map(m=>({role:m.role==='assistant'?'model':'user',parts:[{text:m.content}]}));
  for(let n=0,moved=0;n<L.length+6;n++){const model=L[G.at[tier]%L.length],lv=LEVELS[G.think[model]||0];
    const r=await G.api(`models/${model}:streamGenerateContent?alt=sse`,{contents,generationConfig:{...(json?{responseMimeType:'application/json'}:{}),...(lv?{thinkingConfig:{thinkingLevel:lv}}:{})}});
    if(!r.ok){const t=await r.text();if(badKey(t))throw{code:'bad_key'};if(r.status===400&&lv&&/think/i.test(t)){G.think[model]=(G.think[model]||0)+1;continue}
      if(r.status===404)store.set('models',null);
      if([404,429,500,503].includes(r.status)&&moved<L.length-1){moved++;G.at[tier]++;continue}throw{code:r.status===429?'rate_limited':'failed',message:t.slice(0,300)}}
    const rd=r.body.pipeThrough(new TextDecoderStream()).getReader();let buf='',text='';
    const line=l=>{if(!l.startsWith('data:'))return;const d=(JSON.parse(l.slice(5)).candidates?.[0]?.content?.parts||[]).filter(p=>p.text&&!p.thought).map(p=>p.text).join('');if(d){text+=d;opts.onText?.({text,delta:d})}};
    for(;;){const{done,value}=await rd.read();buf+=done?'\n':value;const ls=buf.split(/\r?\n/);buf=ls.pop();ls.forEach(line);if(done)break}
    if(!text.trim())throw{code:'failed'};return{text}}
  throw{code:'failed'}}
const sample=(i,o)=>ask(i,o);sample.json=async(i,o)=>{const t=(await ask(i,o,true)).text;return JSON.parse(t.slice(t.search(/[[{]/),Math.max(t.lastIndexOf('}'),t.lastIndexOf(']'))+1))};
if(G.key)G.find().catch(()=>{});
window.claude={use:async n=>n==='sample'&&G.key?sample:null};

/* voice call. on = {state(name), level(0..1), text(turns), end(message)} */
const WORKLET=`registerProcessor('cap',class extends AudioWorkletProcessor{constructor(){super();this.b=[];this.n=0}process(i){const x=i[0][0];if(x){this.b.push(x.slice());this.n+=x.length;if(this.n>=2048){const o=new Float32Array(this.n);let k=0;for(const a of this.b){o.set(a,k);k+=a.length}this.b=[];this.n=0;this.port.postMessage(o,[o.buffer])}}return true}})`;
const b64=buf=>{const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
function pcm16(f,rate){const k=rate/16000,n=Math.floor(f.length/k),o=new DataView(new ArrayBuffer(n*2));for(let i=0;i<n;i++){const a=Math.floor(i*k),b=Math.max(a+1,Math.floor((i+1)*k));let s=0;for(let j=a;j<b;j++)s+=f[j]||0;s=Math.max(-1,Math.min(1,s/(b-a)));o.setInt16(i*2,s*32767,true)}return o.buffer}
const phone=/Android|iPhone|iPad/i.test(navigator.userAgent);G.phone=phone;
G.loud=()=>phone&&store.get('sound')!=='call';G.setLoud=v=>store.set('sound',v);
G.Call=class{
  constructor(brief,first,wait,on){Object.assign(this,{brief,first,wait,on,turns:[],muted:false,srcs:new Set(),next:0,mi:0,tries:0,handle:null,ready:false,over:false,deaf:0,skip:false,gen:false,t0:Date.now()})}
  async start(){const me=this;me.on.state('connecting');
    me.loud=G.loud();
    // Echo cancelling makes a phone switch to its quiet call mode. Without it the sound stays at media volume, and the microphone waits while the partner speaks.
    try{me.ctx=new AudioContext();me.ctx.resume();me.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:!me.loud,noiseSuppression:true,autoGainControl:true}});if(me.over)return me.free();
      await me.ctx.audioWorklet.addModule(location.protocol==='file:'?'data:text/javascript,'+encodeURIComponent(WORKLET):'worklet.js');
      navigator.wakeLock?.request('screen').then(l=>me.over?l.release():me.lock=l).catch(()=>{});
      if(me.over)return;const src=me.ctx.createMediaStreamSource(me.stream),w=new AudioWorkletNode(me.ctx,'cap',{numberOfOutputs:0});src.connect(w);
      w.port.onmessage=({data})=>{if(me.over)return;if(me.loud&&(me.srcs.size||performance.now()<me.deaf))data=new Float32Array(data.length);if(!me.muted&&!me.srcs.size){let p=0;for(const x of data)p+=x*x;me.on.level(Math.min(1,Math.sqrt(p/data.length)*7))}
        if(me.ready&&!me.muted&&me.ws.readyState===1)me.send({audio:{data:b64(pcm16(data,me.ctx.sampleRate)),mimeType:'audio/pcm;rate=16000'}})};
      await G.find();if(!G.live.length)throw Error('Google offers this key no live voice model.');if(!me.over)me.open()}
    catch(e){me.stop(e.name==='NotAllowedError'?'The microphone is blocked. Allow it from the icon beside the address bar, then try again.':e.name==='NotFoundError'?'No microphone was found.':e.code==='bad_key'?'Google didn\'t accept your key. Connect a new one under Progress.':e.message||'The call could not start.')}}
  send(x){this.ws.send(JSON.stringify({realtimeInput:x}))}
  open(){const me=this;me.ready=false;const ws=me.ws=new WebSocket(`${window.__ws||'wss://'+HOST}/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${encodeURIComponent(G.key)}`),mine=()=>!me.over&&me.ws===ws;
    ws.onopen=()=>ws.send(JSON.stringify({setup:{model:'models/'+G.live[me.mi],generationConfig:{responseModalities:['AUDIO']},systemInstruction:{parts:[{text:me.brief}]},inputAudioTranscription:me.plain?{}:{languageCodes:['fr-FR']},outputAudioTranscription:{},realtimeInputConfig:{automaticActivityDetection:{silenceDurationMs:me.wait}},contextWindowCompression:{slidingWindow:{}},sessionResumption:me.handle?{handle:me.handle}:{}}}));
    let q=Promise.resolve();ws.onmessage=e=>{q=q.then(async()=>{const m=JSON.parse(typeof e.data==='string'?e.data:await e.data.text());if(mine())me.take(m)}).catch(()=>{})};
    ws.onclose=e=>q.then(()=>{if(!mine())return;const was=me.ready;me.ready=false;
      if(!was&&!me.handle&&!/API key|leaked|quota|exhausted/i.test(e.reason)){if(!me.plain){me.plain=true;return me.open()}if(me.mi<G.live.length-1){me.mi++;me.plain=false;return me.open()}}
      if(me.handle&&me.tries<3){me.tries++;me.on.state('connecting');return setTimeout(()=>!me.over&&me.open(),600*me.tries)}
      me.stop(/quota|exhausted|rate/i.test(e.reason)?'You\'ve reached Google\'s limit for calls for now. You can carry on by typing.':/API key|leaked/i.test(e.reason)?'Google didn\'t accept your key. Connect a new one under Progress.':'The call ended. '+(e.reason||''))})}
  take(m){const me=this;
    if(m.setupComplete){const back=me.handle&&me.turns.length;me.ready=true;me.rest();if(!back)me.send({text:me.first})}
    if(m.sessionResumptionUpdate?.resumable&&m.sessionResumptionUpdate.newHandle){me.handle=m.sessionResumptionUpdate.newHandle;me.tries=0}
    if(m.goAway&&me.handle){const old=me.ws;me.open();old.close()}
    const s=m.serverContent;if(!s)return;if(s.interrupted){me.skip=false;me.hush()}if(s.modelTurn)me.gen=true;if(s.generationComplete||s.turnComplete||s.interrupted)me.gen=false;if(s.turnComplete)me.skip=false;
    if(s.inputTranscription?.text)me.add('me',s.inputTranscription.text);
    for(const p of s.modelTurn?.parts||[])if(p.inlineData?.data&&!me.skip)me.play(p.inlineData);
    if(s.outputTranscription?.text)me.add('them',s.outputTranscription.text);if(s.turnComplete)me.fresh=true}
  add(who,text){let t=this.turns.at(-1);if(!t||t.who!==who||(who==='them'&&this.fresh))this.turns.push(t={who,text:''});if(who==='them')this.fresh=false;t.text+=text;this.on.text(this.turns)}
  play({data,mimeType}){const me=this,r=+(/rate=(\d+)/.exec(mimeType||'')?.[1]||24000),b=Uint8Array.from(atob(data),x=>x.charCodeAt(0)),v=new DataView(b.buffer),n=b.length>>1;if(!n)return;const buf=me.ctx.createBuffer(1,n,r),ch=buf.getChannelData(0);let p=0;for(let i=0;i<n;i++){ch[i]=v.getInt16(i*2,true)/32768;p+=ch[i]**2}
    const s=me.ctx.createBufferSource();s.buffer=buf;s.connect(me.ctx.destination);me.next=Math.max(me.next,me.ctx.currentTime+.05);s.start(me.next);me.next+=buf.duration;me.srcs.add(s);me.on.state('speaking');me.on.level(Math.min(1,Math.sqrt(p/n)*5));s.onended=()=>{me.srcs.delete(s);if(!me.srcs.size)me.deaf=performance.now()+300+1000*(me.ctx.outputLatency||0);if(!me.srcs.size&&!me.over)me.rest()}}
  // a tap on the circle: stop listening to this answer, the learner takes over
  cut(){if(!this.srcs.size)return;this.skip=!!this.gen;this.deaf=0;this.hush()}
  hush(){for(const s of this.srcs){s.onended=null;try{s.stop()}catch{}}this.srcs.clear();this.next=0;if(!this.over)this.rest()}
  rest(){if(this.ready)this.on.state(this.muted?'muted':'listening')}
  mute(){this.muted=!this.muted;this.stream?.getTracks().forEach(t=>t.enabled=!this.muted);if(this.muted&&this.ready)this.send({audioStreamEnd:true});if(!this.srcs.size)this.rest();return this.muted}
  free(){this.lock?.release().catch(()=>{});this.stream?.getTracks().forEach(t=>t.stop());this.ctx?.close().catch(()=>{})}
  stop(msg=''){if(this.over)return;this.over=true;this.hush();const ws=this.ws;this.ws=null;ws?.close();this.free();this.on.end(msg,this.turns.map(t=>({who:t.who,text:t.text.trim()})).filter(t=>t.text))}
};
return G})();
