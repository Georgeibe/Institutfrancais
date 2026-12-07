# (lemma, POS) -> (lemma, POS, finite code or None, person, number)
FIXL = {
 ('percher','ADJ'):('perché','ADJ'), ('Jura','PROPN'):('jurer','VERB','A','3','Sing'), ('Envieuse','PROPN'):('envieux','ADJ'),
 ('-ce','PRON'):('ce','PRON'), ('-t','PRON'):('-t-','X'), ('assurer','ADJ'):('assuré','ADJ'), ('moyenner','ADP'):('moyennant','ADP'),
 ('celer','PRON'):('cela','PRON'), ('pouvoir','CCONJ'):('puis','ADV'), ('se','SCONJ'):('si','SCONJ'), ('Glosa','PROPN'):('gloser','VERB','A','3','Sing'),
 ('Lynx','PROPN'):('lynx','NOUN'), ('maudire','ADJ'):('maudit','ADJ'), ('tette','VERB'):('téter','VERB','P','1','Sing'),
 ('cacher','ADJ'):('caché','ADJ'), ('festine','VERB'):('festiner','VERB','P','3','Sing'), ('devoir','ADJ'):('dû','ADJ'), ('ô','PUNCT'):('ô','INTJ'),
 ('Cul-de-jatte','PROPN'):('cul-de-jatte','NOUN'), ('pourvoir','ADV'):('pourvu que','SCONJ'), ('malheureux','PRON'):('malheureux','NOUN'),
 ('encor','NOUN'):('encore','ADV'), ('encor','ADV'):('encore','ADV'), ('contre-temp','NOUN'):('contretemps','NOUN'), ('failler','VERB'):('falloir','VERB','S','3','Sing'),
 ('tire-moi','PRON'):('tirer','VERB','M','2','Sing'), ('mil','PROPN'):('mil','NOUN'), ('malaiser','VERB'):('malaisé','ADJ'), ('tanner','ADJ'):('tanné','ADJ'),
 ('temp','ADJ'):('temps','NOUN'), ('party','NOUN'):('partie','NOUN'), ('zéphyr','VERB'):('zéphyr','NOUN'), ('oeil','NOUN'):('œil','NOUN'),
 ('bucheron','NOUN'):('bûcheron','NOUN'), ('volontier','ADJ'):('volontiers','ADV'), ('est','CCONJ'):('c’est-à-dire','ADV'), ('dire','ADV'):('c’est-à-dire','ADV'),
 ('pouvoir','ADV'):('peut-être','ADV'), ('être','ADV'):('peut-être','ADV'), ('têtonner','VERB'):('testonner','VERB'),
}
# word index -> same tuple (overrides)
FIXW = {207:('vivre','VERB','P','3','Sing')}
