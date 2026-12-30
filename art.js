// The picture on the home screen: the arch and lighthouse of a chalk cape, and a boat that gets closer as more French is learned.
{
const I=n=>`<svg class="i" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${window.ICONS[n]||window.ICONS.free}</svg>`;
const sky=()=>{const h=new Date().getHours();return h>=5&&h<11?'dawn':h>=11&&h<18?'day':'dusk'};
const wave=(y,a,w,o)=>{let d=`M-1500 ${y}`;for(let x=-1500;x<1340;x+=w)d+=`q${w/4} ${-a} ${w/2} 0t${w/2} 0`;return `<path d="${d}V440H-1500Z" class="${o}"/>`};
const house=(x,y,w,h,r)=>`<path d="M${x} ${y}h${w}v${-h}h${-w}z" class="wall"/><path d="M${x+w*.62} ${y}h${w*.38}v${-h}h${-w*.38}z" class="wall2"/><path d="M${x-4} ${y-h}h${w+8}l${-w*.28} ${-r}h${-w*.44}z" class="roof"/><path d="M${x+w*.2} ${y-h*.68}h${w*.18}v${h*.3}h${-w*.18}z" class="pane"/>`;
// p: 0 far out at sea, 1 in harbour
function scene(p,cls=''){const q=Math.max(0,Math.min(1,p)),x=500+q*110,y=300+q*46,s=.62+q*.5;
  return `<svg class="art ${sky()} ${cls}" viewBox="58 0 1200 420" aria-hidden="true"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="s1"/><stop offset=".72" class="s2"/></linearGradient><linearGradient id="se" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="e1"/><stop offset="1" class="e2"/></linearGradient></defs>
  <path d="M-1500 0h2840v440H-1500z" fill="url(#sk)"/><g class="stars"><circle cx="420" cy="150" r="2"/><circle cx="505" cy="60" r="1.6"/><circle cx="700" cy="40" r="2"/><circle cx="250" cy="90" r="2"/><circle cx="960" cy="70" r="2"/><circle cx="610" cy="120" r="1.5"/><circle cx="1090" cy="140" r="1.6"/><circle cx="110" cy="50" r="1.6"/></g>
  <circle cx="520" cy="216" r="46" class="sun"/><circle cx="538" cy="206" r="40" class="moon"/>
  <g class="cloud"><path d="M350 126c0-16 24-20 32-8 6-20 40-20 44 2 16-6 30 4 30 16H340c0-6 4-10 10-10z"/><path d="M905 112c0-13 19-17 26-6 5-16 32-16 36 2 13-5 24 3 24 13H897c0-5 3-9 8-9z"/></g>
  <path d="M-1500 268H-60c70-34 150-40 230-22 60 12 130 10 200 22H-1500z" class="far"/>
  <path d="M-1500 266h2840v180H-1500z" fill="url(#se)"/><g class="glint"><path d="M486 276h68v4h-68zM500 288h52v4h-52zM478 301h62v4h-62zM508 315h40v4h-40z"/></g>
  <path fill-rule="evenodd" d="M1260 130c-60-12-120-20-190-18-70 0-130 8-190 22-44 8-74 12-104 22-22 8-40 10-56 26-14 12-16 30-14 52l-6 58 24 4 10-46c2-22 12-38 30-38s26 16 28 38l4 60h464z" class="chalk"/>
  <path d="M792 312l-6-66c-2-26-14-44-34-44 22-10 42 2 50 26l12 84zM1260 236c-90-14-200-6-290 6l-60 10 20 60h330zM706 296l6-58c-2-22 0-40 14-52-6 20-6 36-6 52l-4 58z" class="chalk2"/>
  <path d="M812 178c60-14 120-18 180-16M806 204c50-10 100-14 160-12M826 262c50-10 90-12 140-14M1010 196c70-4 140 0 230 8M1000 284c80-10 160-10 250-4" class="strata"/>
  <path d="M1260 126c-60-14-120-20-190-18-70 0-130 8-190 22-44 8-74 12-104 22-22 8-44 12-58 28 34-10 70-12 112-20 60-12 110-22 180-24 90-4 170 2 250 14z" class="grass"/>
  ${house(948,120,42,24,18)}${house(996,117,34,32,16)}${house(1036,116,48,22,18)}<path d="M1092 116V72h20v44z" class="wall"/><path d="M1104 116V72h8v44z" class="wall2"/><path d="M1089 73l13-34 13 34z" class="roof"/>
  <g><path d="M832 140l5-76h26l5 76z" class="lh"/><path d="M835.500 88l1.600-24h25.800l1.600 24zM833 124l1.200-18h31.600l1.200 18z" class="red"/><path d="M855 64h8l5 76h-11z" class="shade"/><path d="M838 46h24v18h-24z" class="lamp"/><path d="M834 47c4-12 28-12 32 0z" class="red"/><path d="M832 62h36v5h-36z" class="ink"/><path d="M838 54L560 20v62z" class="beam"/></g>
  ${wave(330,5,120,'w1')}
  <g transform="translate(${x} ${y}) scale(${s})"><g class="boat"><path d="M-46 0h96c-6 18-16 26-30 26h-44c-12 0-20-10-22-26z" class="hull"/><path d="M4 0h46c-6 18-16 26-30 26H0z" class="shade"/><path d="M-46 0h96l-2 6h-92z" class="wall"/><path d="M-1-112h4V0h-4z" class="ink"/><path d="M6-108c34 26 44 62 42 98H6z" class="sail"/><path d="M28-86c16 22 22 48 20 76H30c4-26 4-52-2-76z" class="shade"/><path d="M-4-96c-10 34-24 62-42 86h42z" class="red"/><path d="M3-112l22 6-22 7z" class="flag"/></g><path d="M-62 28q14-7 28 0t28 0 28 0 28 0 28 0" class="foam"/></g>
  ${wave(372,6,160,'w2')}</svg>`}
window.Art={I,scene,sky};
}
