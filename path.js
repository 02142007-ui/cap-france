// The course as a path: levels, then chapters, then steps. Progress is worked out from what was done, so steps can be moved freely.
// Each row: id | title | what it is for | u: vocabulary lessons | t: grammar | s: situations | r: texts | w: writing | g: guide (extra, not a step)
window.PATH=Object.entries({A1:`
hello | First words | Greet people, say who you are, order something. | u: | t: articles present negation | s: meet cafe | r: | w: | g:
streets | Out and about | Buy food, ask the price, find your way. | u: | t: questions numbers partitive places | s: bakery market directions | r: | w: | g: g-move
mylife | You and yours | Describe people, things and plans. | u: | t: adjectives possessives nextfuture | s: family | r: | w: | g:
`,A2:`
place | Find your place | Look for a room, visit it, live in it. | u: mots logement menage | t: passecompose spoken | s: flat housingcall | r: annonce matin | w: w-room | g: g-home
table | At the table | Shop, cook, eat out, be a good guest. | u: repas politesse gastronomie | t: objects imperative | s: restaurant dinner | r: marche repasfac | w: w-invite | g: g-people
around | Get around | Trains, towns and a missed connection. | u: trajets ville geographie climat | t: imparfait time | s: train phone | r: train | w: | g: g-move
money | Money and errands | Bank, phone plan, parcels and shops. | u: banque mobile achats | t: yen verbprep | s: bank admin post | r: | w: | g: g-bank
body | Health and safety | Explain what hurts and get help. | u: medecin sante sport securite | t: reflexive | s: pharmacy gp emergency | r: medecinmail | w: w-absent | g: g-health
friends | Friends and free time | Make plans, react, tell people apart. | u: reactions sorties emotions caractere cinema culture | t: compare tonic | s: party coffee haircut neighbour | r: bise | w: | g: g-people
workshop | Campus and workshop | Classes, tools and fixing things. | u: etudes atelier maintenance | t: indefinite | s: | r: velo | w: w-first | g: g-uni
`,B1:`
papers | Paperwork and your rights | Survive the desk, the lease and the lost wallet. | u: demarches bail institutions justice | t: conditional si | s: prefecture lostcard internet | r: dossier | w: w-complain | g: g-visa
campus | University life | Exams, emails, group projects. | u: partiels mails numerique | t: linking doublepronouns | s: campus group officehours teamwork | r: sommeil | w: | g: g-uni
society | Say what you think | Give an opinion on what France talks about. | u: opinion societe economie medias | t: subjunctive emphasis | s: opinion | r: greve laicitetexte | w: w-forum w-city | g:
making | Materials and making | From the drawing to the part. | u: materiaux conception fabrication transmission | t: passive relative | s: presentation | r: pont | w: | g:
machines | Machines and energy | Explain how things work. | u: energie electricite forces hydraulique robots vehicules | t: gerund | s: | r: frigo | w: | g:
stories | Tell a good story | Slang, expressions and the past in detail. | u: familier expressions livres histoire | t: pluperfect reported | s: story roommates traditions | r: voisins entretienradio | w: w-choice w-culture | g:
projects | Numbers and projects | Measure, compare, report, plan. | u: maths rapport projet sciences espace | t: causes | s: delfb1 | r: albi | w: | g: g-albi
intern | Get the internship | Apply, interview, survive the first day. | u: candidature bureau | t: | s: jobinterview admission firstday | r: stage | w: w-intern | g: g-work
`,B2:`
argue | Argue well | Build a case, concede a point, win the debate. | u: debattre images ecole | t: concession nuance | s: debateai | r: iaecole | w: w-ai w-success | g:
deep | Engineering in depth | Heat, fatigue, quality and simulation. | u: thermique fatigue simulation qualite | t: relative2 nominal | s: techinterview | r: fatiguemetal | w: | g: g-albi
planet | The planet and us | Weigh up big choices. | u: biodiversite ecoconception | t: hypothesis futureperfect | s: news | r: nucleaire campagne | w: w-cars w-plane | g:
office | Hold your own at work | Negotiate, disagree, claim what is yours. | u: travail reclamation | t: pastconditional register | s: negotiate conflict aerofair | r: reunionb2 | w: w-telework w-refund | g: g-work
exam | The wide world and the DELF | Finish strong. | u: psychologie ethique europe | t: subjunctive2 agreement | s: delfb2 | r: migration | w: | g: g-delf
`}).flatMap(([level,t])=>t.trim().split('\n').map(row=>{const [id,title,gist,...f]=row.split('|').map(s=>s.trim()),L={};for(const x of f){const [k,v]=x.split(':');L[k]=v.trim().split(/\s+/).filter(Boolean)}
  // mix the kinds: a lesson, a rule, a lesson, something to say, something to read, something to write
  const steps=[],q={u:[...L.u],t:[...L.t],s:[...L.s],r:[...L.r],w:[...L.w]};while(Object.values(q).some(a=>a.length))for(const k of 'utusrw')if(q[k].length)steps.push([k,q[k].shift()]);
  return{id,level,title,gist,steps,guide:L.g[0]||''}}));
