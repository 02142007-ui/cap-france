// Vocabulary lessons. A word's id is saved with the learner's progress: never rename or reuse one; adding is fine.
// Unit header:  # id | level | title | what it is about
// Word:         = id | French | English | Spanish | note
//   then three sentences, "French {word as used}. | English.": the first presents the word, the second is built, the third is completed.
// Dialogue:     ? question to listen for | answer     then  A: French {word} | English
// Role play:    @ role | goal | opening line
{
const parse=(kind,src)=>{const units=[];let u,w;for(const raw of src.trim().split('\n')){const l=raw.trim();if(!l)continue;const p=l.slice(1).split('|').map(s=>s.trim());
  if(l[0]==='#')units.push(u={kind,id:p[0],level:p[1],title:p[2],gist:p[3],words:[],talk:[]});
  else if(l[0]==='=')u.words.push(w={id:'w-'+p[0],fr:p[1],en:p[2],es:p[3],note:p[4]||'',ctx:[]});
  else if(l[0]==='?')u.ask=p;else if(l[0]==='@')u.act=p;
  else if(/^[AB]:/.test(l)){const [s,en]=l.slice(2).split('|').map(s=>s.trim());u.talk.push({who:l[0],s,en})}
  else{const [s,en]=l.split('|').map(s=>s.trim());w.ctx.push({s,en})}}return units};
const M=window.MORE,vie=parse('vie',M.vie);
const meca=parse('meca',String.raw`
# atelier | A2 | In the workshop | Parts, screws and the tools that hold them together
= piece | une pièce | a part | una pieza | Also a room or a coin: the context decides.
La {pièce} est fixée sur le bâti de la machine. | The part is fixed to the machine frame.
Il manque une {pièce} dans la boîte. | There is a part missing from the box.
Nous devons remplacer cette {pièce} avant demain. | We have to replace this part before tomorrow.
= vis | une vis | a screw | un tornillo | The final s is pronounced: "viss".
Cette {vis} est trop longue pour le support. | This screw is too long for the bracket.
Tu peux me passer une {vis} ? | Can you pass me a screw?
Serre bien la {vis}, sinon le support va bouger. | Tighten the screw well, or the bracket will move.
= ecrou | un écrou | a nut | una tuerca | The nut goes on the bolt: un écrou, un boulon.
L'{écrou} bloque la roue sur son axe. | The nut holds the wheel on its axle.
Il faut un {écrou} plus petit. | We need a smaller nut.
J'ai perdu l'{écrou} qui va avec ce boulon. | I lost the nut that goes with this bolt.
= boulon | un boulon | a bolt | un perno | Strictly, the screw and its nut together.
Quatre {boulons} tiennent le moteur en place. | Four bolts hold the engine in place.
Vérifie que chaque {boulon} est serré. | Check that each bolt is tight.
Le {boulon} a cassé à cause des vibrations. | The bolt broke because of the vibrations.
= serrer | serrer | to tighten | apretar | The opposite is desserrer.
Il faut {serrer} les vis dans le bon ordre. | You have to tighten the screws in the right order.
Ne {serre} pas trop fort. | Don't tighten too hard.
Le technicien a {serré} tous les boulons ce matin. | The technician tightened all the bolts this morning.
= cle | une clé | a wrench, a key | una llave | Spanish uses one word for both too: llave.
Prends la {clé} de dix pour cet écrou. | Take the size ten wrench for this nut.
Où est la {clé} plate ? | Where is the open-end wrench?
Sans la bonne {clé}, on risque d'abîmer l'écrou. | Without the right wrench, we could damage the nut.
? Pourquoi est-ce que Léa ne peut pas finir ? | Il manque un écrou.
A: Salut Léa, tu as fini de monter le moteur ? | Hi Léa, have you finished mounting the engine?
B: Presque. Il me manque une {pièce}. | Almost. I'm missing a part.
A: Laquelle ? | Which one?
B: Un {écrou}. J'ai le {boulon}, mais pas ce qui va avec. | A nut. I have the bolt, but not what goes with it.
A: Regarde dans la boîte, à côté des {vis}. | Look in the box, next to the screws.
B: Ah oui, merci ! Tu me passes la {clé} de dix ? | Oh yes, thanks! Can you pass me the size ten wrench?
A: Tiens. Mais ne {serre} pas trop fort. | Here. But don't tighten it too hard.
@ Léa, a friendly engineering student working next to them in the school workshop, uses tu | Assemble a small machine together: ask for the tools and parts you need. | Salut ! On monte la machine ensemble ? Dis-moi, tu as besoin de quoi pour commencer ?
# transmission | B1 | Gears and transmission | How motion travels through a machine
= engrenage | un engrenage | a gear, a set of gears | un engranaje | One wheel of it is une roue dentée.
Cet {engrenage} réduit la vitesse du moteur. | This gear reduces the speed of the motor.
L'{engrenage} fait trop de bruit. | The gear makes too much noise.
Sans huile, un {engrenage} s'use très vite. | Without oil, a gear wears out very quickly.
= arbre | un arbre | a shaft | un eje | The same word as "tree".
L'{arbre} transmet le mouvement à l'hélice. | The shaft transmits the motion to the propeller.
L'{arbre} tourne à grande vitesse. | The shaft turns at high speed.
Le moteur entraîne un {arbre} en acier. | The motor drives a steel shaft.
= roulement | un roulement | a bearing | un rodamiento | A ball bearing is un roulement à billes.
Un {roulement} permet à l'arbre de tourner sans frottement important. | A bearing lets the shaft turn without much friction.
Ce {roulement} est usé, il faut le changer. | This bearing is worn, it needs changing.
On entend un bruit bizarre : c'est sûrement le {roulement}. | There's a strange noise: it's surely the bearing.
= courroie | une courroie | a belt | una correa | For machines. A belt you wear is une ceinture.
La {courroie} relie le moteur au ventilateur. | The belt connects the motor to the fan.
La {courroie} a cassé pendant l'essai. | The belt broke during the test.
Si la {courroie} n'est pas assez tendue, elle glisse. | If the belt isn't tight enough, it slips.
= couple | un couple | torque | un par, un torque | The same word as a couple, two people.
Le {couple} est mesuré en newtons-mètres. | Torque is measured in newton-metres.
Ce moteur a beaucoup de {couple}. | This motor has a lot of torque.
En réduisant la vitesse, on augmente le {couple}. | By reducing the speed, you increase the torque.
= frottement | le frottement | friction | el rozamiento | Often plural too: les frottements.
Le {frottement} transforme une partie de l'énergie en chaleur. | Friction turns part of the energy into heat.
L'huile réduit le {frottement}. | Oil reduces friction.
À cause du {frottement}, la machine perd de la puissance. | Because of friction, the machine loses power.
? D'où vient le bruit, finalement ? | D'un roulement usé.
A: Vous entendez ce bruit ? | Do you hear that noise?
B: Oui. C'est peut-être l'{engrenage}. | Yes. Maybe it's the gear.
A: Non, je l'ai vérifié hier. Et la {courroie} est neuve. | No, I checked it yesterday. And the belt is new.
B: Alors regardez l'{arbre}. Il tourne normalement ? | Then look at the shaft. Is it turning normally?
A: Pas vraiment. Il y a trop de {frottement} de ce côté. | Not really. There's too much friction on this side.
B: C'est le {roulement}, alors. Il est usé. | Then it's the bearing. It's worn.
A: C'est pour ça que la machine manque de {couple} ! | That's why the machine lacks torque!
@ a workshop supervisor, patient and precise, uses vous | Describe a machine that makes a strange noise and work out the cause together. | Bonjour. On m'a dit que la machine fait un bruit bizarre. Vous pouvez me décrire le problème ?
# materiaux | B1 | Materials and strength | Steel, stress and why things break
= acier | l'acier (m.) | steel | el acero | Stainless steel is l'acier inoxydable, or l'inox.
L'{acier} est plus lourd que l'aluminium. | Steel is heavier than aluminium.
Cette poutre est en {acier}. | This beam is made of steel.
Pour cette pièce, l'{acier} coûte moins cher que le titane. | For this part, steel costs less than titanium.
= alliage | un alliage | an alloy | una aleación | -age words are masculine.
Le bronze est un {alliage} de cuivre et d'étain. | Bronze is an alloy of copper and tin.
Cet {alliage} résiste à la corrosion. | This alloy resists corrosion.
Les avions utilisent des {alliages} légers. | Aircraft use light alloys.
= contrainte | une contrainte | stress, a constraint | una tensión, un esfuerzo | In mechanics it means stress: a force per unit of area.
La {contrainte} est maximale au centre de la poutre. | The stress is highest at the centre of the beam.
Il faut calculer la {contrainte} dans la barre. | We have to calculate the stress in the bar.
Si la {contrainte} dépasse la limite, la pièce se déforme. | If the stress goes over the limit, the part deforms.
= rupture | la rupture | failure, breaking | la rotura | Also the end of a relationship.
La {rupture} s'est produite près de la soudure. | The failure happened near the weld.
On a tiré sur la barre jusqu'à la {rupture}. | We pulled the bar until it broke.
L'essai sert à prévoir la {rupture} du matériau. | The test is used to predict the failure of the material.
= essai | un essai | a test, a trial | un ensayo, una prueba | Un essai de traction is a tensile test.
L'{essai} de traction dure dix minutes. | The tensile test takes ten minutes.
On va refaire l'{essai} demain. | We're going to redo the test tomorrow.
Après le premier {essai}, nous avons changé de matériau. | After the first test, we changed the material.
= resistant | résistant | strong, resistant | resistente | Feminine: résistante.
L'aluminium est léger mais moins {résistant} que l'acier. | Aluminium is light but less strong than steel.
Il nous faut un matériau plus {résistant}. | We need a stronger material.
Cette colle est très {résistante} à la chaleur. | This glue is very resistant to heat.
? Quel matériau est-ce qu'ils vont tester ? | Un alliage d'aluminium.
A: Alors, le résultat de l'{essai} ? | So, the result of the test?
B: Pas terrible. La {rupture} est arrivée trop tôt. | Not great. It broke too early.
A: La {contrainte} était trop forte ? | Was the stress too high?
B: Oui, surtout près du trou. | Yes, especially near the hole.
A: On pourrait utiliser de l'{acier}. | We could use steel.
B: C'est plus {résistant}, mais beaucoup trop lourd. | It's stronger, but far too heavy.
A: Et un {alliage} d'aluminium ? | What about an aluminium alloy?
B: Bonne idée. On le teste demain. | Good idea. We'll test it tomorrow.
@ Hugo, a classmate on the same design project, a bit stubborn about using steel, uses tu | Choose the best material for a bicycle frame and defend your choice. | Bon, pour le cadre du vélo, moi je dis : de l'acier, comme d'habitude. Tu en penses quoi ?
# fabrication | B1 | Making things | Machining, welding and moulds
= usiner | usiner | to machine | mecanizar | Une usine is a factory.
On va {usiner} cette pièce dans un bloc d'aluminium. | We're going to machine this part from a block of aluminium.
Cet acier est difficile à {usiner}. | This steel is hard to machine.
La pièce a été {usinée} en moins d'une heure. | The part was machined in less than an hour.
= percer | percer | to drill, to pierce | perforar, taladrar | A drill is une perceuse.
Il faut {percer} un trou de huit millimètres. | You have to drill an eight-millimetre hole.
Mesure deux fois avant de {percer}. | Measure twice before drilling.
J'ai {percé} la plaque au mauvais endroit. | I drilled the plate in the wrong place.
= souder | souder | to weld | soldar | The weld itself is une soudure.
On peut {souder} ces deux tubes. | We can weld these two tubes.
Tu sais {souder} l'aluminium ? | Do you know how to weld aluminium?
Il a {soudé} le support sur le cadre. | He welded the bracket to the frame.
= tole | une tôle | sheet metal, a metal sheet | una chapa | The ô is long, as in "hôtel".
La {tôle} fait deux millimètres d'épaisseur. | The metal sheet is two millimetres thick.
On plie la {tôle} avec cette machine. | We bend the sheet metal with this machine.
La carrosserie est faite en {tôle} d'acier. | The car body is made of steel sheet.
= moule | un moule | a mould | un molde | Une moule, feminine, is a mussel.
On verse le métal liquide dans le {moule}. | The liquid metal is poured into the mould.
Le {moule} doit refroidir une heure. | The mould has to cool for an hour.
Un {moule} coûte cher, mais il sert des milliers de fois. | A mould is expensive, but it's used thousands of times.
= chaine | une chaîne | a chain, a production line | una cadena | Also a TV channel.
La {chaîne} de montage s'arrête à midi. | The assembly line stops at noon.
Elle travaille sur la {chaîne} de production. | She works on the production line.
Un robot a été ajouté au bout de la {chaîne}. | A robot was added at the end of the line.
? Comment est-ce qu'ils vont fabriquer le support ? | En tôle pliée et soudée.
A: Comment est-ce qu'on fabrique ce support ? | How do we make this bracket?
B: On peut l'{usiner} dans un bloc. | We can machine it from a block.
A: C'est trop cher pour cinq cents pièces. | That's too expensive for five hundred parts.
B: Avec un {moule}, alors ? | With a mould, then?
A: Non, il faudrait attendre deux mois. Et en {tôle} ? | No, we'd have to wait two months. What about sheet metal?
B: Oui ! On la plie, on va {percer} deux trous, puis {souder} les côtés. | Yes! We bend it, drill two holes, then weld the sides.
A: Parfait. La {chaîne} est libre lundi. | Perfect. The line is free on Monday.
@ a production manager at a small factory, busy, uses vous | Explain how you would make a simple metal part and why. | Bonjour, j'ai dix minutes. Vous vouliez me parler d'une pièce à fabriquer ? Je vous écoute.
# conception | B1 | Design and drawings | From the requirements to the drawing
= plan | un plan | a drawing, a plan | un plano | In engineering, un plan is the technical drawing.
Le {plan} montre toutes les dimensions de la pièce. | The drawing shows all the dimensions of the part.
Tu as imprimé le bon {plan} ? | Did you print the right drawing?
D'après le {plan}, le trou est au centre. | According to the drawing, the hole is in the centre.
= mesure | une mesure | a measurement | una medida | Sur mesure means made to measure.
Cette {mesure} n'est pas assez précise. | This measurement isn't precise enough.
Prends les {mesures} avant de dessiner. | Take the measurements before you draw.
Il y a une erreur dans la {mesure} du diamètre. | There's a mistake in the diameter measurement.
= jeu | le jeu | play, clearance | el juego, la holgura | Also a game, as in Spanish.
Il y a trop de {jeu} entre les deux pièces. | There's too much play between the two parts.
Laisse un peu de {jeu} pour le montage. | Leave a little clearance for assembly.
Sans {jeu}, l'arbre ne pourra pas tourner. | Without clearance, the shaft won't be able to turn.
= concevoir | concevoir | to design | diseñar | Past participle: conçu. The noun is la conception.
Notre équipe doit {concevoir} un bras de robot. | Our team has to design a robot arm.
Qui a {conçu} cette machine ? | Who designed this machine?
Avant de {concevoir} la pièce, il faut comprendre le besoin. | Before designing the part, you have to understand the need.
= logiciel | un logiciel | software | un programa, un software | Countable in French: un logiciel, deux logiciels.
Ce {logiciel} permet de dessiner en trois dimensions. | This software lets you draw in three dimensions.
Quel {logiciel} utilisez-vous ? | What software do you use?
Il faut mettre à jour le {logiciel} avant le cours. | The software needs updating before class.
= exigence | une exigence | a requirement | un requisito, una exigencia | The full document of them is le cahier des charges.
La première {exigence} du client est le poids. | The client's first requirement is the weight.
Cette {exigence} n'est pas réaliste. | This requirement isn't realistic.
Le modèle doit respecter chaque {exigence} de sécurité. | The model has to meet every safety requirement.
? Qu'est-ce qui ne va pas dans le modèle ? | Il n'y a pas assez de jeu.
A: J'ai fini de {concevoir} le support. | I've finished designing the bracket.
B: Déjà ? Avec quel {logiciel} ? | Already? With what software?
A: Celui de l'école. Regarde le {plan}. | The school's. Look at the drawing.
B: Hmm, il n'y a pas assez de {jeu} ici. | Hmm, there isn't enough clearance here.
A: Tu es sûre ? J'ai pris les {mesures} deux fois. | Are you sure? I took the measurements twice.
B: Oui, mais le client a une {exigence} : on doit le démonter à la main. | Yes, but the client has a requirement: you must be able to take it apart by hand.
A: Ah, j'avais oublié. Je corrige ça. | Ah, I'd forgotten. I'll fix that.
@ a client who ordered a product and keeps adding requirements, polite, uses vous | Present your design, ask about the requirements and agree on changes. | Bonjour ! Alors, vous avez avancé sur la conception ? Montrez-moi ce que vous proposez.
# energie | B1 | Heat, fluids and energy | Pressure, flow and efficiency
= pression | la pression | pressure | la presión | Sous pression means under pressure, for pipes and people.
La {pression} augmente avec la température. | Pressure rises with temperature.
Vérifie la {pression} des pneus. | Check the tyre pressure.
La {pression} dans le tuyau est trop basse. | The pressure in the pipe is too low.
= debit | le débit | flow rate | el caudal | Un débit is also a debit from a bank account.
Le {débit} de la pompe est de dix litres par minute. | The pump's flow rate is ten litres per minute.
Comment mesurer le {débit} d'eau ? | How do you measure the water flow rate?
Si on ferme la vanne, le {débit} diminue. | If you close the valve, the flow rate drops.
= fuite | une fuite | a leak | una fuga | Also an escape, like fuga.
Il y a une {fuite} sous la machine. | There's a leak under the machine.
La {fuite} vient du joint. | The leak is coming from the seal.
On a perdu dix litres à cause d'une {fuite}. | We lost ten litres because of a leak.
= chaleur | la chaleur | heat | el calor | Feminine in French, masculine in Spanish.
La {chaleur} passe du corps chaud au corps froid. | Heat goes from the hot body to the cold body.
Le moteur dégage beaucoup de {chaleur}. | The engine gives off a lot of heat.
On récupère la {chaleur} pour chauffer le bâtiment. | The heat is recovered to warm the building.
= rendement | le rendement | efficiency, yield | el rendimiento | Useful energy divided by the energy supplied.
Le {rendement} d'un moteur électrique est très élevé. | The efficiency of an electric motor is very high.
Comment améliorer le {rendement} ? | How can we improve the efficiency?
Un {rendement} de cent pour cent est impossible. | An efficiency of one hundred percent is impossible.
= puissance | la puissance | power | la potencia | Power as energy per second, in watts. Political power is le pouvoir.
La {puissance} de cette machine est de deux kilowatts. | The power of this machine is two kilowatts.
Il nous faut plus de {puissance}. | We need more power.
La {puissance} dépend du couple et de la vitesse. | Power depends on torque and speed.
? Pourquoi est-ce que la pompe marche mal ? | À cause d'une fuite.
A: Le {débit} a baissé depuis ce matin. | The flow rate has dropped since this morning.
B: Et la {pression} ? | And the pressure?
A: Elle est basse aussi. Pourtant, la pompe tourne à pleine {puissance}. | It's low too. And yet the pump is running at full power.
B: Tu as regardé s'il y a une {fuite} ? | Have you checked for a leak?
A: Attends… oui, il y a de l'eau par terre ! | Wait… yes, there's water on the floor!
B: Voilà pourquoi le {rendement} est si mauvais. | That's why the efficiency is so bad.
A: Je coupe tout. Attention à la {chaleur} du moteur. | I'm switching everything off. Watch out for the heat of the motor.
@ a teacher supervising a lab session on pumps, encouraging, uses vous | Explain what you measured, what went wrong and what you would try next. | Bon, vous avez vos résultats. Expliquez-moi ce que vous avez mesuré.
# maintenance | A2 | Repairs and maintenance | When the machine stops
= panne | une panne | a breakdown | una avería | Être en panne: to be broken down.
La machine est en {panne} depuis hier. | The machine has been out of order since yesterday.
Mon ordinateur est tombé en {panne}. | My computer broke down.
La {panne} a arrêté la production pendant deux heures. | The breakdown stopped production for two hours.
= reparer | réparer | to repair | reparar | The noun is une réparation.
On ne peut pas {réparer} cette pompe. | We can't repair this pump.
Qui va {réparer} la machine ? | Who's going to repair the machine?
Le technicien a {réparé} le moteur ce matin. | The technician repaired the engine this morning.
= entretien | l'entretien (m.) | maintenance, an interview | el mantenimiento | Also a job interview: un entretien d'embauche.
L'{entretien} de la machine est fait chaque mois. | The machine's maintenance is done every month.
Un bon {entretien} évite les pannes. | Good maintenance prevents breakdowns.
Le service d'{entretien} passe tous les lundis. | The maintenance department comes by every Monday.
= use | usé | worn | gastado, desgastado | Feminine: usée. The noun is l'usure.
Le pneu est {usé}, il faut le changer. | The tyre is worn, it needs changing.
Ces roues sont trop {usées}. | These wheels are too worn.
La courroie est {usée} mais elle fonctionne encore. | The belt is worn but still works.
= capteur | un capteur | a sensor | un sensor | From capter, to pick up a signal.
Le {capteur} mesure la température du moteur. | The sensor measures the engine temperature.
Ce {capteur} ne marche plus. | This sensor doesn't work any more.
Un {capteur} arrête la machine en cas de danger. | A sensor stops the machine in case of danger.
= arreter | arrêter | to stop, to switch off | parar, detener | Arrêter de + infinitive: to stop doing something.
Il faut {arrêter} la machine avant de la nettoyer. | You have to stop the machine before cleaning it.
Peux-tu {arrêter} le moteur ? | Can you stop the engine?
Nous avons {arrêté} la production à cause de la panne. | We stopped production because of the breakdown.
? Qu'est-ce qui a causé la panne ? | Un capteur usé.
A: Allô, le service {entretien} ? On a une {panne}. | Hello, maintenance? We have a breakdown.
B: D'accord. La machine s'est arrêtée toute seule ? | All right. Did the machine stop by itself?
A: Oui, il y a dix minutes. | Yes, ten minutes ago.
B: C'est peut-être un {capteur}. La lumière est rouge ? | Maybe it's a sensor. Is the light red?
A: Oui. Et la pièce a l'air très {usée}. | Yes. And the part looks very worn.
B: Je vois. Ne touchez à rien, il faut tout {arrêter}. | I see. Don't touch anything, everything has to be switched off.
A: Vous pouvez la {réparer} aujourd'hui ? | Can you repair it today?
B: Oui, j'arrive dans une heure. | Yes, I'll be there in an hour.
@ a maintenance technician on the phone, calm, uses vous | Report a breakdown by phone: say what happened, answer the questions and agree on a time. | Service entretien, bonjour. Quel est le problème ?
`);
const monde=parse('monde',String.raw`
# climat | A2 | Climate and energy | The words behind every news bulletin
= rechauffement | le réchauffement | warming | el calentamiento | Global warming is le réchauffement climatique.
Le {réchauffement} climatique inquiète les scientifiques. | Global warming worries scientists.
Le {réchauffement} des océans est rapide. | The warming of the oceans is fast.
Pour limiter le {réchauffement}, il faut consommer moins d'énergie. | To limit warming, we have to use less energy.
= dechet | un déchet | a piece of waste | un residuo | Usually plural: les déchets.
Les {déchets} plastiques polluent la mer. | Plastic waste pollutes the sea.
On trie les {déchets} à la maison. | We sort the waste at home.
Cette usine transforme ses {déchets} en énergie. | This factory turns its waste into energy.
= renouvelable | renouvelable | renewable | renovable | One form for masculine and feminine.
Le soleil est une source d'énergie {renouvelable}. | The sun is a renewable energy source.
Les énergies {renouvelables} coûtent moins cher qu'avant. | Renewable energies cost less than before.
Le bois est {renouvelable} si on replante des arbres. | Wood is renewable if you replant trees.
= secheresse | la sécheresse | drought | la sequía | From sec, dry.
La {sécheresse} a détruit une partie des récoltes. | The drought destroyed part of the crops.
Cet été, la {sécheresse} est très grave. | This summer, the drought is very serious.
À cause de la {sécheresse}, on ne peut pas arroser le jardin. | Because of the drought, we can't water the garden.
= polluer | polluer | to pollute | contaminar | The noun is la pollution.
Les vieilles voitures {polluent} plus que les neuves. | Old cars pollute more than new ones.
On peut voyager sans trop {polluer}. | You can travel without polluting too much.
Cette usine a {pollué} la rivière pendant des années. | This factory polluted the river for years.
= economiser | économiser | to save | ahorrar | Works for money, water and energy.
Il faut {économiser} l'eau en été. | We have to save water in summer.
J'essaie d'{économiser} pour mon voyage. | I'm trying to save for my trip.
En baissant le chauffage, on {économise} de l'énergie. | By turning the heating down, you save energy.
? Qu'est-ce que Karim fait déjà pour l'environnement ? | Il trie ses déchets et il prend le vélo.
A: Karim, tu as vu les infos sur la {sécheresse} ? | Karim, did you see the news about the drought?
B: Oui, c'est à cause du {réchauffement}. Ça me fait peur. | Yes, it's because of the warming. It scares me.
A: Tu fais quelque chose, toi ? | Do you do anything about it?
B: Je trie mes {déchets} et je prends le vélo pour ne pas {polluer}. | I sort my waste and I cycle so as not to pollute.
A: Moi, j'essaie d'{économiser} l'eau. | I try to save water.
B: C'est bien. Et ton électricité, elle est {renouvelable} ? | That's good. And your electricity, is it renewable?
A: Aucune idée ! Je vais regarder. | No idea! I'll check.
@ Karim, a friend who cares a lot about the environment, uses tu | Say what you do for the environment, what is hard, and what governments should do. | Franchement, cette chaleur en avril, ce n'est pas normal. Et toi, tu fais quelque chose pour la planète ?
# societe | B1 | Politics and society | Laws, votes, taxes and strikes
= loi | une loi | a law | una ley | Le droit is law as a subject.
La nouvelle {loi} protège les locataires. | The new law protects tenants.
Cette {loi} existe depuis dix ans. | This law has existed for ten years.
Les députés ont voté la {loi} hier soir. | The members of parliament passed the law last night.
= impot | un impôt | a tax | un impuesto | Payer des impôts: to pay taxes.
Les {impôts} financent les écoles et les hôpitaux. | Taxes fund schools and hospitals.
Le gouvernement veut baisser les {impôts}. | The government wants to lower taxes.
Tout le monde ne paie pas le même {impôt}. | Not everyone pays the same tax.
= greve | une grève | a strike | una huelga | Faire grève, or être en grève.
Les conducteurs de train sont en {grève} aujourd'hui. | The train drivers are on strike today.
Il n'y a pas de métro à cause de la {grève}. | There's no metro because of the strike.
La {grève} a duré trois semaines. | The strike lasted three weeks.
= voter | voter | to vote | votar | Voter pour or contre.
En France, on peut {voter} à dix-huit ans. | In France, you can vote at eighteen.
Je ne sais pas pour qui {voter}. | I don't know who to vote for.
Beaucoup de jeunes n'ont pas {voté} dimanche. | Many young people didn't vote on Sunday.
= droit | un droit | a right | un derecho | Avoir le droit de + infinitive: to be allowed to.
L'éducation est un {droit}. | Education is a right.
Tu n'as pas le {droit} de fumer ici. | You're not allowed to smoke here.
Les étudiants étrangers ont le {droit} de travailler à temps partiel. | Foreign students have the right to work part time.
= inegalite | une inégalité | an inequality | una desigualdad | The opposite is l'égalité.
Les {inégalités} entre les régions augmentent. | Inequalities between regions are growing.
C'est une {inégalité} difficile à accepter. | It's an inequality that's hard to accept.
Le rapport montre une {inégalité} de salaire entre hommes et femmes. | The report shows a pay inequality between men and women.
? Pourquoi est-ce que les gens font grève ? | À cause d'une nouvelle loi.
A: Encore une {grève} ! Je vais être en retard. | Another strike! I'm going to be late.
B: Les gens ont le {droit} de se défendre. | People have the right to stand up for themselves.
A: Contre quoi, cette fois ? | Against what, this time?
B: Contre la nouvelle {loi}. Elle augmente les {impôts}. | Against the new law. It raises taxes.
A: Pour tout le monde ? | For everyone?
B: Surtout pour les petits salaires. Ça crée des {inégalités}. | Mostly for low earners. It creates inequalities.
A: Alors il fallait {voter} ! | Then they should have voted!
@ Claire, a talkative neighbour who loves debating politics but stays kind, uses vous | Compare a social issue in France and in your country and give your opinion. | Encore une grève aujourd'hui, vous avez vu ? C'est pareil dans votre pays ?
# economie | B1 | Work and the economy | Jobs, companies and prices
= entreprise | une entreprise | a company | una empresa | Masculine words for it: un groupe, un commerce.
Cette {entreprise} emploie deux cents personnes. | This company employs two hundred people.
Je cherche une {entreprise} pour mon stage. | I'm looking for a company for my internship.
L'{entreprise} vend ses machines dans toute l'Europe. | The company sells its machines all over Europe.
= stage | un stage | an internship | unas prácticas | A false friend: a stage in a theatre is une scène.
Mon {stage} commence en février. | My internship starts in February.
Le {stage} dure six mois. | The internship lasts six months.
Grâce à ce {stage}, elle a trouvé un emploi. | Thanks to this internship, she found a job.
= embaucher | embaucher | to hire | contratar | The opposite is licencier.
L'usine va {embaucher} vingt techniciens. | The factory is going to hire twenty technicians.
Ils ont {embauché} une ingénieure. | They hired an engineer (a woman).
Le patron hésite à {embaucher} quelqu'un sans expérience. | The boss hesitates to hire someone without experience.
= chomage | le chômage | unemployment | el desempleo, el paro | Être au chômage: to be unemployed.
Le {chômage} touche surtout les jeunes. | Unemployment mostly affects young people.
Mon frère est au {chômage} depuis mars. | My brother has been unemployed since March.
Dans cette région, le {chômage} baisse depuis deux ans. | In this region, unemployment has been falling for two years.
= salaire | un salaire | a salary | un salario | Net is what you receive, brut is before deductions.
Le {salaire} moyen augmente lentement. | The average salary is rising slowly.
Quel {salaire} demandez-vous ? | What salary are you asking for?
Elle a refusé le poste parce que le {salaire} était trop bas. | She turned down the job because the salary was too low.
= hausse | une hausse | a rise | una subida, un alza | Its opposite is une baisse. The h blocks the liaison: la hausse.
La {hausse} des prix inquiète les familles. | The rise in prices worries families.
On attend une {hausse} des loyers. | A rise in rents is expected.
Avec la {hausse} du prix de l'énergie, l'usine tourne moins. | With the rise in the price of energy, the factory runs less.
? Est-ce que Nora va avoir un emploi après son stage ? | Peut-être, l'entreprise veut embaucher.
A: Alors, Nora, ton {stage}, ça se passe bien ? | So, Nora, is your internship going well?
B: Oui, très bien. L'{entreprise} est super. | Yes, very well. The company is great.
A: Ils veulent t'{embaucher} après ? | Do they want to hire you afterwards?
B: Peut-être. Mais le {salaire} n'est pas énorme. | Maybe. But the salary isn't huge.
A: Avec la {hausse} des loyers, c'est compliqué… | With the rise in rents, it's complicated…
B: C'est vrai, mais c'est mieux que le {chômage} ! | True, but it's better than unemployment!
@ a recruiter at an engineering company, professional and friendly, uses vous | Interview for an internship: present yourself, talk about your studies and ask two questions. | Bonjour, installez-vous. Pour commencer, pouvez-vous vous présenter et me dire pourquoi ce stage vous intéresse ?
# sante | A2 | Health and the body | Staying well and explaining what is wrong
= sante | la santé | health | la salud | À ta santé ! is Cheers!
Le sport est bon pour la {santé}. | Sport is good for your health.
Mon grand-père est en bonne {santé}. | My grandfather is in good health.
Avec la carte Vitale, une partie des frais de {santé} est remboursée. | With the Vitale card, part of your health costs is refunded.
= maladie | une maladie | an illness | una enfermedad | Sick is malade, for men and women.
Cette {maladie} se soigne très bien. | This illness is easily treated.
C'est une {maladie} rare. | It's a rare illness.
Les chercheurs étudient une {maladie} du cœur. | The researchers are studying a heart disease.
= soigner | soigner | to treat, to look after | curar, cuidar | The noun is un soin.
On peut {soigner} cette infection en une semaine. | This infection can be treated in a week.
Il faut te {soigner} avant l'examen. | You need to look after yourself before the exam.
Le médecin a {soigné} toute la famille. | The doctor treated the whole family.
= cerveau | le cerveau | the brain | el cerebro | Plural: les cerveaux.
Le {cerveau} a besoin de sommeil. | The brain needs sleep.
Apprendre une langue fait travailler le {cerveau}. | Learning a language makes the brain work.
Le {cerveau} utilise beaucoup d'énergie, même la nuit. | The brain uses a lot of energy, even at night.
= sommeil | le sommeil | sleep | el sueño | Avoir sommeil: to be sleepy. A dream is un rêve.
Le {sommeil} aide à apprendre. | Sleep helps you learn.
J'ai {sommeil}, je vais me coucher. | I'm sleepy, I'm going to bed.
Les écrans avant la nuit sont mauvais pour le {sommeil}. | Screens before bedtime are bad for sleep.
= guerir | guérir | to recover, to cure | curarse, curar | Guérir de: to recover from.
Elle a mis deux semaines à {guérir}. | It took her two weeks to recover.
On ne {guérit} pas toujours vite. | You don't always recover quickly.
Mon genou est complètement {guéri} maintenant. | My knee is completely healed now.
? De quoi est-ce que Paul a besoin ? | De sommeil.
A: Tu as une petite mine, Paul. Ça va ? | You look a bit pale, Paul. Are you OK?
B: Bof. J'ai toujours mal à la tête. | Not great. I still have a headache.
A: C'est une {maladie} grave ? | Is it a serious illness?
B: Non, le médecin dit que je manque de {sommeil}. | No, the doctor says I'm short of sleep.
A: Il faut te {soigner}. La {santé}, c'est important. | You need to look after yourself. Health matters.
B: Je sais. Il paraît que le {cerveau} se repose la nuit. | I know. Apparently the brain rests at night.
A: Alors dors, et tu vas vite {guérir} ! | Then sleep, and you'll soon recover!
@ a kind family doctor, uses vous | Describe your symptoms, answer questions about your habits and understand the advice. | Bonjour, entrez. Alors, qu'est-ce qui vous amène aujourd'hui ?
# culture | A2 | History and culture | Talking about the past and what you visit
= siecle | un siècle | a century | un siglo | The 20th century: le vingtième siècle.
Ce château date du seizième {siècle}. | This castle dates from the sixteenth century.
Un {siècle} dure cent ans. | A century lasts a hundred years.
La tour Eiffel a été construite à la fin du dix-neuvième {siècle}. | The Eiffel Tower was built at the end of the nineteenth century.
= guerre | une guerre | a war | una guerra | Its opposite is la paix.
La {guerre} a duré quatre ans. | The war lasted four years.
Mon arrière-grand-père a fait la {guerre}. | My great-grandfather fought in the war.
Après la {guerre}, il a fallu reconstruire la ville. | After the war, the city had to be rebuilt.
= roi | un roi | a king | un rey | Feminine: une reine.
Le {roi} habitait à Versailles. | The king lived at Versailles.
Louis XIV est devenu {roi} à quatre ans. | Louis XIV became king at the age of four.
La Révolution a mis fin au pouvoir du {roi}. | The Revolution put an end to the king's power.
= oeuvre | une œuvre | a work of art | una obra | Un chef-d'œuvre is a masterpiece.
Cette {œuvre} est très célèbre. | This work is very famous.
Quelle est ton {œuvre} préférée ? | What's your favourite work of art?
Le musée a prêté une {œuvre} de Monet. | The museum lent a work by Monet.
= exposition | une exposition | an exhibition | una exposición | Often shortened to une expo.
L'{exposition} se termine dimanche. | The exhibition ends on Sunday.
On va voir une {exposition} de photos. | We're going to see a photo exhibition.
L'{exposition} raconte l'histoire de l'aviation. | The exhibition tells the history of aviation.
= batir | bâtir | to build | construir, edificar | A building is un bâtiment. Construire is more common.
Les Romains ont {bâti} ce pont. | The Romans built this bridge.
Il a fallu un siècle pour {bâtir} l'église. | It took a century to build the church.
Cette maison a été {bâtie} par mon grand-père. | This house was built by my grandfather.
? Qu'est-ce qu'ils décident de voir ? | L'exposition sur les ponts.
A: Regarde ce palais ! Il a été {bâti} quand ? | Look at this palace! When was it built?
B: Au dix-septième {siècle}, pour le {roi}. | In the seventeenth century, for the king.
A: Et il est encore entier ? | And it's still in one piece?
B: Une partie a été détruite pendant la {guerre}. | Part of it was destroyed during the war.
A: On entre ? Il y a une {exposition} sur les ponts. | Shall we go in? There's an exhibition about bridges.
B: Bien sûr ! Et après, je veux voir l'{œuvre} de Monet. | Of course! And afterwards I want to see the Monet.
@ a museum guide who loves questions, uses vous | Visit a museum: ask about the building and a work of art, and share your opinion. | Bienvenue au musée ! Vous voyez ce tableau ? Il cache un secret. Qu'est-ce que vous remarquez ?
# sciences | B1 | Science and technology | Research, discoveries and the digital world
= recherche | la recherche | research | la investigación | Faire des recherches: to do research. Une recherche is also a search.
La {recherche} coûte cher mais elle est utile. | Research is expensive but useful.
Elle travaille dans la {recherche} médicale. | She works in medical research.
La {recherche} sur les batteries avance vite. | Research on batteries is moving fast.
= decouverte | une découverte | a discovery | un descubrimiento | From découvrir, découvert.
Cette {découverte} a changé la médecine. | This discovery changed medicine.
C'est une {découverte} importante. | It's an important discovery.
Le laboratoire a annoncé une {découverte} sur le cerveau. | The laboratory announced a discovery about the brain.
= donnees | les données (f.) | data | los datos | Almost always plural in French.
Les {données} viennent de trois capteurs. | The data comes from three sensors.
Il faut protéger les {données} personnelles. | Personal data must be protected.
Sans {données} fiables, on ne peut rien conclure. | Without reliable data, you can't conclude anything.
= reseau | un réseau | a network | una red | Les réseaux sociaux are social media.
Le {réseau} électrique couvre tout le pays. | The power grid covers the whole country.
Il n'y a pas de {réseau} dans le train. | There's no signal on the train.
Le {réseau} de l'université est en panne ce matin. | The university network is down this morning.
= developper | développer | to develop | desarrollar | The noun is le développement.
Ils veulent {développer} une batterie plus légère. | They want to develop a lighter battery.
Elle {développe} des applications. | She develops apps.
L'équipe a {développé} un robot pour les hôpitaux. | The team developed a robot for hospitals.
= preuve | une preuve | proof, a piece of evidence | una prueba | A test or trial is un essai or une épreuve.
Il n'y a aucune {preuve} pour l'instant. | There's no evidence for now.
Tu as une {preuve} ? | Do you have any proof?
Une seule expérience n'est pas une {preuve} suffisante. | A single experiment isn't sufficient proof.
? Pourquoi est-ce que Sami ne croit pas encore l'article ? | Il n'y a pas assez de preuves.
A: Sami, tu as lu cet article ? Ils ont {développé} une batterie incroyable. | Sami, did you read this article? They've developed an incredible battery.
B: Oui, je l'ai vu sur les {réseaux}. | Yes, I saw it on social media.
A: C'est une vraie {découverte} ! | It's a real discovery!
B: Peut-être. Mais où sont les {données} ? | Maybe. But where's the data?
A: Tu ne me crois pas ? | You don't believe me?
B: Si, mais je veux des {preuves}. La {recherche}, c'est long. | I do, but I want proof. Research takes a long time.
@ Sami, a curious but sceptical science student, uses tu | Explain an invention or discovery you find interesting and answer his doubts. | Toi qui aimes la technique, c'est quoi pour toi l'invention la plus importante des dernières années ?
`);
meca.push(...parse('meca',M.meca));monde.push(...parse('monde',M.monde));
const N=window.MORE2,parler=parse('parler',N.parler);vie.push(...parse('vie',N.vie));meca.push(...parse('meca',N.meca));monde.push(...parse('monde',N.monde));
// taken in turn, so that all the themes move forward, easier lessons first
{const by=l=>l.slice().sort((a,b)=>a.level<b.level?-1:a.level>b.level?1:0),L=[parler,vie,meca,monde].map(by);window.UNITS=[];for(let i=0;i<Math.max(...L.map(l=>l.length));i++)for(const l of L)if(l[i])UNITS.push(l[i])}
window.UNIT_KINDS={vie:'Life in France',parler:'Talk like the French',meca:'Mechanical engineering',monde:'General knowledge'};
for(const u of UNITS)SCENES.push({id:'u-'+u.id,gone:1,level:u.level,title:u.title,role:u.act[0],goal:u.act[1],open:u.act[2]});
}
