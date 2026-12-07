"""Build data/fables-1.json: La Fontaine, Fables, book I (Wikisource, ed. 1874),
parsed with spaCy fr_dep_news_trf; English verse translation by E. Wright (1841)."""
import json, re, sys, collections
import spacy
sys.path.insert(0, '/tmp/fr')
from fixes import FIXL, FIXW

nlp = spacy.load('fr_dep_news_trf')
F = json.load(open('/tmp/fr/b1_text.json'))
WR = json.load(open('/tmp/fr/b1_wright.json'))
FIX = json.load(open('/tmp/fr/fix.json')) if len(sys.argv) > 1 else {}

SUBJ = {'je', 'tu', 'il', 'elle', 'nous', 'vous', 'ils', 'elles', 'on', 'me', 'te', 'se', 'moi', 'toi', 'lui', 'leur', 'eux'}
POS = {'NOUN': ('noun', 'существительное', 'არსებითი სახელი'), 'PROPN': ('proper noun', 'имя собственное', 'საკუთარი სახელი'),
       'VERB': ('verb', 'глагол', 'ზმნა'), 'AUX': ('verb', 'глагол', 'ზმნა'), 'ADJ': ('adjective', 'прилагательное', 'ზედსართავი'),
       'ADV': ('adverb', 'наречие', 'ზმნიზედა'), 'PRON': ('pronoun', 'местоимение', 'ნაცვალსახელი'), 'DET': ('determiner', 'определитель', 'განმსაზღვრელი'),
       'ADP': ('preposition', 'предлог', 'წინდებული'), 'CCONJ': ('conjunction', 'союз', 'კავშირი'), 'SCONJ': ('conjunction', 'союз', 'კავშირი'),
       'NUM': ('numeral', 'числительное', 'რიცხვითი სახელი'), 'INTJ': ('interjection', 'междометие', 'შორისდებული'), 'X': ('word', 'слово', 'სიტყვა')}
TENSE = {  # code: (en, ru, ka)
    'P': ('present', 'настоящее время (présent)', 'აწმყო (présent)'),
    'I': ('imperfect', 'имперфект (imparfait)', 'იმპერფექტი (imparfait)'),
    'A': ('simple past', 'простое прошедшее (passé simple)', 'მარტივი წარსული (passé simple)'),
    'F': ('future', 'будущее (futur simple)', 'მყოფადი (futur simple)'),
    'C': ('conditional', 'условное наклонение (conditionnel)', 'პირობითი კილო (conditionnel)'),
    'S': ('subjunctive', 'сослагательное наклонение (subjonctif)', 'კავშირებითი კილო (subjonctif)'),
    'M': ('imperative', 'повелительное наклонение (impératif)', 'ბრძანებითი კილო (impératif)'),
    'X': ('perfect (passé composé)', 'сложное прошедшее (passé composé)', 'რთული წარსული (passé composé)'),
    'Y': ('pluperfect (plus-que-parfait)', 'давнопрошедшее (plus-que-parfait)', 'წინარეწარსული (plus-que-parfait)'),
    'Z': ('past anterior / future perfect', 'предпрошедшее / предбудущее время', 'წინარე წარსული / წინარე მყოფადი'),
}
PERS = {('1', 'Sing'): ('1st person singular', '1-е лицо ед. ч.', 'I პირი მხ. რ.'), ('2', 'Sing'): ('2nd person singular', '2-е лицо ед. ч.', 'II პირი მხ. რ.'),
        ('3', 'Sing'): ('3rd person singular', '3-е лицо ед. ч.', 'III პირი მხ. რ.'), ('1', 'Plur'): ('1st person plural', '1-е лицо мн. ч.', 'I პირი მრ. რ.'),
        ('2', 'Plur'): ('2nd person plural', '2-е лицо мн. ч.', 'II პირი მრ. რ.'), ('3', 'Plur'): ('3rd person plural', '3-е лицо мн. ч.', 'III პირი მრ. რ.')}
GN = {'Masc': ('masculine', 'муж. р.', 'მამრ. სქ.'), 'Fem': ('feminine', 'жен. р.', 'მდედრ. სქ.')}
NB = {'Sing': ('singular', 'ед. ч.', 'მხ. რ.'), 'Plur': ('plural', 'мн. ч.', 'მრ. რ.')}

def simple_code(m):
    mood, tense = m.get('Mood'), m.get('Tense')
    if mood == 'Ind':
        return {'Pres': 'P', 'Imp': 'I', 'Past': 'A', 'Fut': 'F'}.get(tense)
    return {'Cnd': 'C', 'Sub': 'S', 'Imp': 'M'}.get(mood)

def parse_strings(t, code, aux_of=None, m=None, P0=None):
    m = m if m is not None else t.morph.to_dict()
    P0 = P0 or t.pos_
    pos = POS.get(P0, POS['X'])
    parts = [[], [], []]
    def add(tr):
        for k in range(3): parts[k].append(tr[k])
    if P0 in ('VERB', 'AUX'):
        vf = m.get('VerbForm')
        if vf == 'Inf':
            add(('infinitive', 'инфинитив', 'ინფინიტივი'))
        elif vf == 'Part':
            if m.get('Tense') == 'Pres':
                add(('present participle', 'причастие настоящего времени (participe présent)', 'აწმყოს მიმღეობა (participe présent)'))
            else:
                add(('past participle', 'причастие прошедшего времени (participe passé)', 'წარსულის მიმღეობა (participe passé)'))
            if code in TENSE and aux_of is not None:
                add(('in ' + TENSE[code][0], 'в составе: ' + TENSE[code][1], 'შემადგენლობაში: ' + TENSE[code][2]))
            if m.get('Gender') in GN: add(GN[m['Gender']])
            if m.get('Number') in NB: add(NB[m['Number']])
        else:
            if code in TENSE: add(TENSE[code])
            if aux_of: add(('auxiliary', 'вспомогательный глагол', 'დამხმარე ზმნა'))
            p = (m.get('Person'), m.get('Number'))
            if p in PERS: add(PERS[p])
    elif P0 in ('NOUN', 'ADJ', 'DET', 'PRON', 'PROPN', 'NUM'):
        if m.get('Gender') in GN: add(GN[m['Gender']])
        if m.get('Number') in NB: add(NB[m['Number']])
    return tuple((pos[k] + (': ' + ', '.join(parts[k]) if parts[k] else '')) for k in range(3))

def sections(lines):
    secs = []; start = 0
    for i, (ind, txt) in enumerate(lines):
        end = re.search(r'[.!?»…]\s*[—–-]?\s*$', txt) or (re.search(r'[:;]\s*$', txt) and i - start >= 5)
        if end and i - start >= 1 or i == len(lines) - 1:
            secs.append([start, i]); start = i + 1
    return secs

VIDX = {k: [tuple(x) for x in v] for k, v in json.load(open('/tmp/fr/vidx.json')).items()}
VERBS = {x[0] for v in VIDX.values() for x in v}
FREQ = collections.Counter()
NOTVERB = {'nenni': 'INTJ', 'pécore': 'NOUN', 'voici': 'ADV', 'voilà': 'ADV'}
def vfix(t, lem, code, md):
    form = t.text.lower().replace("'", '').replace('’', '')
    cands = VIDX.get(form, [])
    if not cands: return lem, code, md
    lems = {c[0] for c in cands}
    if lem not in lems:
        if lem in VERBS and not cands: return lem, code, md
        lem = max(lems, key=lambda x: (FREQ[x], x in ('être', 'avoir', 'faire', 'dire', 'voir', 'vivre', 'savoir', 'aller')))
    mine = [c for c in cands if c[0] == lem]
    vf = md.get('VerbForm')
    if vf == 'Fin':
        codes = {c[1] for c in mine if c[4] not in ('inf', 'ppr', 'pp')}
        if code not in codes and codes:
            pers = md.get('Person'); num = {'Sing': 's', 'Plur': 'p'}.get(md.get('Number'))
            pc = {c[1] for c in mine if c[1] and (not pers or c[2] == pers) and (not num or c[3] == num)}
            cand = pc or codes
            if len(cand) == 1: code = next(iter(cand))
            elif code is None or code not in cand:
                for pref in ('P', 'A', 'I', 'F', 'C', 'S', 'M'):
                    if pref in cand: code = pref; break
            sel = [c for c in mine if c[1] == code]
            if sel:
                md = dict(md); md['Person'] = sel[0][2]; md['Number'] = {'s': 'Sing', 'p': 'Plur'}.get(sel[0][3], md.get('Number'))
                md['Mood'] = {'S': 'Sub', 'C': 'Cnd', 'M': 'Imp'}.get(code, 'Ind')
    elif vf is None:
        kinds = {c[4] for c in mine}
        if 'inf' in kinds: md = {'VerbForm': 'Inf'}
        elif any(c[1] for c in mine):
            c0 = [c for c in mine if c[1]][0]; code = c0[1]
            md = {'VerbForm': 'Fin', 'Person': c0[2], 'Number': {'s': 'Sing', 'p': 'Plur'}.get(c0[3]), 'Mood': {'S': 'Sub', 'C': 'Cnd', 'M': 'Imp'}.get(code, 'Ind')}
    return lem, code, md

L = {}; Lc = collections.Counter(); P = {}; W = []; pages = []
for f, wr in zip(F, WR):
    lines = f['lines']
    text = '\n'.join(l[1] for l in lines)
    doc = nlp(text.replace('’', "'"))
    # compound tenses: auxiliary + past participle
    comp = {}
    for t in doc:
        if t.dep_ in ('aux:tense',) and t.lemma_ in ('avoir', 'être') and t.head.morph.get('VerbForm') == ['Part']:
            sc = simple_code(t.morph.to_dict())
            code = {'P': 'X', 'I': 'Y', 'A': 'Z', 'F': 'Z', 'C': 'C', 'S': 'S', 'M': 'M'}.get(sc)
            if code: comp[t.i] = (code, t.head.i); comp[t.head.i] = (code, t.i)
    # line offsets
    offs = []; o = 0
    for l in lines: offs.append(o); o += len(l[1]) + 1
    out_lines = [[l[0], l[1], []] for l in lines]
    for t in doc:
        if t.is_punct or t.is_space or not re.search(r'\w', t.text): continue
        li = max(i for i, x in enumerate(offs) if x <= t.idx)
        s = t.idx - offs[li]; e = s + len(t.text)
        lem = t.lemma_.lower() if t.pos_ != 'PROPN' else t.lemma_
        if t.pos_ == 'PRON' and t.text.lower().rstrip("'’") in SUBJ: lem = t.text.lower().rstrip("'’")
        lem = lem.replace("'", '’') if lem.endswith("'") else lem
        if lem == "j’": lem = 'je'
        md = t.morph.to_dict()
        pos = t.pos_ if t.pos_ != 'AUX' else 'VERB'
        if lem in NOTVERB: pos = NOTVERB[lem]
        code0 = None
        if pos == 'VERB':
            code0 = simple_code(md) if md.get('VerbForm') == 'Fin' else None
            lem, code0, md = vfix(t, lem, code0, md)
            if md.get('VerbForm') == 'Fin' and t.i not in comp and code0: pass
        FREQ[lem] += 1
        fx = FIXW.get(len(W)) or FIXL.get((lem, pos))
        if fx:
            lem, pos = fx[0], fx[1]
            if len(fx) > 2:
                code0 = fx[2]; md = {'VerbForm': 'Fin', 'Person': fx[3], 'Number': fx[4], 'Mood': {'S': 'Sub', 'C': 'Cnd', 'M': 'Imp'}.get(fx[2], 'Ind')}
            elif pos != 'VERB': code0 = None
        key = f'{lem}|{pos}'
        if key not in L: L[key] = len(L)
        Lc[key] += 1
        code = None; style = ''
        if pos == 'VERB' and not (fx and len(fx) > 2 and t.i not in comp):
            if t.i in comp: code = comp[t.i][0]
            elif md.get('VerbForm') == 'Fin': code = code0
            if md.get('VerbForm') == 'Inf': style = 'I'
            if md.get('VerbForm') == 'Part' and t.i not in comp: style = 'P'
        if fx and len(fx) > 2: code = fx[2]
        ps = parse_strings(t, code, comp.get(t.i, (None, None))[1] if t.i in comp else None, md, pos)
        if ps not in P: P[ps] = len(P)
        W.append([L[key], P[ps], code or '', style])
        out_lines[li][2].append([s, e, len(W) - 1])
    secs = sections(lines)
    pages.append({'n': f['n'], 'title': f['title'], 'lines': out_lines, 'secs': secs, 'notes': f['notes'],
                  'en': wr['text'], 'en_title': wr['title'], 'en_notes': wr['notes']})
    print(f['n'], len(doc), len(secs), file=sys.stderr)

Llist = [None] * len(L)
for k, i in L.items():
    lem, pos = k.split('|'); Llist[i] = [lem, pos, Lc[k]]
Plist = [None] * len(P)
for k, i in P.items(): Plist[i] = list(k)
json.dump({'id': 'fables', 'book': 1, 'pages': pages, 'W': W, 'L': Llist, 'P': Plist},
          open('/tmp/fr/fables-1.raw.json', 'w'), ensure_ascii=False)
print(len(W), len(Llist), len(Plist))
