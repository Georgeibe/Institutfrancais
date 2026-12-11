'use strict';
// Lecture, mot à mot — French texts word by word.
// Data: data/<text>-<book>.json = { pages: [{ n, title, lines: [[indent, text, [[start, end, wordId], …]], …], secs: [[firstLine, lastLine], …],
//   notes, en, en_title, en_notes }], W: [[lemmaId, parseId, tenseCode, style]], L: [[lemma, pos, count, en, ru, ka]], P: [[en, ru, ka]], tr: { ru: { 'n.s': text }, ka: … } }
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

// ---------- catalogue ----------
const TEXTS = [
  { id: 'fables', fr: 'Fables', title: { en: 'Fables', ru: 'Басни', ka: 'იგავ-არაკები' }, author: { en: 'Jean de La Fontaine', ru: 'Жан де Лафонтен', ka: 'ჟან დე ლაფონტენი' },
    unit: { en: 'Fable', ru: 'Басня', ka: 'იგავი' }, books: { 1: 'data/fables-1.json' }, nbooks: 12,
    enLabel: { en: 'English (experimental)', ru: 'Английский (экспериментальный)', ka: 'ინგლისური (ექსპერიმენტული)' },
    wrLabel: { en: 'English — E. Wright (1841), verse, whole fable', ru: 'Английский — Э. Райт (1841), стихи, целиком', ka: 'ინგლისური — ე. რაიტი (1841), ლექსად, მთლიანად' },
    ruLabel: { en: 'Russian (experimental)', ru: 'Русский (экспериментальный)', ka: 'რუსული (ექსპერიმენტული)' },
    kaLabel: { en: 'Georgian (experimental)', ru: 'Грузинский (экспериментальный)', ka: 'ქართული (ექსპერიმენტული)' },
    src: { en: 'French text: Fables de La Fontaine, Paris, Bernardin-Béchet, 1874 (Wikisource, proofread). English: Elizur Wright, 1841 (Project Gutenberg).',
           ru: 'Французский текст: Fables de La Fontaine, Париж, Bernardin-Béchet, 1874 (Wikisource, вычитано). Английский: Элизур Райт, 1841 (Project Gutenberg).',
           ka: 'ფრანგული ტექსტი: Fables de La Fontaine, პარიზი, Bernardin-Béchet, 1874 (Wikisource). ინგლისური: ელაიზურ რაიტი, 1841 (Project Gutenberg).' } },
];

// ---------- interface strings ----------
const TENSES = ['P', 'I', 'A', 'F', 'C', 'S', 'M', 'X', 'Y', 'Z'];
const T = {
  en: { tagline: 'French, word by word', lib_h: 'Read French, word by word',
    lib_p: 'Tap any word to see its dictionary form, meaning and grammar. Verbs are coloured by tense. Translations can be shown under each passage.',
    open: 'Read', soon: 'Coming soon', back: '← Library', trans: 'Translation', none: 'None', en: 'English', ru: 'Russian', ka: 'Georgian',
    vocab: 'Page vocabulary', vocab_h: p => `Words in this fable (${p})`, prev: '←', next: '→', same: 'Same word', conj: 'Conjugation',
    times: n => `${n}× in the texts`, fs: 'Text size', marks: 'Settings', notes: 'Notes (1874 edition)', en_notes: 'Notes to the translation (J. W. M. Gibbs, 1882)',
    tense: { P: 'Present', I: 'Imperfect', A: 'Passé simple', F: 'Future', C: 'Conditional', S: 'Subjunctive', M: 'Imperative', X: 'Passé composé', Y: 'Pluperfect', Z: 'Past/future anterior' },
    legend: 'Parsing is automatic (spaCy) with manual corrections; errors are possible. Verbs: colour = tense or mood; infinitives in italics, participles with a dotted underline.',
    book: 'Book', foot: 'Open project. Texts in the public domain. Corrections are welcome on GitHub.',
    moods: { ind: 'Indicative', con: 'Conditional', sub: 'Subjunctive', imp: 'Imperative' },
    tn: { 'présent': 'present', 'imparfait': 'imperfect', 'passé-simple': 'passé simple', 'futur-simple': 'future', 'passé-composé': 'passé composé', 'plus-que-parfait': 'pluperfect', 'passé-antérieur': 'past anterior', 'futur-antérieur': 'future perfect', 'passé': 'past', 'imperatif-présent': 'present' },
    ppr: 'Present participle', pp: 'Past participle', wright: 'Verse translation by Elizur Wright (1841); it follows the fable as a whole, not line by line.' },
  ru: { tagline: 'Французский, слово за словом', lib_h: 'Читаем по-французски, слово за словом',
    lib_p: 'Нажмите на любое слово, чтобы увидеть словарную форму, значение и грамматический разбор. Глаголы окрашены по времени. Под каждым отрывком можно показать перевод.',
    open: 'Читать', soon: 'Скоро', back: '← Библиотека', trans: 'Перевод', none: 'Нет', en: 'Английский', ru: 'Русский', ka: 'Грузинский',
    vocab: 'Слова страницы', vocab_h: p => `Слова этой басни (${p})`, prev: '←', next: '→', same: 'То же слово', conj: 'Спряжение',
    times: n => `${n}× в текстах`, fs: 'Размер текста', marks: 'Настройки', notes: 'Примечания (издание 1874 г.)', en_notes: 'Примечания к переводу (Дж. Гиббс, 1882)',
    tense: { P: 'Настоящее', I: 'Имперфект', A: 'Passé simple', F: 'Будущее', C: 'Условное', S: 'Сослагательное', M: 'Повелительное', X: 'Passé composé', Y: 'Давнопрошедшее', Z: 'Предпрошедшее / предбудущее' },
    legend: 'Разбор автоматический (spaCy) с ручными исправлениями; возможны ошибки. Глаголы: цвет — время или наклонение; инфинитивы курсивом, причастия подчёркнуты точками.',
    book: 'Книга', foot: 'Открытый проект. Тексты в общественном достоянии. Исправления принимаются на GitHub.',
    moods: { ind: 'Изъявительное', con: 'Условное', sub: 'Сослагательное', imp: 'Повелительное' },
    tn: { 'présent': 'настоящее', 'imparfait': 'имперфект', 'passé-simple': 'passé simple', 'futur-simple': 'будущее', 'passé-composé': 'passé composé', 'plus-que-parfait': 'давнопрошедшее', 'passé-antérieur': 'предпрошедшее', 'futur-antérieur': 'предбудущее', 'passé': 'прошедшее', 'imperatif-présent': 'настоящее' },
    ppr: 'Причастие настоящего времени', pp: 'Причастие прошедшего времени', wright: 'Стихотворный перевод Элизура Райта (1841); он передаёт басню целиком, а не построчно.' },
  ka: { tagline: 'ფრანგული, სიტყვა-სიტყვით', lib_h: 'ვკითხულობთ ფრანგულად, სიტყვა-სიტყვით',
    lib_p: 'შეეხეთ ნებისმიერ სიტყვას, რომ ნახოთ მისი ლექსიკონური ფორმა, მნიშვნელობა და გრამატიკა. ზმნები დროის მიხედვითაა შეფერილი.',
    open: 'კითხვა', soon: 'მალე', back: '← ბიბლიოთეკა', trans: 'თარგმანი', none: 'არა', en: 'ინგლისური', ru: 'რუსული', ka: 'ქართული',
    vocab: 'გვერდის ლექსიკა', vocab_h: p => `ამ იგავის სიტყვები (${p})`, prev: '←', next: '→', same: 'იგივე სიტყვა', conj: 'უღლება',
    times: n => `${n}× ტექსტებში`, fs: 'ტექსტის ზომა', marks: 'პარამეტრები', notes: 'შენიშვნები (1874 წლის გამოცემა)', en_notes: 'შენიშვნები თარგმანზე (ჯ. გიბსი, 1882)',
    tense: { P: 'აწმყო', I: 'იმპერფექტი', A: 'Passé simple', F: 'მყოფადი', C: 'პირობითი', S: 'კავშირებითი', M: 'ბრძანებითი', X: 'Passé composé', Y: 'წინარეწარსული', Z: 'წინარე წარსული / მყოფადი' },
    legend: 'ანალიზი ავტომატურია (spaCy) ხელით შესწორებებით; შეცდომები შესაძლებელია.',
    book: 'წიგნი', foot: 'ღია პროექტი. ტექსტები საზოგადოებრივ საკუთრებაშია.',
    moods: { ind: 'თხრობითი', con: 'პირობითი', sub: 'კავშირებითი', imp: 'ბრძანებითი' },
    tn: { 'présent': 'აწმყო', 'imparfait': 'იმპერფექტი', 'passé-simple': 'passé simple', 'futur-simple': 'მყოფადი', 'passé-composé': 'passé composé', 'plus-que-parfait': 'წინარეწარსული', 'passé-antérieur': 'წინარე წარსული', 'futur-antérieur': 'წინარე მყოფადი', 'passé': 'წარსული', 'imperatif-présent': 'აწმყო' },
    ppr: 'აწმყოს მიმღეობა', pp: 'წარსულის მიმღეობა', wright: 'ელაიზურ რაიტის ლექსად თარგმანი (1841); იგავს მთლიანად გადმოსცემს, არა სტრიქონ-სტრიქონ.' },
};
const S = { lang: 'en', tr: 'none', on: Object.fromEntries(TENSES.map(k => [k, 1])), vocab: false, last: {}, fs: 1 };
try { Object.assign(S, JSON.parse(localStorage.getItem('lecture') || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem('lecture', JSON.stringify(S)); } catch (e) {} };
const t = () => T[S.lang] || T.en;
const LI = { en: 0, ru: 1, ka: 2 };

// ---------- routing ----------
let text = null, book = 1, page = 1, D = null, selWord = null, curVerb = null, CONJ = null;
const CACHE = {};
const load = f => CACHE[f] || (CACHE[f] = fetch(f + '?v=f2').then(r => r.json()));
const href = (x, b, p) => `#${x.id}-${b}-${p}`;
function route() {
  hide();
  const cj = location.hash.match(/^#conj(?:\/(.*))?$/);
  if (cj) { (CONJ ? Promise.resolve(CONJ) : load('data/conj.json').then(c => (CONJ = c))).then(() => conjPage(cj[1] ? decodeURIComponent(cj[1]) : '')); return; }
  const m = location.hash.match(/^#([a-z]+)-(\d+)-(\d+)$/);
  const x = m && TEXTS.find(y => y.id === m[1]);
  if (!x || !x.books[+m[2]]) return library();
  text = x; book = +m[2]; page = +m[3];
  load(x.books[book]).then(d => { D = d; if (!D.pages.some(p => p.n === page)) page = D.pages[0].n; S.last[x.id] = [book, page]; save(); reader(); });
}
window.addEventListener('hashchange', route);

function chrome() {
  document.documentElement.lang = S.lang === 'ka' ? 'ka' : S.lang;
  $('tagline').textContent = t().tagline;
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === S.lang));
  $('foot').textContent = t().foot;
}

function library() {
  chrome(); text = null;
  $('app').innerHTML = `<div class="wrap"><section class="hero"><h1>${esc(t().lib_h)}</h1><p>${esc(t().lib_p)}</p><p><a class="btn cjbtn" href="#conj">${esc(cl().open)}</a></p></section>
    <div class="shelf">${TEXTS.map(x => { const l = S.last[x.id] || [1, 1];
      return `<a class="book" href="${href(x, l[0], l[1])}"><div class="gr">${esc(x.fr)}</div><div class="au">${esc(x.author[S.lang])}</div>
      <div class="meta">${esc(x.title[S.lang])} · ${esc(t().book)} I</div><span class="tag">${esc(t().open)}</span></a>`; }).join('')}
      ${['Guy de Maupassant — Contes', 'Voltaire — Candide', 'Émile Zola'].map(s => `<div class="book soon"><div class="gr">${esc(s.split(' — ')[1] || s)}</div><div class="au">${esc(s.split(' — ')[0])}</div><span class="tag">${esc(t().soon)}</span></div>`).join('')}
    </div></div>`;
}

function reader() {
  chrome();
  const x = text, hasRu = D.tr && D.tr.ru && Object.keys(D.tr.ru).length, hasKa = D.tr && D.tr.ka && Object.keys(D.tr.ka).length;
  const books = Array.from({ length: x.nbooks }, (_, i) => i + 1);
  $('app').innerHTML = `
    <div class="bar"><div class="wrap">
      <div class="title"><a href="#">${esc(t().back)}</a><h1>${esc(x.author[S.lang])}, ${esc(x.fr)} · ${ROMAN[book]}</h1></div>
      <nav class="pages books">${books.map(b => `<button data-b="${b}" ${x.books[b] ? '' : 'disabled'} aria-current="${b === book}">${esc(t().book)} ${ROMAN[b]}</button>`).join('')}</nav>
      <nav class="pages">${D.pages.map(p => `<button data-p="${p.n}" aria-current="${p.n === page}">${p.n}</button>`).join('')}</nav>
      <div class="ctrl">
        <div class="key" role="group">${TENSES.map(k => `<button class="T${k}" data-t="${k}" aria-pressed="${!!S.on[k]}"><i></i>${esc(t().tense[k])}</button>`).join('')}
          <span class="gearw"><button class="gear" id="gear" aria-expanded="false" title="${esc(t().marks)}">⚙</button><div class="marks" id="marks" hidden><div><span class="fsl">${esc(t().fs)}</span><div class="fsrow"><button id="fsdn"><small>A</small>−</button><span id="fsv">${Math.round(S.fs * 100)}%</span><button id="fsup">A+</button></div></div></div></span></div>
        <div class="opts">
          <label for="tr">${esc(t().trans)}</label>
          <select id="tr"><option value="none">${esc(t().none)}</option><option value="en">${esc(x.enLabel[S.lang])}</option><option value="wr">${esc(x.wrLabel[S.lang])}</option>
            <option value="ru" ${hasRu ? '' : 'disabled'}>${esc(x.ruLabel[S.lang])}${hasRu ? '' : ' — ' + esc(t().soon)}</option>
            <option value="ka" ${hasKa ? '' : 'disabled'}>${esc(x.kaLabel[S.lang])}${hasKa ? '' : ' — ' + esc(t().soon)}</option></select>
          <button class="btn" id="vb" aria-pressed="${S.vocab}">${esc(t().vocab)}</button>
        </div>
      </div>
    </div></div>
    <main class="read wrap ptc-dot inf-it" id="text" style="--fs:${S.fs}"></main>`;
  $('tr').value = (S.tr === 'ru' && !hasRu) || (S.tr === 'ka' && !hasKa) ? 'none' : S.tr;
  renderText();
  document.querySelectorAll('.pages [aria-current=true]').forEach(c => c.scrollIntoView({ inline: 'center', block: 'nearest' }));
}

const gloss = l => l[3 + (S.tr === 'wr' ? 0 : (LI[S.tr] ?? LI[S.lang] ?? 0))] || l[3] || '';
function wordHTML(line) {
  let out = '', cur = 0;
  for (const [s, e, id] of line[2]) {
    out += esc(line[1].slice(cur, s));
    const w = D.W[id], code = w[2], st = w[3];
    let cls = 'w';
    if (code) cls += ` vb T${code}${S.on[code] ? '' : ' off'}`;
    else if (st === 'I') cls += ' vb inf';
    else if (st === 'P') cls += ' vb ptc';
    out += `<span class="${cls}" tabindex="0" data-i="${id}">${esc(line[1].slice(s, e))}</span>`;
    cur = e;
  }
  return out + esc(line[1].slice(cur));
}
function vocabHTML(p) {
  const seen = new Map();
  for (const ln of p.lines) for (const [, , id] of ln[2]) seen.set(D.W[id][0], 1);
  const rows = [...seen.keys()].map(i => D.L[i]).filter(l => !['DET', 'ADP', 'CCONJ', 'X'].includes(l[1])).sort((a, b) => b[2] - a[2]);
  return `<section class="vocab"><h2>${esc(t().vocab_h(p.n))}</h2><table><tbody>${rows.map(l =>
    `<tr><td class="g">${esc(l[0])}</td><td class="gl">${esc(gloss(l))}</td><td class="n">${l[2]}</td></tr>`).join('')}</tbody></table></section>`;
}
function renderText() {
  const p = D.pages.find(x => x.n === page), i = D.pages.indexOf(p);
  const tr = ['en', 'ru', 'ka'].includes(S.tr) ? (D.tr[S.tr] || {}) : null;
  let h = (S.vocab ? vocabHTML(p) : '') + `<h2 class="ftitle"><span>${ROMAN[p.n] || p.n}</span>${esc(p.title.replace(/^[IVXL]+\s+/, ''))}</h2>`;
  p.secs.forEach(([a, b], k) => {
    const key = `${p.n}.${k + 1}`;
    h += `<div class="sec verse" id="s${key}"><span class="m">${a + 1}</span><div class="t">${p.lines.slice(a, b + 1).map(ln =>
      `<div class="vl" style="--ind:${ln[0]}">${wordHTML(ln)}</div>`).join('')}</div>${tr && tr[key] ? `<p class="tr">${esc(tr[key])}</p>` : ''}</div>`;
  });
  if (S.tr === 'wr' && p.en) h += `<section class="wright"><h3>${esc(p.en_title)}</h3><pre>${esc(p.en)}</pre><p class="note">${esc(t().wright)}</p>${p.en_notes.length ? `<h4>${esc(t().en_notes)}</h4>${p.en_notes.map(n => `<p class="note">${esc(n)}</p>`).join('')}` : ''}</section>`;
  if (p.notes.length) h += `<section class="fnotes"><h4>${esc(t().notes)}</h4>${p.notes.map(n => `<p>${esc(n.replace(/^↑\s*/, ''))}</p>`).join('')}</section>`;
  h += `<div class="pager">${i > 0 ? `<a class="btn" href="${href(text, book, D.pages[i - 1].n)}">← ${D.pages[i - 1].n}</a>` : '<span></span>'}${i < D.pages.length - 1 ? `<a class="btn" href="${href(text, book, D.pages[i + 1].n)}">${D.pages[i + 1].n} →</a>` : ''}</div>
    <p class="legend">${esc(t().legend)}</p><p class="legend">${esc(text.src[S.lang])}</p>`;
  $('text').innerHTML = h;
}

// ---------- word card ----------
function show(el) {
  const id = +el.dataset.i, w = D.W[id], l = D.L[w[0]], P = D.P[w[1]];
  document.querySelectorAll('.sel,.same').forEach(x => x.classList.remove('sel', 'same'));
  el.classList.add('sel'); selWord = id;
  $('lem').textContent = l[0];
  $('cnt').textContent = t().times(l[2]);
  $('gl').textContent = gloss(l);
  $('ps').textContent = P[LI[S.lang] ?? 0];
  $('same').textContent = t().same;
  $('pd').hidden = true; $('pd').innerHTML = '';
  curVerb = l[1] === 'VERB' ? l[0] : null;
  $('par').hidden = !curVerb; $('par').textContent = t().conj;
  $('card').classList.add('on');
}
function hide() { $('card') && $('card').classList.remove('on'); document.querySelectorAll('.sel,.same').forEach(x => x.classList.remove('sel', 'same')); selWord = null; }
// ---------- conjugation (layout after the usual French conjugators) ----------
const CJ_LAB = {
  en: { mood: { ind: 'indicative', sub: 'subjunctive', con: 'conditional', par: 'participle', imp: 'imperative', inf: 'infinitive' },
    tn: { 'présent': 'present', 'imparfait': 'imperfect', 'futur': 'future', 'passé simple': 'simple past', 'passé composé': 'compound past', 'plus-que-parfait': 'pluperfect', 'passé antérieur': 'past anterior', 'futur antérieur': 'future perfect', 'passé': 'past', 'passé 1re forme': 'past, 1st form', 'passé 2e forme': 'past, 2nd form (literary)' },
    grp: g => `${g === 1 ? '1st' : g === 2 ? '2nd' : '3rd'} group`, aux: 'auxiliary', ms: 'm. sg.', mp: 'm. pl.', fs: 'f. sg.', fp: 'f. pl.', q: 'Find a verb (infinitive or any form)', none: 'Not found among the verbs of the texts', title: 'Conjugation', open: 'Conjugator', listv: n => `${n} verbs from the texts` },
  ru: { mood: { ind: 'изъявительное', sub: 'сослагательное', con: 'условное', par: 'причастие', imp: 'повелительное', inf: 'инфинитив' },
    tn: { 'présent': 'настоящее', 'imparfait': 'имперфект', 'futur': 'будущее', 'passé simple': 'простое прошедшее', 'passé composé': 'сложное прошедшее', 'plus-que-parfait': 'давнопрошедшее', 'passé antérieur': 'предпрошедшее', 'futur antérieur': 'предбудущее', 'passé': 'прошедшее', 'passé 1re forme': 'прошедшее, 1-я форма', 'passé 2e forme': 'прошедшее, 2-я форма (книжн.)' },
    grp: g => `${g}-я группа`, aux: 'вспомогательный', ms: 'м. ед.', mp: 'м. мн.', fs: 'ж. ед.', fp: 'ж. мн.', q: 'Найти глагол (инфинитив или любая форма)', none: 'Нет среди глаголов текстов', title: 'Спряжение', open: 'Спряжение глаголов', listv: n => `Глаголов из текстов: ${n}` },
  ka: { mood: { ind: 'თხრობითი', sub: 'კავშირებითი', con: 'პირობითი', par: 'მიმღეობა', imp: 'ბრძანებითი', inf: 'ინფინიტივი' },
    tn: { 'présent': 'აწმყო', 'imparfait': 'იმპერფექტი', 'futur': 'მყოფადი', 'passé simple': 'მარტივი წარსული', 'passé composé': 'რთული წარსული', 'plus-que-parfait': 'წინარეწარსული', 'passé antérieur': 'წინარე წარსული', 'futur antérieur': 'წინარე მყოფადი', 'passé': 'წარსული', 'passé 1re forme': 'წარსული, I ფორმა', 'passé 2e forme': 'წარსული, II ფორმა (წიგნ.)' },
    grp: g => `${g === 1 ? 'I' : g === 2 ? 'II' : 'III'} ჯგუფი`, aux: 'დამხმარე', ms: 'მ. მხ.', mp: 'მ. მრ.', fs: 'მდ. მხ.', fp: 'მდ. მრ.', q: 'ზმნის ძებნა (ინფინიტივი ან ნებისმიერი ფორმა)', none: 'ტექსტების ზმნებში არ არის', title: 'უღლება', open: 'ზმნების უღლება', listv: n => `ზმნები ტექსტებიდან: ${n}` } };
const cl = () => CJ_LAB[S.lang] || CJ_LAB.en;
const MOOD_FR = { ind: 'Indicatif', sub: 'Subjonctif', con: 'Conditionnel', par: 'Participe', imp: 'Impératif', inf: 'Infinitif' };
function cjData(v) {
  const C = CONJ[v]; if (!C) return null;
  const etre = (C['ind:passé-composé'] || [''])[0].startsWith('je suis');
  const pp = (C.pp || '').split(/,\s*/), ms = pp[0] || '', mp = pp[1] || ms, fs = pp[2] || ms, fp = pp[3] || mp;
  const noQue = a => (a || []).map(x => x.replace(/^que\s+|^qu'/, ''));
  const g = v === 'aller' ? 3 : /er$/.test(v) ? 1 : /ir$/.test(v) && /issons$/.test((C['ind:présent'] || [])[3] || '') ? 2 : 3;
  const ia = etre ? ['', 'sois ' + ms, '', 'soyons ' + mp, 'soyez ' + mp, ''] : ['', 'aie ' + ms, '', 'ayons ' + ms, 'ayez ' + ms, ''];
  return { g, aux: etre ? 'être' : 'avoir', blocks: [
    ['ind', [['présent', C['ind:présent']], ['imparfait', C['ind:imparfait']], ['futur', C['ind:futur-simple']], ['passé simple', C['ind:passé-simple']],
      ['passé composé', C['ind:passé-composé']], ['plus-que-parfait', C['ind:plus-que-parfait']], ['passé antérieur', C['ind:passé-antérieur']], ['futur antérieur', C['ind:futur-antérieur']]]],
    ['sub', [['présent', C['sub:présent']], ['imparfait', C['sub:imparfait']], ['passé', C['sub:passé']], ['plus-que-parfait', C['sub:plus-que-parfait']]]],
    ['con', [['présent', C['con:présent']], ['passé 1re forme', C['con:passé']], ['passé 2e forme', noQue(C['sub:plus-que-parfait'])]]],
    ['par', [['présent', [C.ppr]], ['passé composé', [(etre ? 'étant ' : 'ayant ') + ms]], ['passé', [ms, mp, fs, fp], 1]]],
    ['imp', [['présent', C['imp:imperatif-présent']], ['passé', ia]]],
    ['inf', [['présent', [v]], ['passé', [(etre ? 'être ' : 'avoir ') + ms]]]]] };
}
function cjForm(x, hit) {
  const i = x.lastIndexOf(' '), j = x.lastIndexOf("'");
  const k = Math.max(i, j);
  const pre = k >= 0 ? x.slice(0, k + 1) : '', w = k >= 0 ? x.slice(k + 1) : x;
  return `<div class="${hit ? 'me' : ''}">${pre ? `<span class="pr">${esc(pre)}</span>` : ''}${esc(w)}</div>`;
}
function conjHTML(v, form, head) {
  const d = cjData(v); if (!d) return '';
  const L = cl(), f0 = (form || '').toLowerCase().replace(/’/g, "'").replace(/^.*'/, '');
  const hit = s => !!f0 && s.toLowerCase().split(/\s+/).pop().replace(/^.*'/, '') === f0;
  let h = head ? `<div class="cjhd"><b>${esc(v)}</b> · ${esc(L.grp(d.g))} · ${esc(L.aux)}: <i>${esc(d.aux)}</i></div>` : `<div class="cjhd">${esc(L.grp(d.g))} · ${esc(L.aux)}: <i>${esc(d.aux)}</i> · <a href="#conj/${encodeURIComponent(v)}">${esc(L.title)} ↗</a></div>`;
  for (const [m, ts] of d.blocks) {
    h += `<div class="cjm">${MOOD_FR[m]} <small>${esc(L.mood[m])}</small></div><div class="cjg">`;
    for (const [tn, F, gend] of ts) {
      if (!F || !F.some(Boolean)) continue;
      const rows = gend ? F.map((x, i) => x ? `<div class="${hit(x) ? 'me' : ''}"><span class="pr">${esc([L.ms, L.mp, L.fs, L.fp][i])}</span> ${esc(x)}</div>` : '').join('')
        : F.map(x => x ? cjForm(x, hit(x)) : '').join('');
      h += `<div class="cjt"><div class="cjh">${esc(tn[0].toUpperCase() + tn.slice(1))}<small>${esc(L.tn[tn] || '')}</small></div>${rows}</div>`;
    }
    h += '</div>';
  }
  return h;
}
let CJIDX = null;
function cjIndex() {
  if (CJIDX) return CJIDX;
  CJIDX = new Map();
  for (const v of Object.keys(CONJ)) {
    CJIDX.set(v, v);
    for (const [k, F] of Object.entries(CONJ[v])) for (const x of [].concat(F)) for (const w of String(x || '').toLowerCase().split(/[\s,]+/)) { const f = w.replace(/^.*'/, ''); if (f && !CJIDX.has(f)) CJIDX.set(f, v); }
  }
  return CJIDX;
}
function conjPage(v) {
  chrome(); text = null;
  const L = cl(), verbs = Object.keys(CONJ).sort((a, b) => a.localeCompare(b, 'fr'));
  $('app').innerHTML = `<div class="wrap cjpage"><div class="title"><a href="#">${esc(t().back)}</a><h1>${esc(L.title)}</h1></div>
    <form id="cjf" class="cjf"><input id="cjq" list="cjl" autocomplete="off" autocapitalize="off" placeholder="${esc(L.q)}" value="${esc(v || '')}"><datalist id="cjl">${verbs.map(x => `<option value="${esc(x)}">`).join('')}</datalist><button class="btn">→</button></form>
    <div id="cjr" class="pd cjbig">${v ? (CONJ[v] ? conjHTML(v, '', true) : `<p class="note">${esc(L.none)}</p>`) : `<p class="note">${esc(L.listv(verbs.length))}</p><div class="cjlist">${verbs.map(x => `<a href="#conj/${encodeURIComponent(x)}">${esc(x)}</a>`).join('')}</div>`}</div></div>`;
}

// ---------- events ----------
document.addEventListener('submit', e => {
  if (e.target.id !== 'cjf') return;
  e.preventDefault();
  const q = $('cjq').value.trim().toLowerCase().replace(/’/g, "'"); if (!q) return;
  const idx = cjIndex(), v = CONJ[q] ? q : idx.get(q.replace(/^(que\s+|qu'|je\s+|j'|tu\s+|il\s+|elle\s+|on\s+|nous\s+|vous\s+|ils\s+|elles\s+)+/, '').split(/\s+/).pop()) || idx.get(q) || q;
  location.hash = '#conj/' + encodeURIComponent(v);
});
document.addEventListener('click', e => {
  const lb = e.target.closest('.lang button');
  if (lb) { S.lang = lb.dataset.lang; save(); text ? reader() : library(); return; }
  const w = e.target.closest('.w');
  if (w) { show(w); return; }
  if (e.target.closest('#close')) { hide(); return; }
  if (e.target.closest('#same')) { if (selWord !== null) { const L = D.W[selWord][0]; document.querySelectorAll('.w').forEach(x => { if (D.W[+x.dataset.i][0] === L) x.classList.add('same'); }); } return; }
  if (e.target.closest('#par')) {
    const pd = $('pd');
    if (!pd.hidden) { pd.hidden = true; return; }
    const form = document.querySelector('.w.sel')?.textContent || '';
    (CONJ ? Promise.resolve(CONJ) : load('data/conj.json').then(c => (CONJ = c))).then(() => { pd.innerHTML = conjHTML(curVerb, form); pd.hidden = false; });
    return;
  }
  const pb = e.target.closest('.pages button[data-p]');
  if (pb) { location.hash = href(text, book, +pb.dataset.p); return; }
  const bb = e.target.closest('.pages button[data-b]');
  if (bb && !bb.disabled) { location.hash = href(text, +bb.dataset.b, 1); return; }
  const kb = e.target.closest('.key button[data-t]');
  if (kb) { const k = kb.dataset.t; S.on[k] = S.on[k] ? 0 : 1; save(); kb.setAttribute('aria-pressed', !!S.on[k]); renderText(); return; }
  if (e.target.id === 'vb') { S.vocab = !S.vocab; save(); e.target.setAttribute('aria-pressed', S.vocab); renderText(); return; }
  if (e.target.id === 'gear') { const m = $('marks'); m.hidden = !m.hidden; return; }
  if (e.target.closest('#fsup') || e.target.closest('#fsdn')) {
    S.fs = Math.min(1.6, Math.max(0.8, Math.round((S.fs + (e.target.closest('#fsup') ? 0.1 : -0.1)) * 10) / 10)); save();
    $('text').style.setProperty('--fs', S.fs); $('fsv').textContent = Math.round(S.fs * 100) + '%'; return;
  }
  if ($('marks') && !$('marks').hidden && !e.target.closest('.gearw')) $('marks').hidden = true;
  if (!e.target.closest('#card')) hide();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') hide();
  if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('w')) show(e.target);
});
document.addEventListener('change', e => { if (e.target.id === 'tr') { S.tr = e.target.value; save(); hide(); renderText(); } });
route();
