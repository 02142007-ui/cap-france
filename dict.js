// French definitions from the French Wiktionary (CC BY-SA), read straight from the browser. Where the page
// may not reach it, Dict.find gives null and the assistant's own short definition is shown instead.
window.Dict=(()=>{
const KINDS=/^(Nom|Verbe|Adjectif|Adverbe|Préposition|Pronom|Conjonction|Interjection|Article|Déterminant|Locution|Particule|Onomatopée|Numéral|Forme|Symbole)/i;
const D={mem:new Map(),down:false};
const clean=s=>s.replace(/\[\d+\]/g,'').replace(/\s+/g,' ').replace(/\s+([.,)])/g,'$1').trim();
// what to try, in order: as typed, lower case, without its article or se
D.titles=q=>{const w=q.trim().replace(/[’]/g,"'").replace(/[.!?;,:]+$/,''),low=w.toLowerCase(),b=low.replace(/^(le|la|les|un|une|des|du|se)\s+|^(l|d|s|j|t|m|n|c|qu)'(?=\p{L})/u,'');return [...new Set([low,b,w])].filter(Boolean)};
D.parse=(html,word)=>{const doc=new DOMParser().parseFromString(html,'text/html'),mark=doc.getElementById('fr')||doc.getElementById('Français');if(!mark)return null;
  const h2=mark.closest('h2')||mark,all=[...doc.querySelectorAll('h2,h3,h4,ol,p,.API')],out={word,ipa:'',audio:D.sound(doc,h2,word),parts:[]};let part=null;
  for(let i=all.indexOf(h2)+1;i<all.length;i++){const e=all[i];if(e.tagName==='H2')break;
    if(/^H[34]$/.test(e.tagName)){const t=clean(e.textContent).replace(/\s*\d+$/,'');part=KINDS.test(t)?{kind:t,gender:'',defs:[]}:null;if(part)out.parts.push(part);continue}
    if(!part)continue;if(e.matches('.API')){out.ipa||=clean(e.textContent);continue}
    if(e.tagName==='P'){if(!part.gender)part.gender=/\b(masculin et féminin[^,.]*|masculin|féminin)\b/i.exec(e.textContent)?.[1]?.toLowerCase()||'';continue}
    if(part.defs.length||e.parentElement.closest('li'))continue;
    for(const li of e.children){if(li.tagName!=='LI')continue;const c=li.cloneNode(true);c.querySelectorAll('ul,ol,dl,table,style,script,.reference,.example,sup.reference').forEach(x=>x.remove());const text=clean(c.textContent);if(text){part.defs.push(text);
      if(/^(forme de|forme d)/i.test(part.kind)&&!out.lemma){const a=[...c.querySelectorAll('a')].at(-1);if(a)out.lemma=clean(a.textContent)}}}}
  out.parts=out.parts.filter(p=>p.defs.length);return out.parts.length?out:null};
// the best human recording on the page: this exact word first, then a speaker from France; mp3 plays everywhere
D.sound=(doc,h2,word)=>{const end=[...doc.querySelectorAll('h2')].find(h=>h!==h2&&h2.compareDocumentPosition(h)&4),low=word.toLowerCase();let best=null,top=-1;
  for(const e of doc.querySelectorAll('.audio-pronunciation')){if(!(h2.compareDocumentPosition(e)&4)||end&&end.compareDocumentPosition(e)&4)continue;
    const src=[...e.querySelectorAll('source')].find(s=>/mpeg/.test(s.type||s.getAttribute('type')))?.getAttribute('src');if(!src)continue;let u;try{u=new URL(src,'https://fr.wiktionary.org')}catch{continue}if(u.host!=='upload.wikimedia.org')continue;
    const said=clean(e.querySelector('.audio-word')?.textContent||'').toLowerCase(),where=clean(e.querySelector('.audio-region')?.textContent||''),n=(said===low?4:0)+(/^France/.test(where)?2:0)+(/^France( \(Paris\))?$/.test(where)?1:0);
    if(n>top){top=n;best={url:'https://upload.wikimedia.org'+u.pathname,where}}}
  return best};
async function page(title){if(D.mem.has(title))return D.mem.get(title);
  const r=await fetch('https://fr.wiktionary.org/w/api.php?action=parse&format=json&formatversion=2&origin=*&redirects=1&prop=text&disableeditsection=1&disabletoc=1&page='+encodeURIComponent(title),{signal:AbortSignal.timeout(6000)});
  const j=await r.json();D.ok=true;const v=j.parse?D.parse(j.parse.text,j.parse.title):null;D.mem.set(title,v);return v}
// {word, ipa, audio, parts:[{kind,gender,defs}], base?: the same for the dictionary form of an inflected word}
D.find=async q=>{D.failed=false;if(D.down)return null;try{for(const t of D.titles(q)){const v=await page(t);if(!v)continue;const only=v.parts.every(p=>/^forme d/i.test(p.kind));
      if(v.lemma&&v.lemma!==v.word){const b=await page(v.lemma).catch(()=>null);if(b)return only?{...b,via:{word:v.word,audio:v.audio,text:v.parts[0].defs[0]}}:{...v,base:b}}return v}}
  catch(e){D.failed=true;if(e instanceof TypeError&&!D.ok)D.down=true}return null};
D.link=w=>'https://fr.wiktionary.org/wiki/'+encodeURIComponent(w.replace(/ /g,'_'));
return D})();
