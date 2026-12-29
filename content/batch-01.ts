import type { Cloze, Forms } from '../src/engine/types.ts'
import type { RuleKey } from './rules.ts'

/** Editorial source for batch 1. AI-drafted; every row needs a German-language reviewer. */
export interface Row {
  pos: 'noun' | 'verb' | 'adjective' | 'adverb' | 'preposition' | 'conjunction' | 'pronoun'
  de: string
  forms: Forms
  meaning: string
  /** English prompt that singles this word out. */
  clue: string
  en: string[]
  wrong: [string, string, string]
  gap: [de: string, en: string, accepted?: string[]]
  ex: [de: string, en: string]
  rule: RuleKey
  usage?: Cloze[]
}

type Tail = [meaning: string, clue: string, en: string[], wrong: Row['wrong'], gap: Row['gap'], ex: Row['ex'], rule: RuleKey]
const tail = ([meaning, clue, en, wrong, gap, ex, rule]: Tail) => ({ meaning, clue, en, wrong, gap, ex, rule })

/** plural: text = ordinary, null = none, 'ONLY' = plural-only */
const n = (article: 'der' | 'die' | 'das', de: string, plural: string | null, ...t: Tail): Row => ({
  pos: 'noun', de, ...tail(t),
  forms: plural === 'ONLY' ? { article: null, plural: null, pluralApplicability: 'plural_only' }
    : { article, plural, pluralApplicability: plural ? 'ordinary' : 'none' },
})
const v = (de: string, du: string, er: string, participle: string | null, auxiliary: 'haben' | 'sein' | null, preteritum: string, ...t: Tail): Row => ({
  pos: 'verb', de, ...tail(t),
  forms: { presentDu: du, presentEr: er, participle, auxiliary, preteritum, separable: de === 'aufstehen', reflexive: false },
})
const a = (de: string, comparative: string | null, superlative: string | null, ...t: Tail): Row => ({
  pos: 'adjective', de, forms: { comparative, superlative }, ...tail(t),
})
const o = (pos: Row['pos'], de: string, governs: Forms['governs'], usage: Cloze[], ...t: Tail): Row => ({
  pos, de, forms: governs ? { governs } : {}, usage, ...tail(t),
})
const u = (de: string, en: string, ...accepted: string[]): Cloze => ({ de, en, accepted })

export const nouns: Row[] = [
  n('der', 'Name', 'Namen', 'name', 'name', ['name'], ['number', 'address', 'language'], ['Mein ___ ist Anna.', 'My name is Anna.'], ['Wie ist Ihr Name?', 'What is your name?'], 'n_noun'),
  n('die', 'Frau', 'Frauen', 'woman; wife', 'woman (also: wife, Mrs)', ['woman', 'wife', 'Mrs', 'Ms'], ['girl', 'daughter', 'aunt'], ['Die ___ heißt Maria.', 'The woman is called Maria.'], ['Meine Frau arbeitet heute.', 'My wife is working today.'], 'female_person'),
  n('der', 'Mann', 'Männer', 'man; husband', 'man (also: husband)', ['man', 'husband'], ['boy', 'uncle', 'son'], ['Der ___ liest ein Buch.', 'The man is reading a book.'], ['Der Mann dort ist mein Lehrer.', 'The man over there is my teacher.'], 'male_person'),
  n('das', 'Kind', 'Kinder', 'child', 'child', ['child', 'kid'], ['brother', 'parent', 'friend'], ['Das ___ spielt im Garten.', 'The child is playing in the garden.'], ['Wir haben ein Kind.', 'We have one child.'], 'gender_fact'),
  n('der', 'Vater', 'Väter', 'father', 'father', ['father', 'dad'], ['brother', 'uncle', 'grandfather'], ['Mein ___ kocht sehr gut.', 'My father cooks very well.'], ['Mein Vater kommt aus Hamburg.', 'My father comes from Hamburg.'], 'male_person'),
  n('die', 'Mutter', 'Mütter', 'mother', 'mother', ['mother', 'mum', 'mom'], ['sister', 'aunt', 'grandmother'], ['Meine ___ ist Ärztin.', 'My mother is a doctor.'], ['Ich rufe meine Mutter an.', 'I am calling my mother.'], 'female_person'),
  n('der', 'Bruder', 'Brüder', 'brother', 'brother', ['brother'], ['cousin', 'father', 'son'], ['Mein ___ ist älter als ich.', 'My brother is older than me.'], ['Hast du einen Bruder?', 'Do you have a brother?'], 'male_person'),
  n('die', 'Schwester', 'Schwestern', 'sister', 'sister', ['sister'], ['daughter', 'mother', 'cousin'], ['Meine ___ studiert in Köln.', 'My sister studies in Cologne.'], ['Sie hat zwei Schwestern.', 'She has two sisters.'], 'female_person'),
  n('die', 'Eltern', 'ONLY', 'parents', 'parents', ['parents'], ['children', 'siblings', 'relatives'], ['Meine ___ wohnen in Bonn.', 'My parents live in Bonn.'], ['Ich besuche meine Eltern am Sonntag.', 'I am visiting my parents on Sunday.'], 'plural_only'),
  n('der', 'Sohn', 'Söhne', 'son', 'son', ['son'], ['brother', 'nephew', 'father'], ['Ihr ___ ist drei Jahre alt.', 'Her son is three years old.'], ['Unser Sohn geht in die Schule.', 'Our son goes to school.'], 'male_person'),
  n('die', 'Tochter', 'Töchter', 'daughter', 'daughter', ['daughter'], ['sister', 'niece', 'mother'], ['Seine ___ lernt Englisch.', 'His daughter is learning English.'], ['Meine Tochter heißt Lena.', 'My daughter is called Lena.'], 'female_person'),
  n('die', 'Familie', 'Familien', 'family', 'family', ['family'], ['group', 'neighbour', 'friendship'], ['Meine ___ ist sehr groß.', 'My family is very big.'], ['Am Sonntag isst die ganze Familie zusammen.', 'On Sunday the whole family eats together.'], 'e_fem'),
  n('der', 'Freund', 'Freunde', 'friend (male); boyfriend', 'friend (male)', ['friend', 'boyfriend', 'male friend'], ['neighbour', 'colleague', 'guest'], ['Tom ist mein bester ___.', 'Tom is my best friend.'], ['Ein Freund hilft mir beim Umzug.', 'A friend is helping me move.'], 'male_person'),
  n('die', 'Freundin', 'Freundinnen', 'friend (female); girlfriend', 'friend (female)', ['friend', 'girlfriend', 'female friend'], ['colleague', 'neighbour', 'student'], ['Lisa ist meine beste ___.', 'Lisa is my best friend.'], ['Ich gehe mit meiner Freundin ins Kino.', 'I am going to the cinema with my friend.'], 'in_suffix'),
  n('die', 'Leute', 'ONLY', 'people', 'people (a group, everyday word)', ['people'], ['children', 'parents', 'countries'], ['Hier sind heute viele ___.', 'There are many people here today.'], ['Die Leute warten auf den Bus.', 'The people are waiting for the bus.'], 'plural_only'),
  n('der', 'Mensch', 'Menschen', 'human being; person', 'human being, person', ['human', 'person', 'human being'], ['animal', 'crowd', 'name'], ['Jeder ___ macht Fehler.', 'Every person makes mistakes.'], ['Er ist ein ruhiger Mensch.', 'He is a calm person.'], 'n_noun'),
  n('der', 'Lehrer', 'Lehrer', 'teacher (male)', 'teacher (male)', ['teacher', 'male teacher'], ['student', 'doctor', 'waiter'], ['Mein ___ heißt Herr Klein.', 'My teacher is called Mr Klein.'], ['Der Lehrer erklärt die Aufgabe.', 'The teacher explains the task.'], 'male_person'),
  n('die', 'Lehrerin', 'Lehrerinnen', 'teacher (female)', 'teacher (female)', ['teacher', 'female teacher'], ['student', 'doctor', 'saleswoman'], ['Unsere ___ heißt Frau Klein.', 'Our teacher is called Ms Klein.'], ['Die Lehrerin stellt eine Frage.', 'The teacher asks a question.'], 'in_suffix'),
  n('der', 'Student', 'Studenten', 'university student (male)', 'university student (male)', ['student', 'university student', 'male student'], ['teacher', 'visitor', 'employee'], ['Er ist ___ an der Universität.', 'He is a student at the university.'], ['Der Student lernt für eine Prüfung.', 'The student is studying for an exam.'], 'n_noun'),
  n('der', 'Arzt', 'Ärzte', 'doctor (male)', 'doctor, physician (male)', ['doctor', 'physician', 'male doctor'], ['nurse', 'teacher', 'cook'], ['Der ___ untersucht das Kind.', 'The doctor examines the child.'], ['Ich habe einen Termin beim Arzt.', 'I have an appointment with the doctor.'], 'male_person'),
  n('der', 'Beruf', 'Berufe', 'profession; occupation', 'profession, occupation', ['profession', 'occupation', 'job'], ['hobby', 'holiday', 'company'], ['Was sind Sie von ___?', 'What is your profession?'], ['Lehrer ist ein interessanter Beruf.', 'Teaching is an interesting profession.'], 'gender_fact'),
  n('die', 'Arbeit', 'Arbeiten', 'work; job', 'work, job (noun)', ['work', 'job'], ['break', 'office', 'holiday'], ['Ich gehe jetzt zur ___.', 'I am going to work now.'], ['Die Arbeit macht mir Spaß.', 'I enjoy the work.'], 'gender_fact'),
  n('die', 'Sprache', 'Sprachen', 'language', 'language', ['language'], ['word', 'country', 'question'], ['Deutsch ist eine schöne ___.', 'German is a beautiful language.'], ['Welche Sprachen sprechen Sie?', 'Which languages do you speak?'], 'e_fem'),
  n('das', 'Land', 'Länder', 'country', 'country', ['country', 'land'], ['city', 'language', 'street'], ['Aus welchem ___ kommst du?', 'Which country do you come from?'], ['Italien ist ein schönes Land.', 'Italy is a beautiful country.'], 'gender_fact'),
  n('die', 'Stadt', 'Städte', 'city; town', 'city, town', ['city', 'town'], ['village', 'country', 'house'], ['Berlin ist eine große ___.', 'Berlin is a big city.'], ['Ich wohne in einer kleinen Stadt.', 'I live in a small town.'], 'gender_fact'),
  n('die', 'Straße', 'Straßen', 'street; road', 'street, road', ['street', 'road'], ['square', 'house', 'bridge'], ['Die ___ ist sehr laut.', 'The street is very noisy.'], ['In welcher Straße wohnst du?', 'Which street do you live in?'], 'e_fem'),
  n('die', 'Adresse', 'Adressen', 'address', 'address', ['address'], ['name', 'letter', 'number'], ['Wie ist Ihre ___?', 'What is your address?'], ['Schreiben Sie bitte Ihre Adresse hier.', 'Please write your address here.'], 'e_fem'),
  n('die', 'Nummer', 'Nummern', 'number (phone, house, room)', 'number (phone, house, room)', ['number'], ['name', 'page', 'address'], ['Meine ___ ist 0151 234.', 'My number is 0151 234.'], ['Können Sie mir Ihre Nummer geben?', 'Can you give me your number?'], 'gender_fact'),
  n('das', 'Telefon', 'Telefone', 'telephone', 'telephone', ['telephone', 'phone'], ['computer', 'letter', 'television'], ['Das ___ klingelt.', 'The telephone is ringing.'], ['Das Telefon steht auf dem Tisch.', 'The telephone is on the table.'], 'gender_fact'),
  n('das', 'Haus', 'Häuser', 'house', 'house', ['house', 'building'], ['flat', 'room', 'garden'], ['Das ___ hat einen Garten.', 'The house has a garden.'], ['Sie kaufen ein altes Haus.', 'They are buying an old house.'], 'gender_fact'),
  n('die', 'Wohnung', 'Wohnungen', 'flat; apartment', 'flat, apartment', ['flat', 'apartment'], ['house', 'room', 'balcony'], ['Meine ___ hat zwei Zimmer.', 'My flat has two rooms.'], ['Wir suchen eine Wohnung in Erlangen.', 'We are looking for a flat in Erlangen.'], 'ung_fem'),
  n('das', 'Zimmer', 'Zimmer', 'room', 'room (in a home or hotel)', ['room'], ['kitchen', 'flat', 'door'], ['Das ___ ist hell und ruhig.', 'The room is bright and quiet.'], ['Mein Zimmer ist im zweiten Stock.', 'My room is on the second floor.'], 'gender_fact'),
  n('der', 'Tag', 'Tage', 'day', 'day', ['day'], ['week', 'hour', 'night'], ['Heute ist ein schöner ___.', 'Today is a beautiful day.'], ['Ich lerne jeden Tag Deutsch.', 'I learn German every day.'], 'time_masc'),
  n('die', 'Woche', 'Wochen', 'week', 'week', ['week'], ['month', 'day', 'weekend'], ['Eine ___ hat sieben Tage.', 'A week has seven days.'], ['Nächste Woche habe ich frei.', 'I am off next week.'], 'e_fem'),
  n('der', 'Monat', 'Monate', 'month', 'month', ['month'], ['year', 'week', 'season'], ['Der Mai ist mein liebster ___.', 'May is my favourite month.'], ['Der Kurs dauert einen Monat.', 'The course lasts one month.'], 'time_masc'),
  n('das', 'Jahr', 'Jahre', 'year', 'year', ['year'], ['month', 'century', 'day'], ['Das neue ___ beginnt im Januar.', 'The new year begins in January.'], ['Sie ist dreißig Jahre alt.', 'She is thirty years old.'], 'gender_fact'),
  n('die', 'Uhr', 'Uhren', 'clock; watch', 'clock, watch', ['clock', 'watch'], ['hour', 'phone', 'minute'], ['Die ___ an der Wand ist kaputt.', 'The clock on the wall is broken.'], ['Ich trage eine neue Uhr.', 'I am wearing a new watch.'], 'gender_fact'),
  n('die', 'Zeit', 'Zeiten', 'time', 'time (general)', ['time'], ['clock', 'date', 'hour'], ['Hast du heute ___?', 'Do you have time today?'], ['Ich habe leider keine Zeit.', 'Unfortunately I have no time.'], 'gender_fact'),
  n('der', 'Morgen', 'Morgen', 'morning', 'morning', ['morning'], ['evening', 'noon', 'night'], ['Es ist ein kalter ___.', 'It is a cold morning.'], ['Jeden Morgen trinke ich Kaffee.', 'I drink coffee every morning.'], 'time_masc'),
  n('der', 'Abend', 'Abende', 'evening', 'evening', ['evening'], ['morning', 'afternoon', 'weekend'], ['Guten ___, Frau Klein!', 'Good evening, Ms Klein!'], ['Am Abend sehe ich fern.', 'I watch TV in the evening.'], 'time_masc'),
  n('die', 'Frage', 'Fragen', 'question', 'question', ['question'], ['answer', 'sentence', 'word'], ['Ich habe eine ___.', 'I have a question.'], ['Die Frage ist nicht leicht.', 'The question is not easy.'], 'e_fem'),
  n('die', 'Antwort', 'Antworten', 'answer', 'answer (noun)', ['answer', 'reply'], ['question', 'letter', 'mistake'], ['Das ist die richtige ___.', 'That is the correct answer.'], ['Ich warte auf eine Antwort.', 'I am waiting for an answer.'], 'gender_fact'),
  n('das', 'Wort', 'Wörter', 'word (single word)', 'word (single word)', ['word', 'single word'], ['sentence', 'letter', 'language'], ['Dieses ___ kenne ich nicht.', 'I do not know this word.'], ['Ich lerne heute zehn neue Wörter.', 'I am learning ten new words today.'], 'gender_fact'),
  n('das', 'Buch', 'Bücher', 'book', 'book', ['book'], ['newspaper', 'page', 'letter'], ['Ich lese ein spannendes ___.', 'I am reading an exciting book.'], ['Das Buch liegt auf dem Tisch.', 'The book is on the table.'], 'gender_fact'),
  n('der', 'Kurs', 'Kurse', 'course; class', 'course, class (lessons)', ['course', 'class'], ['exam', 'school', 'break'], ['Der ___ beginnt um neun Uhr.', 'The course begins at nine o’clock.'], ['Ich mache einen Kurs an der Volkshochschule.', 'I am taking a course at the adult education centre.'], 'gender_fact'),
  n('die', 'Schule', 'Schulen', 'school', 'school', ['school'], ['university', 'office', 'course'], ['Die ___ beginnt um acht Uhr.', 'School begins at eight o’clock.'], ['Meine Kinder gehen gern in die Schule.', 'My children like going to school.'], 'e_fem'),
  n('das', 'Geld', null, 'money', 'money', ['money'], ['bank', 'price', 'wallet'], ['Ich habe kein ___ dabei.', 'I have no money with me.'], ['Das kostet viel Geld.', 'That costs a lot of money.'], 'no_plural'),
  n('der', 'Geburtstag', 'Geburtstage', 'birthday', 'birthday', ['birthday'], ['holiday', 'wedding', 'party'], ['Alles Gute zum ___!', 'Happy birthday!'], ['Mein Geburtstag ist im Mai.', 'My birthday is in May.'], 'time_masc'),
  n('der', 'Tisch', 'Tische', 'table', 'table (furniture)', ['table', 'desk'], ['chair', 'lamp', 'cupboard'], ['Der ___ ist aus Holz.', 'The table is made of wood.'], ['Wir sitzen am Tisch.', 'We are sitting at the table.'], 'gender_fact'),
  n('die', 'Tür', 'Türen', 'door', 'door', ['door'], ['window', 'key', 'wall'], ['Bitte mach die ___ zu!', 'Please close the door!'], ['Die Tür ist offen.', 'The door is open.'], 'gender_fact'),
]

export const verbs: Row[] = [
  v('sein', 'bist', 'ist', 'gewesen', 'sein', 'war', 'to be', 'to be', ['be'], ['to have', 'to become', 'to stay'], ['Ich möchte jetzt zu Hause ___.', 'I would like to be at home now.'], ['Ich bin müde.', 'I am tired.'], 'irregular'),
  v('haben', 'hast', 'hat', 'gehabt', 'haben', 'hatte', 'to have', 'to have', ['have'], ['to be', 'to need', 'to give'], ['Ich möchte einen Hund ___.', 'I would like to have a dog.'], ['Ich habe heute Zeit.', 'I have time today.'], 'irregular'),
  v('werden', 'wirst', 'wird', 'geworden', 'sein', 'wurde', 'to become', 'to become', ['become', 'get'], ['to be', 'to stay', 'to begin'], ['Sie möchte Ärztin ___.', 'She would like to become a doctor.'], ['Im Winter wird es früh dunkel.', 'It gets dark early in winter.'], 'irregular'),
  v('heißen', 'heißt', 'heißt', 'geheißen', 'haben', 'hieß', 'to be called', 'to be called (a name)', ['be called', 'be named'], ['to call by phone', 'to know', 'to spell'], ['Wie soll das Baby ___?', 'What should the baby be called?'], ['Ich heiße Maria.', 'My name is Maria.'], 'strong'),
  v('kommen', 'kommst', 'kommt', 'gekommen', 'sein', 'kam', 'to come', 'to come', ['come'], ['to go', 'to stay', 'to bring'], ['Kannst du heute zu mir ___?', 'Can you come to my place today?'], ['Sie kommt aus Spanien.', 'She comes from Spain.'], 'sein_move'),
  v('gehen', 'gehst', 'geht', 'gegangen', 'sein', 'ging', 'to go', 'to go (on foot)', ['go', 'walk'], ['to stand', 'to come', 'to drive'], ['Ich muss jetzt nach Hause ___.', 'I have to go home now.'], ['Wir gehen heute ins Kino.', 'We are going to the cinema today.'], 'sein_move'),
  v('wohnen', 'wohnst', 'wohnt', 'gewohnt', 'haben', 'wohnte', 'to live (in a place)', 'to live, to reside (at an address)', ['live', 'reside'], ['to be alive', 'to travel', 'to visit'], ['Sie möchte in der Stadt ___.', 'She would like to live in the city.', ['wohnen', 'leben']], ['Ich wohne in Erlangen.', 'I live in Erlangen.'], 'regular'),
  v('leben', 'lebst', 'lebt', 'gelebt', 'haben', 'lebte', 'to live; to be alive', 'to live, to be alive', ['live', 'be alive'], ['to love', 'to rent', 'to stay'], ['Ohne Wasser kann man nicht ___.', 'You cannot live without water.'], ['Meine Großmutter lebt noch.', 'My grandmother is still alive.'], 'regular'),
  v('arbeiten', 'arbeitest', 'arbeitet', 'gearbeitet', 'haben', 'arbeitete', 'to work', 'to work', ['work'], ['to learn', 'to rest', 'to make'], ['Am Samstag muss ich ___.', 'I have to work on Saturday.'], ['Er arbeitet in einem Büro.', 'He works in an office.'], 'regular'),
  v('lernen', 'lernst', 'lernt', 'gelernt', 'haben', 'lernte', 'to learn; to study', 'to learn, to study (for a test)', ['learn', 'study'], ['to teach', 'to read', 'to know'], ['Ich will besser Deutsch ___.', 'I want to learn German better.'], ['Wir lernen zusammen Deutsch.', 'We are learning German together.'], 'regular'),
  v('sprechen', 'sprichst', 'spricht', 'gesprochen', 'haben', 'sprach', 'to speak', 'to speak (a language, with someone)', ['speak', 'talk'], ['to say', 'to ask', 'to listen'], ['Kann ich bitte mit Herrn Klein ___?', 'Can I speak to Mr Klein, please?', ['sprechen', 'reden']], ['Er spricht sehr schnell.', 'He speaks very fast.'], 'strong_i'),
  v('verstehen', 'verstehst', 'versteht', 'verstanden', 'haben', 'verstand', 'to understand', 'to understand', ['understand'], ['to stand', 'to explain', 'to hear'], ['Ich kann dich nicht ___.', 'I cannot understand you.'], ['Verstehst du die Frage?', 'Do you understand the question?'], 'inseparable'),
  v('machen', 'machst', 'macht', 'gemacht', 'haben', 'machte', 'to make; to do', 'to make (also: to do)', ['make', 'do'], ['to give', 'to use', 'to take'], ['Was willst du heute ___?', 'What do you want to do today?', ['machen', 'tun']], ['Ich mache das Frühstück.', 'I am making breakfast.'], 'regular'),
  v('sagen', 'sagst', 'sagt', 'gesagt', 'haben', 'sagte', 'to say', 'to say', ['say', 'tell'], ['to ask', 'to speak', 'to sing'], ['Können Sie das noch einmal ___?', 'Can you say that again?'], ['Sie sagt immer die Wahrheit.', 'She always tells the truth.'], 'regular'),
  v('fragen', 'fragst', 'fragt', 'gefragt', 'haben', 'fragte', 'to ask', 'to ask (a question)', ['ask'], ['to answer', 'to order', 'to look for'], ['Darf ich dich etwas ___?', 'May I ask you something?'], ['Ich frage den Lehrer.', 'I am asking the teacher.'], 'regular'),
  v('antworten', 'antwortest', 'antwortet', 'geantwortet', 'haben', 'antwortete', 'to answer', 'to answer (someone)', ['answer', 'reply'], ['to ask', 'to call', 'to repeat'], ['Du musst ihm heute ___.', 'You have to answer him today.'], ['Sie antwortet mir nicht.', 'She does not answer me.'], 'regular'),
  v('lesen', 'liest', 'liest', 'gelesen', 'haben', 'las', 'to read', 'to read', ['read'], ['to write', 'to let', 'to count'], ['Ich möchte dieses Buch ___.', 'I would like to read this book.'], ['Er liest jeden Tag die Zeitung.', 'He reads the newspaper every day.'], 'strong_i'),
  v('schreiben', 'schreibst', 'schreibt', 'geschrieben', 'haben', 'schrieb', 'to write', 'to write', ['write'], ['to read', 'to draw', 'to send'], ['Ich muss eine E-Mail ___.', 'I have to write an email.'], ['Sie schreibt einen Brief.', 'She is writing a letter.'], 'strong'),
  v('hören', 'hörst', 'hört', 'gehört', 'haben', 'hörte', 'to hear; to listen to', 'to hear', ['hear', 'listen', 'listen to'], ['to see', 'to stop', 'to belong'], ['Kannst du mich gut ___?', 'Can you hear me well?'], ['Ich höre gern Musik.', 'I like listening to music.'], 'regular'),
  v('sehen', 'siehst', 'sieht', 'gesehen', 'haben', 'sah', 'to see', 'to see', ['see'], ['to show', 'to hear', 'to look for'], ['Von hier kann man das Meer ___.', 'You can see the sea from here.'], ['Siehst du den Bus?', 'Do you see the bus?'], 'strong_i'),
  v('finden', 'findest', 'findet', 'gefunden', 'haben', 'fand', 'to find', 'to find', ['find'], ['to lose', 'to look for', 'to buy'], ['Ich kann meinen Schlüssel nicht ___.', 'I cannot find my key.'], ['Wie findest du die Stadt?', 'What do you think of the city?'], 'strong'),
  v('brauchen', 'brauchst', 'braucht', 'gebraucht', 'haben', 'brauchte', 'to need', 'to need', ['need'], ['to use up', 'to want', 'to have'], ['Du wirst einen warmen Mantel ___.', 'You will need a warm coat.'], ['Ich brauche eine Pause.', 'I need a break.'], 'regular'),
  v('geben', 'gibst', 'gibt', 'gegeben', 'haben', 'gab', 'to give', 'to give', ['give'], ['to take', 'to go', 'to get'], ['Kannst du mir das Salz ___?', 'Can you give me the salt?'], ['Er gibt mir das Buch.', 'He gives me the book.'], 'strong_i'),
  v('nehmen', 'nimmst', 'nimmt', 'genommen', 'haben', 'nahm', 'to take', 'to take', ['take'], ['to give', 'to bring', 'to name'], ['Wir können den Bus ___.', 'We can take the bus.'], ['Ich nehme einen Kaffee.', 'I will take a coffee.'], 'strong_i'),
  v('können', 'kannst', 'kann', null, null, 'konnte', 'can; to be able to', 'can, to be able to', ['can', 'be able to', 'be able'], ['must', 'to want to', 'to know (a person)'], ['Er muss gut Englisch ___.', 'He has to be able to speak English well.'], ['Ich kann gut kochen.', 'I can cook well.'], 'modal'),
  v('müssen', 'musst', 'muss', null, null, 'musste', 'must; to have to', 'must, to have to', ['must', 'have to'], ['may', 'can', 'to want to'], ['Du wirst lange warten ___.', 'You will have to wait a long time.'], ['Wir müssen heute lernen.', 'We have to study today.'], 'modal'),
  v('wollen', 'willst', 'will', null, null, 'wollte', 'to want (to)', 'to want (to)', ['want', 'want to'], ['will (future)', 'should', 'to like'], ['Das kann er nicht ernsthaft ___.', 'He cannot seriously want that.'], ['Sie will Deutsch lernen.', 'She wants to learn German.'], 'modal'),
  v('mögen', 'magst', 'mag', null, null, 'mochte', 'to like', 'to like (a person or thing)', ['like'], ['to want', 'to be allowed to', 'to need'], ['Man muss ihn einfach ___.', 'You simply have to like him.'], ['Ich mag Schokolade.', 'I like chocolate.'], 'modal'),
  v('aufstehen', 'stehst auf', 'steht auf', 'aufgestanden', 'sein', 'stand auf', 'to get up', 'to get up (out of bed)', ['get up', 'stand up'], ['to wake someone', 'to go to bed', 'to stop'], ['Morgen muss ich früh ___.', 'I have to get up early tomorrow.'], ['Ich stehe um sieben Uhr auf.', 'I get up at seven o’clock.'], 'separable'),
  v('helfen', 'hilfst', 'hilft', 'geholfen', 'haben', 'half', 'to help', 'to help', ['help'], ['to thank', 'to have', 'to hold'], ['Kannst du mir bitte ___?', 'Can you help me, please?'], ['Er hilft seiner Mutter.', 'He helps his mother.'], 'dative_verb'),
]

export const adjectives: Row[] = [
  a('gut', 'besser', 'besten', 'good', 'good', ['good', 'well'], ['bad', 'big', 'kind'], ['Das Essen ist sehr ___.', 'The food is very good.'], ['Das ist eine gute Idee.', 'That is a good idea.'], 'adj_irregular'),
  a('neu', 'neuer', 'neuesten', 'new', 'new', ['new'], ['nine', 'old', 'clean'], ['Mein Fahrrad ist ganz ___.', 'My bicycle is brand new.'], ['Wir haben eine neue Lehrerin.', 'We have a new teacher.'], 'adj_regular'),
  a('alt', 'älter', 'ältesten', 'old', 'old', ['old'], ['young', 'cold', 'tall'], ['Wie ___ bist du?', 'How old are you?'], ['Das Haus ist sehr alt.', 'The house is very old.'], 'adj_umlaut'),
  a('jung', 'jünger', 'jüngsten', 'young', 'young', ['young'], ['old', 'new', 'small'], ['Sie ist noch sehr ___.', 'She is still very young.'], ['Der junge Mann studiert Medizin.', 'The young man studies medicine.'], 'adj_umlaut'),
  a('groß', 'größer', 'größten', 'big; tall', 'big, tall', ['big', 'tall', 'large'], ['small', 'long', 'fat'], ['Mein Bruder ist 1,90 m ___.', 'My brother is 1.90 m tall.'], ['Sie haben einen großen Garten.', 'They have a big garden.'], 'adj_umlaut'),
  a('klein', 'kleiner', 'kleinsten', 'small; short', 'small', ['small', 'little', 'short'], ['big', 'clean', 'young'], ['Das Zimmer ist leider sehr ___.', 'Unfortunately the room is very small.'], ['Sie wohnt in einem kleinen Dorf.', 'She lives in a small village.'], 'adj_regular'),
  a('schön', 'schöner', 'schönsten', 'beautiful; nice', 'beautiful, nice', ['beautiful', 'nice', 'lovely'], ['already', 'ugly', 'fast'], ['Das Wetter ist heute ___.', 'The weather is beautiful today.'], ['Das ist ein schönes Foto.', 'That is a beautiful photo.'], 'adj_regular'),
  a('schlecht', 'schlechter', 'schlechtesten', 'bad', 'bad', ['bad', 'poor'], ['good', 'simple', 'slow'], ['Das Wetter ist heute ___.', 'The weather is bad today.'], ['Ich habe heute schlecht geschlafen.', 'I slept badly last night.'], 'adj_regular'),
  a('müde', 'müder', 'müdesten', 'tired', 'tired', ['tired', 'sleepy'], ['sick', 'hungry', 'lazy'], ['Ich gehe ins Bett, ich bin ___.', 'I am going to bed, I am tired.'], ['Nach der Arbeit bin ich immer müde.', 'I am always tired after work.'], 'adj_regular'),
  a('wichtig', 'wichtiger', 'wichtigsten', 'important', 'important', ['important'], ['correct', 'heavy', 'busy'], ['Diese Prüfung ist sehr ___.', 'This exam is very important.'], ['Das ist ein wichtiger Termin.', 'That is an important appointment.'], 'adj_regular'),
  a('richtig', null, null, 'correct; right', 'correct, right (not wrong)', ['correct', 'right'], ['wrong', 'important', 'straight'], ['Deine Antwort ist ___.', 'Your answer is correct.', ['richtig', 'korrekt']], ['Ist das die richtige Adresse?', 'Is that the correct address?'], 'adj_no_comparison'),
  a('verheiratet', null, null, 'married', 'married', ['married'], ['single', 'divorced', 'related'], ['Sind Sie ledig oder ___?', 'Are you single or married?'], ['Meine Schwester ist verheiratet.', 'My sister is married.'], 'adj_no_comparison'),
]

export const others: Row[] = [
  o('preposition', 'mit', 'dative', [u('Ich fahre mit ___ Bus. (der Bus)', 'I go by bus.', 'dem'), u('Sie spricht mit ___ Lehrerin. (die Lehrerin)', 'She is talking to the teacher.', 'der')], 'with; by (transport)', 'with', ['with', 'by'], ['without', 'from', 'next to'], ['Ich trinke Kaffee ___ Milch.', 'I drink coffee with milk.'], ['Er wohnt mit seinem Bruder zusammen.', 'He lives together with his brother.'], 'prep_dative'),
  o('pronoun', 'kein', null, [u('Er hat ___ Bruder. (der Bruder)', 'He has no brother.', 'keinen'), u('Wir haben ___ Zeit. (die Zeit)', 'We have no time.', 'keine')], 'no; not a', 'no, not a (before a noun)', ['no', 'not a', 'not any'], ['small', 'not (with verbs)', 'one'], ['Ich habe ___ Auto.', 'I have no car.'], ['Das ist kein Problem.', 'That is no problem.'], 'negation_kein'),
  o('preposition', 'aus', 'dative', [u('Er kommt aus ___ Schweiz. (die Schweiz)', 'He comes from Switzerland.', 'der'), u('Sie geht aus ___ Haus. (das Haus)', 'She is going out of the house.', 'dem')], 'from; out of', 'from (origin), out of', ['from', 'out of', 'out'], ['to', 'at', 'on'], ['Ich komme ___ Pakistan.', 'I come from Pakistan.'], ['Er nimmt das Buch aus der Tasche.', 'He takes the book out of the bag.'], 'prep_dative'),
  o('adverb', 'nicht', null, [u('Das ist ___ leicht. (nicht / kein)', 'That is not easy.', 'nicht'), u('Ich wohne ___ in Berlin. (nicht / kein)', 'I do not live in Berlin.', 'nicht')], 'not', 'not', ['not'], ['nothing', 'night', 'never'], ['Ich verstehe das ___.', 'I do not understand that.'], ['Er kommt heute nicht.', 'He is not coming today.'], 'negation_nicht'),
  o('preposition', 'für', 'accusative', [u('Das Geschenk ist für ___ Lehrer. (der Lehrer)', 'The present is for the teacher.', 'den'), u('Ich koche für ___ Familie. (die Familie)', 'I cook for the family.', 'die')], 'for', 'for (someone)', ['for'], ['against', 'since', 'before'], ['Das Geschenk ist ___ dich.', 'The present is for you.'], ['Ich brauche ein Ticket für den Zug.', 'I need a ticket for the train.'], 'prep_accusative'),
  o('adverb', 'gern', null, [u('Ich spiele Fußball. + gern → ___', 'I like playing football.', 'Ich spiele gern Fußball', 'Ich spiele gerne Fußball'), u('Sie trinkt Tee. + gern → ___', 'She likes drinking tea.', 'Sie trinkt gern Tee', 'Sie trinkt gerne Tee')], 'gladly; (with a verb) to like doing', 'gladly (used with a verb: to like doing something)', ['gladly', 'like', 'like doing', 'with pleasure', 'willingly'], ['often', 'quickly', 'already'], ['Ich koche sehr ___.', 'I like cooking very much.', ['gern', 'gerne']], ['Ich lese gern.', 'I like reading.'], 'gern'),
  o('preposition', 'in', 'two_way', [u('Ich gehe in ___ Küche. (die Küche; wohin?)', 'I am going into the kitchen.', 'die'), u('Ich bin in ___ Küche. (die Küche; wo?)', 'I am in the kitchen.', 'der')], 'in; into', 'in, into', ['in', 'into'], ['on', 'to (a person)', 'under'], ['Wir wohnen ___ Berlin.', 'We live in Berlin.'], ['Das Kind spielt in seinem Zimmer.', 'The child is playing in his room.'], 'prep_two_way'),
  o('conjunction', 'weil', null, [u('weil + ich bin krank → ___', 'because I am ill', 'weil ich krank bin'), u('weil + er arbeitet in Bonn → ___', 'because he works in Bonn', 'weil er in Bonn arbeitet')], 'because', 'because (verb at the end)', ['because', 'since'], ['although', 'while', 'when'], ['Ich bleibe zu Hause, ___ ich krank bin.', 'I am staying at home because I am ill.', ['weil', 'da']], ['Er lernt Deutsch, weil er in Bonn arbeitet.', 'He is learning German because he works in Bonn.'], 'verb_last'),
]

/** Other correct spellings of a word or form. */
export const variants: Record<string, { de?: string[]; forms?: Partial<Record<import('../src/engine/types.ts').FacetId, string[]>> }> = {
  gern: { de: ['gerne'] },
  neu: { forms: { superlative: ['neusten'] } },
}
