/**
 * First stage of A2, B1 and B2. AI-drafted; every row needs a German-language reviewer.
 * noun:  article word | plural (- none) | English | wrong choices | sentence with gap | translation | extra clue
 * verb:  infinitive | er form | hat/ist participle | Präteritum | English | wrong choices | sentence | translation | extra clue
 * adj, other: word | English | wrong choices | sentence | translation | extra clue
 */
export interface StageText { nouns: string; verbs: string; adjectives: string; others: string }

export const A2: StageText = {
  nouns: `
der Termin|Termine|appointment|holiday,deadline,ticket|Ich habe morgen einen ___ beim Zahnarzt.|I have an appointment at the dentist tomorrow.
die Rechnung|Rechnungen|bill,invoice|receipt,letter,price|Die ___, bitte!|The bill, please!
die Einladung|Einladungen|invitation|decision,greeting,party|Vielen Dank für die ___!|Thank you for the invitation!
der Urlaub|Urlaube|holiday,vacation|trip,weekend,break|Im August habe ich zwei Wochen ___.|In August I have two weeks of holiday.|time off work
die Reise|Reisen|trip,journey|suitcase,street,flight|Die ___ nach Italien war wunderbar.|The trip to Italy was wonderful.
der Bahnhof|Bahnhöfe|train station,station|airport,platform,harbour|Der Zug steht schon am ___.|The train is already at the station.
der Flughafen|Flughäfen|airport|station,harbour,aeroplane|Wir fahren mit dem Taxi zum ___.|We are taking a taxi to the airport.
das Gepäck|-|luggage,baggage|suitcase,parcel,bag|Mein ___ ist noch nicht da.|My luggage has not arrived yet.
die Verspätung|Verspätungen|delay|connection,departure,mistake|Der Zug hat zehn Minuten ___.|The train is ten minutes late.
die Erfahrung|Erfahrungen|experience|knowledge,explanation,journey|Das war eine gute ___.|That was a good experience.
die Prüfung|Prüfungen|exam,test|lesson,homework,mark|Nächste Woche habe ich eine ___.|I have an exam next week.
die Ausbildung|Ausbildungen|vocational training,training,apprenticeship|studies,career,education system|Sie macht eine ___ als Köchin.|She is training as a cook.
der Kollege|Kollegen|colleague,male colleague|boss,customer,neighbour|Mein neuer ___ heißt Jan.|My new colleague is called Jan.|male
die Besprechung|Besprechungen|meeting,discussion|break,appointment,description|Die ___ dauert eine Stunde.|The meeting lasts an hour.|at work
die Gesundheit|-|health|illness,safety,medicine|Sport ist gut für die ___.|Sport is good for your health.
die Krankheit|Krankheiten|illness,disease|hospital,health,pain|Grippe ist eine ___.|Flu is an illness.
das Rezept|Rezepte|recipe,prescription|receipt,menu,medicine|Der Arzt schreibt mir ein ___.|The doctor writes me a prescription.
der Schmerz|Schmerzen|pain,ache|fever,injury,joke|Der ___ im Rücken ist stark.|The pain in my back is strong.
der Rat|-|advice,piece of advice|help,wheel,idea|Kannst du mir einen ___ geben?|Can you give me some advice?
die Miete|Mieten|rent|deposit,flat,middle|Die ___ kostet 700 Euro im Monat.|The rent is 700 euros a month.
der Umzug|Umzüge|move,house move|train,exit,renovation|Der ___ in die neue Wohnung ist am Samstag.|The move to the new flat is on Saturday.|changing home
der Nachbar|Nachbarn|neighbour,neighbor|landlord,colleague,guest|Unser ___ ist sehr freundlich.|Our neighbour is very friendly.|male
der Schlüssel|Schlüssel|key|lock,bowl,door|Wo ist mein ___?|Where is my key?
der Müll|-|rubbish,garbage,trash|kitchen,dust,bin|Bringst du bitte den ___ raus?|Could you take out the rubbish, please?
die Kleidung|-|clothes,clothing|fashion,dress,laundry|Im Winter brauche ich warme ___.|In winter I need warm clothes.
die Größe|Größen|size,height|weight,colour,length|Welche ___ haben Sie?|What size are you?
das Angebot|Angebote|offer,special offer|price,discount card,order|Das ist ein gutes ___.|That is a good offer.
die Kasse|Kassen|checkout,cash desk,till|shelf,basket,box|Bitte zahlen Sie an der ___.|Please pay at the checkout.
die Quittung|Quittungen|receipt|bill,change,recipe|Brauchen Sie eine ___?|Do you need a receipt?
das Geschenk|Geschenke|present,gift|card,party,shop|Ich suche ein ___ für meine Mutter.|I am looking for a present for my mother.
die Feier|Feiern|celebration,party|guest,holiday,speech|Die ___ beginnt um acht.|The celebration starts at eight.
das Wetter|-|weather|season,climate,forecast|Das ___ ist heute schlecht.|The weather is bad today.
der Unfall|Unfälle|accident|coincidence,traffic jam,injury|Auf der Autobahn gab es einen ___.|There was an accident on the motorway.
der Verkehr|-|traffic|transport ticket,accident,car|In der Stadt ist viel ___.|There is a lot of traffic in the city.
die Richtung|Richtungen|direction|correction,distance,road sign|Wir fahren in die falsche ___.|We are going in the wrong direction.
die Haltestelle|Haltestellen|stop,bus stop|traffic light,station hall,car park|Die ___ ist gleich um die Ecke.|The bus stop is just around the corner.
die Nachricht|Nachrichten|message,piece of news|newspaper,secret,answer|Ich habe deine ___ gelesen.|I read your message.
das Gespräch|Gespräche|conversation,talk|language,letter,argument|Das ___ mit dem Chef war gut.|The conversation with the boss was good.
die Meinung|Meinungen|opinion|meaning,advice,mood|Was ist Ihre ___?|What is your opinion?
der Grund|Gründe|reason|goal,result,floor|Es gibt einen ___ für das Problem.|There is a reason for the problem.|why something happens
der Fehler|Fehler|mistake,error|failure,problem,lie|Hier ist ein kleiner ___.|There is a small mistake here.
die Hilfe|Hilfen|help|advice,thanks,offer|Danke für deine ___!|Thank you for your help!
der Ausflug|Ausflüge|day trip,excursion|flight,exit,walk|Am Sonntag machen wir einen ___.|On Sunday we are going on a day trip.
die Freizeit|-|free time,leisure time|freedom,holiday,weekend|In meiner ___ spiele ich Gitarre.|In my free time I play the guitar.
die Beziehung|Beziehungen|relationship|wedding,application,friend|Sie haben eine gute ___.|They have a good relationship.
die Hochzeit|Hochzeiten|wedding|marriage certificate,birthday,honeymoon|Die ___ ist im Juni.|The wedding is in June.`,
  verbs: `
vorschlagen|schlägt vor|hat vorgeschlagen|schlug vor|suggest,propose|refuse,imagine,prepare|Ich möchte etwas anderes ___.|I would like to suggest something else.
einladen|lädt ein|hat eingeladen|lud ein|invite|visit,shop,download|Ich möchte dich zum Essen ___.|I would like to invite you to dinner.
absagen|sagt ab|hat abgesagt|sagte ab|cancel|promise,predict,postpone|Leider muss ich den Termin ___.|Unfortunately I have to cancel the appointment.
verschieben|verschiebt|hat verschoben|verschob|postpone,reschedule|cancel,push away,confirm|Können wir das Treffen auf Montag ___?|Can we postpone the meeting to Monday?
anrufen|ruft an|hat angerufen|rief an|call,phone,ring|shout,answer,write|Kannst du mich heute Abend ___?|Can you call me tonight?|by phone
ankommen|kommt an|ist angekommen|kam an|arrive|leave,accept,get on|Wann werden wir in Köln ___?|When will we arrive in Cologne?
abfahren|fährt ab|ist abgefahren|fuhr ab|depart,leave|arrive,drive past,get off|Der Bus wird gleich ___.|The bus is about to depart.|bus, train or car
umziehen|zieht um|ist umgezogen|zog um|move house,move|renovate,rent,get dressed|Wir wollen nach Leipzig ___.|We want to move to Leipzig.|to a new home
mieten|mietet|hat gemietet|mietete|rent,hire|buy,avoid,let out|Wir möchten ein Auto ___.|We would like to rent a car.
bezahlen|bezahlt|hat bezahlt|bezahlte|pay,pay for|count,order,save|Kann ich mit Karte ___?|Can I pay by card?
bestellen|bestellt|hat bestellt|bestellte|order|book,pay,deliver|Wir möchten zwei Kaffee ___.|We would like to order two coffees.|food or goods
vergessen|vergisst|hat vergessen|vergaß|forget|remember,lose,forgive|Das darfst du nicht ___.|You must not forget that.
verlieren|verliert|hat verloren|verlor|lose|win,find,leave|Wir wollen das Spiel nicht ___.|We do not want to lose the game.
gewinnen|gewinnt|hat gewonnen|gewann|win|lose,begin,earn|Unsere Mannschaft kann heute ___.|Our team can win today.
bekommen|bekommt|hat bekommen|bekam|get,receive|become,give,come back|Morgen soll ich das Paket ___.|I should get the parcel tomorrow.
beginnen|beginnt|hat begonnen|begann|begin,start|finish,win,prepare|Der Film soll um acht Uhr ___.|The film should begin at eight.
erklären|erklärt|hat erklärt|erklärte|explain|declare war,describe,understand|Können Sie mir das ___?|Can you explain that to me?
erzählen|erzählt|hat erzählt|erzählte|tell,narrate|count,ask,listen|Kannst du mir eine Geschichte ___?|Can you tell me a story?|a story
versuchen|versucht|hat versucht|versuchte|try,attempt|search,visit,promise|Ich will es noch einmal ___.|I want to try it again.
besuchen|besucht|hat besucht|besuchte|visit|look for,try,invite|Am Wochenende will ich meine Oma ___.|I want to visit my grandma at the weekend.
unterstützen|unterstützt|hat unterstützt|unterstützte|support|underline,prevent,protect|Wir wollen dich dabei ___.|We want to support you with that.
suchen|sucht|hat gesucht|suchte|look for,search for,search|find,visit,see|Ich muss meine Brille ___.|I have to look for my glasses.
lachen|lacht|hat gelacht|lachte|laugh|smile,cry,shout|Über den Witz musste ich ___.|I had to laugh at the joke.
kennenlernen|lernt kennen|hat kennengelernt|lernte kennen|get to know,meet|recognise,learn by heart,know a fact|Ich möchte neue Leute ___.|I would like to get to know new people.
einkaufen|kauft ein|hat eingekauft|kaufte ein|shop,go shopping,do the shopping|sell,pay,cook|Heute muss ich noch ___.|I still have to go shopping today.
aufhören|hört auf|hat aufgehört|hörte auf|stop,quit|listen,begin,wake up|Wann wird der Regen ___?|When will the rain stop?|doing something
anfangen|fängt an|hat angefangen|fing an|start,begin|stop,catch,touch|Wir können jetzt ___.|We can start now.|separable verb
vorbereiten|bereitet vor|hat vorbereitet|bereitete vor|prepare|repeat,introduce,finish|Ich muss die Präsentation ___.|I have to prepare the presentation.
empfehlen|empfiehlt|hat empfohlen|empfahl|recommend|command,receive,feel|Können Sie ein Restaurant ___?|Can you recommend a restaurant?
gefallen|gefällt|hat gefallen|gefiel|please,appeal to|fall,belong to,catch|Das Geschenk wird ihr ___.|She will like the present.|takes the dative
passieren|passiert|ist passiert|passierte|happen|pass an exam,repair,park|Das kann jedem ___.|That can happen to anyone.
bleiben|bleibt|ist geblieben|blieb|stay,remain|leave,live,believe|Ich möchte heute zu Hause ___.|I would like to stay at home today.
denken|denkt|hat gedacht|dachte|think|thank,know,remember|Daran muss ich oft ___.|I often have to think about that.
schicken|schickt|hat geschickt|schickte|send|receive,give back,show|Ich kann dir ein Foto ___.|I can send you a photo.`,
  adjectives: `
pünktlich|punctual,on time|early,exact,late|Der Zug ist heute ___.|The train is on time today.
krank|ill,sick|healthy,tired,weak|Ich bin ___ und bleibe im Bett.|I am ill and staying in bed.
gesund|healthy|ill,fresh,sound asleep|Obst und Gemüse sind ___.|Fruit and vegetables are healthy.
billig|cheap,inexpensive|expensive,fair,free of charge|Das Hotel war sehr ___.|The hotel was very cheap.
teuer|expensive,dear|cheap,valuable,true|Die Wohnung ist mir zu ___.|The flat is too expensive for me.
gemütlich|cosy,cozy,comfortable|common,mean,funny|Das Café ist klein und ___.|The café is small and cosy.
freundlich|friendly,kind|happy,polite,familiar|Die Verkäuferin war sehr ___.|The shop assistant was very friendly.
langweilig|boring|exciting,long,slow|Der Film war leider ___.|Unfortunately the film was boring.
spannend|exciting,thrilling|relaxing,boring,funny|Das Buch ist sehr ___.|The book is very exciting.
schwierig|difficult,hard|easy,heavy load,serious|Die Aufgabe war ziemlich ___.|The task was quite difficult.
zufrieden|satisfied,content|peaceful,proud,annoyed|Ich bin mit meiner Arbeit ___.|I am satisfied with my work.
lebendig|lively,alive|dead tired,loud,dangerous|Die Altstadt ist bunt und ___.|The old town is colourful and lively.
besetzt|occupied,taken,busy|free,booked out,closed|Ist dieser Platz schon ___?|Is this seat already taken?`,
  others: `
trotzdem:adverb|nevertheless,still,anyway|therefore,although,otherwise|Es regnet. Wir gehen ___ spazieren.|It is raining. We are going for a walk anyway.
deshalb:adverb|therefore,that is why,for that reason|however,because,then|Ich bin krank, ___ bleibe ich zu Hause.|I am ill, that is why I am staying at home.
vielleicht:adverb|maybe,perhaps|certainly,easily,mostly|Ich komme ___ später.|Maybe I will come later.
ungefähr:adverb|approximately,about,roughly|exactly,dangerous,almost never|Das kostet ___ zwanzig Euro.|That costs about twenty euros.
dass:conjunction|that|this,because,if|Ich glaube, ___ er recht hat.|I think that he is right.|joins two clauses
während:preposition|during|before,since,until|Man darf ___ des Unterrichts nicht telefonieren.|You may not phone during the lesson.
gegen:preposition|against|for,towards the end,without|Ich bin ___ diesen Plan.|I am against this plan.`,
}

export const B1: StageText = {
  nouns: `
die Bewerbung|Bewerbungen|application,job application|advertising,interview,contract|Ich schicke Ihnen meine ___ per E-Mail.|I am sending you my application by email.
das Vorstellungsgespräch|Vorstellungsgespräche|job interview,interview|introduction round,contract,performance|Morgen habe ich ein ___ bei einer Bank.|Tomorrow I have a job interview at a bank.
der Vertrag|Verträge|contract|lecture,insurance,transport|Sie müssen den ___ noch unterschreiben.|You still have to sign the contract.
die Voraussetzung|Voraussetzungen|requirement,prerequisite,condition|advantage,prediction,consequence|Gute Deutschkenntnisse sind eine ___.|Good knowledge of German is a requirement.
die Fähigkeit|Fähigkeiten|ability,skill|possibility,duty,hobby|Sie hat die ___, gut zuzuhören.|She has the ability to listen well.
die Verantwortung|-|responsibility|answer,permission,reputation|Er trägt viel ___.|He has a lot of responsibility.
das Gehalt|Gehälter|salary|content,tax,expense|Mit meinem ___ bin ich zufrieden.|I am satisfied with my salary.
die Kündigung|Kündigungen|notice,termination,dismissal|announcement,application,promotion|Er hat gestern die ___ bekommen.|He received notice yesterday.
die Versicherung|Versicherungen|insurance|assurance of love,bank,contract|Die ___ bezahlt den Schaden.|The insurance pays for the damage.
der Schaden|Schäden|damage|shadow,loss of time,danger|Der ___ am Auto ist groß.|The damage to the car is considerable.
die Beschwerde|Beschwerden|complaint|description,request,question|Ich möchte eine ___ einreichen.|I would like to submit a complaint.
die Lösung|Lösungen|solution|task,problem,release date|Wir haben endlich eine ___ gefunden.|We have finally found a solution.
der Vorteil|Vorteile|advantage,benefit|disadvantage,prejudice,part|Ein großer ___ ist die gute Lage.|One big advantage is the good location.
der Nachteil|Nachteile|disadvantage,drawback|advantage,mistake,share|Der einzige ___ ist der Preis.|The only disadvantage is the price.
die Umwelt|-|environment|world trip,surroundings of a town,climate|Plastik schadet der ___.|Plastic harms the environment.
die Gesellschaft|Gesellschaften|society,company|politics,shop,neighbourhood|In unserer ___ leben viele Kulturen zusammen.|Many cultures live together in our society.
die Entwicklung|Entwicklungen|development|discovery,packaging,decision|Die ___ der Stadt geht schnell.|The city's development is moving fast.
die Entscheidung|Entscheidungen|decision|difference,excuse,separation|Das war eine schwere ___.|That was a difficult decision.
der Unterschied|Unterschiede|difference|signature,decision,similarity|Es gibt einen großen ___ zwischen den beiden.|There is a big difference between the two.
die Mannschaft|Mannschaften|team,crew|match,men,company|Unsere ___ hat gestern gewonnen.|Our team won yesterday.
das Verhältnis|Verhältnisse|relationship,relation,ratio|behaviour,understanding,reason|Ich habe ein gutes ___ zu meinen Kollegen.|I have a good relationship with my colleagues.
das Verständnis|-|understanding,sympathy|agreement,mind,explanation|Vielen Dank für Ihr ___.|Thank you for your understanding.
das Verhalten|-|behaviour,behavior,conduct|relationship,attitude to work,feeling|Sein ___ war nicht in Ordnung.|His behaviour was not acceptable.
der Eindruck|Eindrücke|impression|expression,print,influence|Der erste ___ ist wichtig.|The first impression is important.
der Einfluss|Einflüsse|influence|river,impression,entrance|Werbung hat großen ___ auf Kinder.|Advertising has a great influence on children.
die Werbung|-|advertising,advertisement|application,programme,brand|Im Fernsehen läuft zu viel ___.|There is too much advertising on TV.
die Sendung|Sendungen|programme,show,broadcast|channel,message,recording|Diese ___ sehe ich jede Woche.|I watch this programme every week.
der Beitrag|Beiträge|contribution,article,fee|contract,occupation,amount of time|Jeder kann einen ___ zum Umweltschutz leisten.|Everyone can make a contribution to environmental protection.
die Forschung|-|research|demand,search party,science lesson|Die ___ macht große Fortschritte.|Research is making great progress.
der Fortschritt|Fortschritte|progress|step backwards,future,continuation|Ich sehe bei dir einen großen ___.|I see great progress in you.
das Ziel|Ziele|goal,aim,destination|start,plan of a house,number|Mein ___ ist die B1-Prüfung.|My goal is the B1 exam.
der Erfolg|Erfolge|success|consequence,failure,effort|Ich wünsche dir viel ___!|I wish you lots of success!
die Gelegenheit|Gelegenheiten|opportunity,chance,occasion|location,habit,matter|Das ist eine gute ___, Deutsch zu sprechen.|This is a good opportunity to speak German.
die Möglichkeit|Möglichkeiten|possibility,option|ability,reality,necessity|Es gibt noch eine andere ___.|There is another possibility.
die Gewohnheit|Gewohnheiten|habit|apartment,opportunity,custom duty|Rauchen ist eine schlechte ___.|Smoking is a bad habit.
das Vertrauen|-|trust,confidence|doubt,contract,loyalty card|Ohne ___ gibt es keine Freundschaft.|Without trust there is no friendship.
die Behörde|Behörden|authority,public authority,government office|treatment,company,obstacle|Die ___ ist nur vormittags geöffnet.|The authority is only open in the mornings.
der Antrag|Anträge|application,formal application|order,suit,contract|Sie müssen einen ___ auf Kindergeld stellen.|You have to submit an application for child benefit.|form for a public office
die Genehmigung|Genehmigungen|permit,permission,approval|ban,registration number,agreement in private|Für den Umbau brauchen wir eine ___.|We need a permit for the conversion.
die Steuer|Steuern|tax|salary,steering lock,fee for a course|Auf diese Ware zahlt man eine ___.|You pay a tax on these goods.
die Schulden|ONLY|debts,debt|savings,taxes,faults|Er hat hohe ___ bei der Bank.|He has large debts with the bank.
der Haushalt|Haushalte|household,budget|housekeeper,furniture,home town|Wir teilen uns die Arbeit im ___.|We share the household work.
das Gerät|Geräte|device,appliance|tool box,noise,battery|Das ___ ist leider kaputt.|Unfortunately the device is broken.
die Verbindung|Verbindungen|connection,link|ban,improvement,relationship advice|Die ___ ist schlecht, ich höre dich kaum.|The connection is bad, I can hardly hear you.
die Veranstaltung|Veranstaltungen|event|organiser,exhibition hall,change|Die ___ findet im Rathaus statt.|The event takes place in the town hall.
die Bedingung|Bedingungen|condition,term|service,meaning,education|Ich helfe dir unter einer ___.|I will help you on one condition.`,
  verbs: `
sich bewerben|bewirbt sich|hat beworben|bewarb sich|apply,apply for a job|advertise,introduce oneself,complain|Ich möchte mich bei Ihrer Firma ___.|I would like to apply to your company.|for a job; with sich
sich beschweren|beschwert sich|hat beschwert|beschwerte sich|complain|apologise,describe,worry|Ich möchte mich über den Lärm ___.|I would like to complain about the noise.|with sich
sich entscheiden|entscheidet sich|hat entschieden|entschied sich|decide,make up one's mind|differ,apologise,separate|Ich kann mich nicht ___.|I cannot decide.|with sich
kündigen|kündigt|hat gekündigt|kündigte|give notice,quit,cancel a contract|announce,hire,sign|Sie will ihre Wohnung ___.|She wants to give notice on her flat.|end a contract
unterschreiben|unterschreibt|hat unterschrieben|unterschrieb|sign|describe,distinguish,underline|Bitte hier ___!|Please sign here!
verdienen|verdient|hat verdient|verdiente|earn,deserve|spend,serve,save|In diesem Beruf kann man gut ___.|You can earn well in this profession.
sparen|spart|hat gespart|sparte|save,save money|spend,rescue,park|Wir müssen Energie ___.|We have to save energy.|money or energy
ausgeben|gibt aus|hat ausgegeben|gab aus|spend,spend money|save,give back,publish a law|Ich will nicht so viel Geld ___.|I do not want to spend so much money.|money
vergleichen|vergleicht|hat verglichen|verglich|compare|balance,forgive,equal|Man sollte die Preise ___.|You should compare prices.
verbessern|verbessert|hat verbessert|verbesserte|improve,correct|worsen,connect,change clothes|Ich möchte meine Aussprache ___.|I would like to improve my pronunciation.
verändern|verändert|hat verändert|veränderte|change,alter|prevent,exchange,repeat|Das Internet kann die Welt ___.|The internet can change the world.
entwickeln|entwickelt|hat entwickelt|entwickelte|develop|discover,unpack,decide|Die Firma will eine neue App ___.|The company wants to develop a new app.
erreichen|erreicht|hat erreicht|erreichte|reach,achieve|search,enrich,allow|Du kannst dein Ziel ___.|You can reach your goal.
vermeiden|vermeidet|hat vermieden|vermied|avoid|rent out,announce,miss|Diesen Fehler kann man leicht ___.|This mistake can easily be avoided.
verhindern|verhindert|hat verhindert|verhinderte|prevent|disturb,change,support|Die Polizei konnte den Unfall nicht ___.|The police could not prevent the accident.
behaupten|behauptet|hat behauptet|behauptete|claim,assert,maintain|prove,keep,deny|Das kann jeder ___.|Anyone can claim that.
beweisen|beweist|hat bewiesen|bewies|prove|claim,point to,judge|Kannst du das ___?|Can you prove that?
überzeugen|überzeugt|hat überzeugt|überzeugte|convince,persuade|surprise,exaggerate,testify|Du kannst mich nicht ___.|You cannot convince me.
ablehnen|lehnt ab|hat abgelehnt|lehnte ab|reject,refuse,decline,turn down|accept,lean on,distract|Leider muss ich das Angebot ___.|Unfortunately I have to decline the offer.
annehmen|nimmt an|hat angenommen|nahm an|accept,assume,suppose|refuse,take off,put on|Ich möchte Ihr Angebot gern ___.|I would like to accept your offer.
vereinbaren|vereinbart|hat vereinbart|vereinbarte|arrange,agree on|unite countries,cancel,simplify|Ich möchte einen Termin ___.|I would like to arrange an appointment.
teilnehmen|nimmt teil|hat teilgenommen|nahm teil|take part,participate|divide,take away,share a flat|Möchtest du am Kurs ___?|Would you like to take part in the course?
stattfinden|findet statt|hat stattgefunden|fand statt|take place|find out,permit,stand still|Das Konzert wird im Park ___.|The concert will take place in the park.
gelingen|gelingt|ist gelungen|gelang|succeed,work out|fail,belong,sound good|Der Kuchen wird bestimmt ___.|The cake will surely work out.|something goes well; takes sein
scheitern|scheitert|ist gescheitert|scheiterte|fail|succeed,separate,shout|Der Plan darf nicht ___.|The plan must not fail.|a plan or project
aufwachsen|wächst auf|ist aufgewachsen|wuchs auf|grow up|wake up,bring up,increase|Kinder sollten in Frieden ___.|Children should grow up in peace.
auswandern|wandert aus|ist ausgewandert|wanderte aus|emigrate|hike,immigrate,exchange|Viele Menschen wollen nach Kanada ___.|Many people want to emigrate to Canada.
beantragen|beantragt|hat beantragt|beantragte|apply for|answer,carry,reject|Ich muss ein Visum ___.|I have to apply for a visa.|at a public office; no sich
erledigen|erledigt|hat erledigt|erledigte|get done,take care of,deal with|explain,delay,forget|Das kann ich morgen ___.|I can get that done tomorrow.
verlangen|verlangt|hat verlangt|verlangte|demand,require,ask for|extend,offer,allow|Er darf nicht so viel Geld ___.|He must not demand so much money.
beeinflussen|beeinflusst|hat beeinflusst|beeinflusste|influence,affect|impress,flow into,hinder|Das Wetter kann unsere Laune ___.|The weather can influence our mood.
sich gewöhnen|gewöhnt sich|hat gewöhnt|gewöhnte sich|get used to,get used|win,live,give up|Daran kann man sich ___.|One can get used to that.|with sich and an
trennen|trennt|hat getrennt|trennte|separate|connect,train,meet|Man sollte den Müll ___.|You should separate the rubbish.
lösen|löst|hat gelöst|löste|solve,loosen|delete,read,cause|Wir müssen dieses Problem ___.|We have to solve this problem.`,
  adjectives: `
zuverlässig|reliable|permitted,additional,careless|Unser Babysitter ist sehr ___.|Our babysitter is very reliable.
selbstständig|independent,self-employed|self-confident,permanent,dependent|Sie arbeitet ___ und ohne Hilfe.|She works independently and without help.
ehrgeizig|ambitious|honest,stingy,lazy|Er ist ___ und will Chef werden.|He is ambitious and wants to become the boss.
notwendig|necessary|unnecessary,urgent,handy|Eine Operation ist nicht ___.|An operation is not necessary.
abhängig|dependent,addicted|independent,sloping,available|Der Preis ist von der Größe ___.|The price is dependent on the size.
gemeinsam|together,joint,shared|mean,lonely,separate|Wir kochen heute ___.|We are cooking together today.
öffentlich|public|private,open-minded,official|Die Sitzung ist ___.|The meeting is public.
verschieden|different,various|identical,postponed,mistaken|Die beiden Brüder sind sehr ___.|The two brothers are very different.
aufmerksam|attentive,observant|exhausted,honest,careless|Die Schüler hören ___ zu.|The pupils listen attentively.
enttäuscht|disappointed|surprised,excited,deceived by a trick|Ich bin von dem Film ___.|I am disappointed by the film.
überrascht|surprised|disappointed,tired,overworked|Wir waren über die Nachricht ___.|We were surprised by the news.
vernünftig|sensible,reasonable|unreasonable,well known,guilty|Sei bitte ___!|Please be sensible!
dringend|urgent,urgently|penetrating,rare,calm|Ich brauche ___ deine Hilfe.|I urgently need your help.`,
  others: `
obwohl:conjunction|although,even though,though|because,if,so that|Er geht arbeiten, ___ er krank ist.|He goes to work although he is ill.
damit:conjunction|so that,in order that|because,although,therefore|Ich spreche langsam, ___ du mich verstehst.|I speak slowly so that you understand me.|joins two clauses
sobald:conjunction|as soon as|as long as,although,until|Ich rufe dich an, ___ ich zu Hause bin.|I will call you as soon as I am home.
außerdem:adverb|besides,in addition,moreover|except,nevertheless,outside|Das Hotel ist schön und ___ billig.|The hotel is nice and, in addition, cheap.
allerdings:adverb|however,though|always,altogether,therefore|Die Wohnung ist groß, ___ sehr teuer.|The flat is big, however very expensive.
trotz:preposition|despite,in spite of|because of,instead of,during|Wir gehen ___ des Regens spazieren.|We are going for a walk despite the rain.
wegen:preposition|because of,due to|despite,towards,without|Der Flug fällt ___ des Sturms aus.|The flight is cancelled because of the storm.`,
}

export const B2: StageText = {
  nouns: `
die Auswirkung|Auswirkungen|effect,impact,consequence|cause,selection,export|Der Klimawandel hat eine große ___ auf die Landwirtschaft.|Climate change has a big impact on agriculture.
die Maßnahme|Maßnahmen|measure,step|scale,dimension,attempt|Die Regierung plant eine neue ___.|The government is planning a new measure.|action taken
die Herausforderung|Herausforderungen|challenge|demand for money,publication,support|Die neue Stelle ist eine echte ___.|The new job is a real challenge.
der Zusammenhang|Zusammenhänge|connection,context|cooperation,summary,cohesion of a team|Zwischen Stress und Krankheit besteht ein ___.|There is a connection between stress and illness.|how facts relate
die Aussicht|Aussichten|prospect,view|caution,exhibition,exit|Vom Turm hat man eine schöne ___.|You have a beautiful view from the tower.
die Nachhaltigkeit|-|sustainability|reliability,disadvantage,durability of food|Das Unternehmen legt Wert auf ___.|The company values sustainability.
das Unternehmen|Unternehmen|company,enterprise,business|employee,venture capital,department|Das ___ beschäftigt 300 Menschen.|The company employs 300 people.
der Wettbewerb|Wettbewerbe|competition,contest|application,bet,advertising|Auf dem Markt herrscht starker ___.|There is strong competition in the market.
die Nachfrage|Nachfragen|demand,enquiry|supply,answer,survey|Die ___ nach Bioprodukten steigt.|Demand for organic products is rising.|economics
der Umsatz|Umsätze|turnover,sales,revenue|profit,sentence,expense|Der ___ ist um zehn Prozent gestiegen.|Turnover has risen by ten percent.
der Gewinn|Gewinne|profit,prize,gain|loss,turnover,income tax|Die Firma macht endlich ___.|The company is finally making a profit.
der Verlust|Verluste|loss|profit,pleasure,risk|Der ___ der Arbeitsplätze ist schmerzhaft.|The loss of the jobs is painful.
die Verhandlung|Verhandlungen|negotiation,hearing|treatment,behaviour,connection|Die ___ dauerte bis Mitternacht.|The negotiation lasted until midnight.
der Kompromiss|Kompromisse|compromise|promise,conflict,compliment|Am Ende fanden sie einen ___.|In the end they found a compromise.
die Vereinbarung|Vereinbarungen|agreement,arrangement|association,simplification,refusal|Wir haben eine schriftliche ___.|We have a written agreement.
die Zustimmung|-|approval,consent,agreement|voting,mood,rejection|Ohne Ihre ___ geschieht nichts.|Nothing happens without your consent.
der Widerspruch|Widersprüche|contradiction,objection|resistance,saying,repetition|Das ist ein klarer ___ zu deiner ersten Aussage.|That is a clear contradiction of your first statement.
der Widerstand|Widerstände|resistance,opposition|contradiction,condition,recovery|Gegen das Projekt gibt es starken ___.|There is strong resistance to the project.
das Bewusstsein|-|awareness,consciousness|knowledge of a subject,conscience,self-pity|Das ___ für Umweltschutz wächst.|Awareness of environmental protection is growing.
die Wahrnehmung|Wahrnehmungen|perception|truth,warning,assumption|Unsere ___ ist oft subjektiv.|Our perception is often subjective.
das Vorurteil|Vorurteile|prejudice|judgement of a court,advantage,suggestion|Das ist ein altes ___.|That is an old prejudice.
die Gerechtigkeit|-|justice,fairness|correctness,court,injustice|Sie kämpfen für mehr ___.|They are fighting for more justice.
die Gleichberechtigung|-|equal rights,equality|justification,similarity,balance|Die ___ von Frau und Mann steht im Grundgesetz.|Equal rights for women and men are in the constitution.
der Wohlstand|-|prosperity,affluence,wealth|welfare office,well-being,poverty|Der ___ ist ungleich verteilt.|Prosperity is unevenly distributed.
die Armut|-|poverty|wealth,courage,army|Viele Kinder leben in ___.|Many children live in poverty.
die Bevölkerung|Bevölkerungen|population|folk music,occupation,country|Die ___ wird immer älter.|The population is getting older and older.
die Einwanderung|-|immigration|emigration,introduction,hiking tour|Kanada braucht ___.|Canada needs immigration.
die Entstehung|Entstehungen|origin,emergence,formation|decision,development aid,disfigurement|Die ___ der Stadt ist gut erforscht.|The origin of the city is well researched.
die Erkenntnis|Erkenntnisse|insight,finding,realisation|recognition by others,explanation,ignorance|Das ist eine wichtige ___ der Studie.|That is an important finding of the study.
die Untersuchung|Untersuchungen|examination,investigation,study|search engine,entertainment,support|Die ___ ergab kein klares Bild.|The investigation did not give a clear picture.
der Nachweis|Nachweise|proof,evidence|reference number of a file,instruction,disadvantage|Für die Förderung brauchen Sie einen ___.|You need proof for the funding.
die Annahme|Annahmen|assumption,acceptance|refusal,exception,approach|Diese ___ ist leider falsch.|Unfortunately this assumption is wrong.
die Ausnahme|Ausnahmen|exception|assumption,rule,recording|Heute machen wir eine ___.|Today we will make an exception.
der Aufwand|-|effort,expense|expenditure account,rise,wall|Der ___ lohnt sich nicht.|The effort is not worth it.
die Leistung|Leistungen|performance,achievement,service|management,profit,bar|Seine ___ hat sich verbessert.|His performance has improved.
der Anspruch|Ansprüche|claim,entitlement,demand|speech,offer,expression|Sie haben ___ auf 28 Tage Urlaub.|You are entitled to 28 days of holiday.
die Verpflichtung|Verpflichtungen|obligation,commitment|catering,permission,contract partner|Das ist keine rechtliche ___.|That is not a legal obligation.
die Einschränkung|Einschränkungen|restriction,limitation|extension,cupboard,assessment|Es gibt nur eine ___: das Alter.|There is only one restriction: age.
die Abschaffung|-|abolition|introduction,purchase,departure|Viele fordern die ___ der Gebühr.|Many demand the abolition of the fee.
die Einführung|Einführungen|introduction,launch|abolition,execution,import|Die ___ des Euro war im Jahr 2002.|The introduction of the euro was in 2002.
der Schwerpunkt|Schwerpunkte|focus,main emphasis|difficulty,low point,weight|Der ___ des Kurses liegt auf Grammatik.|The focus of the course is on grammar.
der Hintergrund|Hintergründe|background|foreground,back door,reason for doubt|Im ___ sieht man die Berge.|You can see the mountains in the background.
die Quelle|Quellen|source,spring|torture,river mouth,quote|Woher stammt das? Nennen Sie bitte die ___.|Where does that come from? Please name the source.
die Haltung|Haltungen|attitude,posture,stance|content,stop,household|Seine ___ zu diesem Thema ist klar.|His attitude to this topic is clear.
die Fachkraft|Fachkräfte|skilled worker,specialist|trainee,subject,strength|Wir suchen eine erfahrene ___.|We are looking for an experienced skilled worker.
das Vorgehen|-|approach,procedure,course of action|event,past,intention|Wir müssen das weitere ___ besprechen.|We have to discuss how to proceed.`,
  verbs: `
berücksichtigen|berücksichtigt|hat berücksichtigt|berücksichtigte|take into account,consider|visit,neglect,look back|Man muss alle Faktoren ___.|One has to take all factors into account.
beurteilen|beurteilt|hat beurteilt|beurteilte|judge,assess,evaluate|condemn to prison,share,advise|Das kann ich nicht ___.|I cannot judge that.
bewältigen|bewältigt|hat bewältigt|bewältigte|cope with,overcome,manage|move,approve,fail|Sie konnte die Krise gut ___.|She was able to cope with the crisis well.
verfügen|verfügt|hat verfügt|verfügte|have at one's disposal,have available|follow,lead,refuse|Wir müssen über genug Geld ___.|We must have enough money at our disposal.|with über
verzichten|verzichtet|hat verzichtet|verzichtete|do without,give up,forgo|forgive,delay,insist|Auf Zucker kann ich nicht ___.|I cannot do without sugar.
beitragen|trägt bei|hat beigetragen|trug bei|contribute|apply,distribute,bring along|Jeder kann zum Erfolg ___.|Everyone can contribute to the success.
durchführen|führt durch|hat durchgeführt|führte durch|carry out,conduct|lead away,continue,introduce|Wir wollen eine Umfrage ___.|We want to carry out a survey.
umsetzen|setzt um|hat umgesetzt|setzte um|implement,put into practice|replace,translate,continue|Wir müssen den Plan schnell ___.|We have to implement the plan quickly.
fördern|fördert|hat gefördert|förderte|promote,support,encourage|demand,hinder,transport|Die Stadt will junge Künstler ___.|The city wants to support young artists.
fordern|fordert|hat gefordert|forderte|demand,call for|promote,offer,follow|Die Arbeiter wollen höhere Löhne ___.|The workers want to demand higher wages.
gefährden|gefährdet|hat gefährdet|gefährdete|endanger,jeopardise,put at risk|protect,freeze,accompany|Rauchen kann Ihre Gesundheit ___.|Smoking can endanger your health.
begründen|begründet|hat begründet|begründete|justify,give reasons for|greet,found a city,doubt|Sie müssen Ihre Meinung ___.|You have to give reasons for your opinion.
zustimmen|stimmt zu|hat zugestimmt|stimmte zu|agree,approve,consent|reject,vote against,tune|In diesem Punkt kann ich Ihnen ___.|I can agree with you on this point.
widersprechen|widerspricht|hat widersprochen|widersprach|contradict,object|repeat,resist,agree|Da muss ich dir leider ___.|I am afraid I have to contradict you there.
verursachen|verursacht|hat verursacht|verursachte|cause|try,prevent,examine|Der Sturm kann große Schäden ___.|The storm can cause major damage.
auslösen|löst aus|hat ausgelöst|löste aus|trigger,set off|solve,switch off,cancel|Pollen können eine Allergie ___.|Pollen can trigger an allergy.
abnehmen|nimmt ab|hat abgenommen|nahm ab|decrease,lose weight,decline|increase,accept,put on|Die Zahl der Unfälle wird weiter ___.|The number of accidents will continue to decrease.
zunehmen|nimmt zu|hat zugenommen|nahm zu|increase,gain weight|decrease,close,take part|Die Temperaturen werden weiter ___.|Temperatures will continue to increase.
ersetzen|ersetzt|hat ersetzt|ersetzte|replace,substitute|set up,translate,repair|Roboter können Menschen nicht ganz ___.|Robots cannot fully replace people.
erweitern|erweitert|hat erweitert|erweiterte|expand,extend,broaden|reduce,wait,recover|Ich möchte meinen Wortschatz ___.|I would like to expand my vocabulary.
einschränken|schränkt ein|hat eingeschränkt|schränkte ein|restrict,limit,reduce|expand,lock away,switch on|Wir müssen den Verbrauch ___.|We have to restrict consumption.
vermitteln|vermittelt|hat vermittelt|vermittelte|convey,mediate,arrange|suspect,avoid,rent out|Der Lehrer kann Wissen gut ___.|The teacher can convey knowledge well.
unterscheiden|unterscheidet|hat unterschieden|unterschied|distinguish,differentiate,tell apart|decide,sign,underestimate|Ich kann die Zwillinge nicht ___.|I cannot tell the twins apart.
bestehen|besteht|hat bestanden|bestand|pass,exist,consist|fail,order,stand up|Ich will die Prüfung unbedingt ___.|I really want to pass the exam.
entsprechen|entspricht|hat entsprochen|entsprach|correspond to,match,meet|promise,relax,speak out|Das Produkt muss den Regeln ___.|The product must correspond to the rules.|takes the dative
betonen|betont|hat betont|betonte|emphasise,emphasize,stress|pretend,admit,pave|Ich möchte einen Punkt besonders ___.|I would like to emphasise one point in particular.
erwähnen|erwähnt|hat erwähnt|erwähnte|mention|choose,expect,conceal|Das sollte man auch ___.|That should also be mentioned.
hinweisen|weist hin|hat hingewiesen|wies hin|point out,draw attention to|prove,go there,refuse|Ich möchte Sie auf die Regeln ___.|I would like to draw your attention to the rules.|with auf
voraussetzen|setzt voraus|hat vorausgesetzt|setzte voraus|require,presuppose,take for granted|predict,continue,expose|Diese Stelle wird Erfahrung ___.|This position will require experience.
sich auseinandersetzen|setzt sich auseinander|hat auseinandergesetzt|setzte sich auseinander|deal with,engage with,grapple with|sit apart,separate,agree|Mit dieser Frage muss man sich ___.|One has to engage with this question.|in depth; with sich and mit
überwinden|überwindet|hat überwunden|überwand|overcome|monitor,surprise,transfer|Du kannst deine Angst ___.|You can overcome your fear.
verdrängen|verdrängt|hat verdrängt|verdrängte|displace,suppress,push out|prolong,twist,earn|Große Ketten können kleine Läden ___.|Large chains can push out small shops.
anpassen|passt an|hat angepasst|passte an|adapt,adjust|watch out,try on,match a colour|Wir müssen den Plan ___.|We have to adjust the plan.
nachvollziehen|vollzieht nach|hat nachvollzogen|vollzog nach|comprehend,follow|carry out,imitate,look up|Deine Entscheidung kann ich gut ___.|I can understand your decision well.|understand someone's reasons`,
  adjectives: `
nachhaltig|sustainable,lasting|subsequent,careless,durable|Wir wollen ___ leben.|We want to live sustainably.
umstritten|controversial,disputed|quarrelsome,undisputed,popular|Das Gesetz ist sehr ___.|The law is very controversial.
angemessen|appropriate,adequate,reasonable|measured,excessive,pleasant|Ich finde den Preis ___.|I find the price reasonable.
erheblich|considerable,significant,considerably|slight,cheerful,available|Die Kosten sind ___ gestiegen.|The costs have risen considerably.
wesentlich|essential,fundamental,considerably|unimportant,western,annual|Das ist ___ besser als vorher.|That is considerably better than before.
ausreichend|sufficient,enough,sufficiently|insufficient,extensive,excellent|Die Informationen sind nicht ___.|The information is not sufficient.
eindeutig|clear,unambiguous,clearly|ambiguous,unique,one-sided|Das Ergebnis ist ___.|The result is clear.
voreilig|hasty,rash,premature|careful,punctual,biased|Dein Urteil war ___.|Your judgement was hasty.
offensichtlich|obvious,evident,obviously|hidden,offensive,official|Der Fehler ist doch ___.|The mistake is obvious.
unabhängig|independent|dependent,unusual,insecure|Seit 1960 ist das Land ___.|The country has been independent since 1960.
glaubwürdig|credible,believable|religious,unreliable,worthy of praise|Seine Geschichte klingt ___.|His story sounds credible.
vielfältig|diverse,varied|uniform,frequent,careful|Das Angebot ist sehr ___.|The range on offer is very diverse.
überflüssig|superfluous,unnecessary|liquid,necessary,overcrowded|Dieser Kommentar war ___.|This comment was superfluous.`,
  others: `
dennoch:adverb|nevertheless,yet,still|therefore,thereby,recently|Die Aufgabe war schwer, ___ hat sie es geschafft.|The task was hard, nevertheless she managed it.|formal
folglich:adverb|consequently,as a result|nevertheless,following page,perhaps|Der Umsatz sinkt, ___ müssen wir sparen.|Turnover is falling, consequently we have to save.
hingegen:adverb|on the other hand,in contrast,whereas|there,therefore,also|Er liebt die Stadt, sie ___ mag das Land.|He loves the city; she, on the other hand, likes the countryside.
sofern:conjunction|provided that,if,as long as|so far away,although,since|Ich komme mit, ___ ich Zeit habe.|I will come along, provided that I have time.
indem:conjunction|by,by doing|in which,although,after|Man lernt eine Sprache, ___ man sie spricht.|You learn a language by speaking it.|shows how something is done
aufgrund:preposition|due to,on account of,because of|despite,based in,instead of|Das Spiel fällt ___ des Wetters aus.|The match is cancelled due to the weather.|formal
hinsichtlich:preposition|with regard to,regarding,concerning|behind,despite,towards|Es gibt Fragen ___ der Kosten.|There are questions regarding the costs.|formal`,
}
