# Lecture, mot à mot

Read French classics word by word: tap any word to see its dictionary form, meaning (English, Russian, Georgian) and grammar; verbs are coloured by tense; full conjugation tables for every verb.

A sister project of [Ἀνάγνωσις](https://georgeibe.github.io/Academia/) (Ancient Greek).

## Texts
- Jean de La Fontaine, *Fables*, book I — French text: Paris, Bernardin-Béchet, 1874 (Wikisource, proofread); English verse translation: Elizur Wright, 1841 (Project Gutenberg), notes by J. W. M. Gibbs, 1882.

All texts are in the public domain.

## How the data is made
- `tools/build.py` — parsing with spaCy `fr_dep_news_trf`, corrected with the conjugation tables of [verbecc](https://github.com/bretttolbert/verbecc) and manual fixes (`tools/fixes.py`).
- `tools/gl_*.tsv` — glosses (English, Russian, Georgian).
- `data/conj.json` — conjugation tables generated with verbecc.
