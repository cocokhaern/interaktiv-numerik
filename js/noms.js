/* Le nom français des caractères de la table ASCII et des six tables régionales, pour le chapitre des
   lettres. « Noms.de(caractère) » le renvoie, ou une chaîne vide si on ne le connaît pas.

   Une lettre accentuée n'est pas dans ces listes : Unicode sait la séparer en une lettre et un accent
   (« é » donne « e » et « ´ »), et son nom se compose donc à partir des deux. */
const Noms = (() => {
  /* « a:alpha b:bêta » : un caractère, deux points, son nom, puis une barre verticale. */
  const lire = texte => new Map(texte.trim().split(/\s*\|\s*/).map(l => [l[0], l.slice(2)]));

  const SIGNES = lire(`!:point d’exclamation|":guillemet droit|#:croisillon|$:dollar|%:pour cent|&:esperluette|':apostrophe droite
    |(:parenthèse ouvrante|):parenthèse fermante|*:astérisque|+:plus|,:virgule|-:trait d’union|.:point|/:barre oblique
    |::deux-points|;:point-virgule|<:inférieur à|=:égal|>:supérieur à|?:point d’interrogation|@:arobase
    |[:crochet ouvrant|\\:barre oblique inversée|]:crochet fermant|^:accent circonflexe seul|_:tiret bas|\`:accent grave seul
    |{:accolade ouvrante|}:accolade fermante|~:tilde
    |¡:point d’exclamation inversé|¢:cent|£:livre sterling|¤:symbole monétaire|¥:yen|¦:barre verticale brisée|§:paragraphe
    |¨:tréma seul|©:droit d’auteur|ª:indicateur ordinal féminin|«:guillemet français ouvrant|¬:négation logique|®:marque déposée
    |¯:macron|°:degré|±:plus ou moins|²:exposant deux|³:exposant trois|´:accent aigu seul|µ:micro|¶:pied-de-mouche
    |·:point médian|¸:cédille seule|¹:exposant un|º:indicateur ordinal masculin|»:guillemet français fermant
    |¼:un quart|½:un demi|¾:trois quarts|¿:point d’interrogation inversé|×:multiplié par|÷:divisé par
    |ˆ:petit accent circonflexe|ˇ:caron seul|˘:brève seule|˙:point en chef seul|˚:rond en chef seul|˛:ogonek seul|˜:petit tilde
    |˝:double accent aigu seul|΄:tonos seul, un accent grec|΅:tréma et tonos seuls
    |–:tiret demi-cadratin|—:tiret cadratin|―:barre horizontale|‘:apostrophe culbutée|’:apostrophe courbe|‚:guillemet-virgule inférieur
    |“:guillemet anglais ouvrant|”:guillemet anglais fermant|„:guillemet double inférieur|†:obèle|‡:double obèle
    |•:puce|…:points de suspension|‰:pour mille|‹:guillemet simple ouvrant|›:guillemet simple fermant|⁄:barre de fraction
    |€:euro|№:numéro|™:marque commerciale|∂:dérivée partielle|∆:accroissement|∏:produit|∑:somme|√:racine carrée
    |∞:infini|∫:intégrale|≈:presque égal à|≠:différent de|≤:inférieur ou égal à|≥:supérieur ou égal à|◊:losange
    |،:virgule arabe|؛:point-virgule arabe|؟:point d’interrogation arabe`)
    .set('|', 'barre verticale').set(' ', 'espace').set('\u00a0', 'espace insécable').set('\u00ad', 'trait d’union conditionnel, invisible')
    .set('\u200c', 'antiliant sans largeur, invisible').set('\u200d', 'liant sans largeur, invisible')
    .set('\u200e', 'marque gauche à droite, invisible').set('\u200f', 'marque droite à gauche, invisible')
    .set('\uf8ff', 'logo d’Apple, visible seulement sur ses appareils');

  /* Les lettres latines qu'Unicode ne sépare pas en deux. */
  const LATINES = lire('æ:e dans l’a|œ:e dans l’o|ø:o barré|đ:d barré|ł:l barré|ð:eth, une lettre islandaise|þ:thorn, une lettre islandaise');
  const SANS_MAJUSCULE = lire('ß:eszett, le double s allemand|ı:i sans point|ƒ:f crochu, symbole du florin|ﬁ:ligature f et i|ﬂ:ligature f et l|ς:sigma final, lettre grecque');
  const GRECQUES = lire('α:alpha|β:bêta|γ:gamma|δ:delta|ε:epsilon|ζ:zêta|η:êta|θ:thêta|ι:iota|κ:kappa|λ:lambda|μ:mu|ν:nu|ξ:xi|ο:omicron|π:pi|ρ:rhô|σ:sigma|τ:tau|υ:upsilon|φ:phi|χ:khi|ψ:psi|ω:oméga');
  const CYRILLIQUES = lire(`а:a|б:bé|в:vé|г:gué|д:dé|е:ié|ж:jé|з:zé|и:i|й:i bref|к:ka|л:el|м:em|н:en|о:o|п:pé|р:er|с:es|т:té|у:ou|ф:ef|х:kha
    |ц:tsé|ч:tché|ш:cha|щ:chtcha|ъ:signe dur|ы:yéry|ь:signe mou|э:è|ю:iou|я:ia|ё:io|ђ:dié serbe|ѓ:guié macédonien|є:ié ukrainien|ѕ:dzé macédonien
    |і:i ukrainien|ї:yi ukrainien|ј:yé serbe|љ:lié serbe|њ:nié serbe|ћ:tié serbe|ќ:kié macédonien|ў:ou bref biélorusse|џ:djé serbe|ґ:gué ukrainien`);
  /* L'arabe n'a pas de majuscules. Un point sous une lettre latine note les consonnes emphatiques. */
  const ARABES = lire(`ء:hamza|آ:alif madda|أ:alif avec hamza au-dessus|ؤ:waw avec hamza|إ:alif avec hamza au-dessous|ئ:ya avec hamza|ا:alif|ب:ba
    |ة:ta marbouta|ت:ta|ث:tha|ج:jim|ح:ḥa|خ:kha|د:dal|ذ:dhal|ر:ra|ز:zay|س:sin|ش:chin|ص:ṣad|ض:ḍad|ط:ṭa|ظ:ẓa|ع:ayn|غ:ghayn|ف:fa|ق:qaf|ك:kaf
    |ل:lam|م:mim|ن:noun|ه:ha|و:waw|ى:alif maqsoura|ي:ya|ٹ:ṭé ourdou|پ:pé persan|چ:tché persan|ڈ:ḍal ourdou|ڑ:ṛé ourdou|ژ:jé persan
    |ک:kaf persan|گ:gaf persan|ں:noun sans point|ھ:hé à deux yeux, en ourdou|ہ:hé ourdou|ے:grand yé ourdou`);
  const SIGNES_ARABES = new Map(Object.entries({
    '\u0640': 'tatwil, un trait qui allonge le mot', '\u064b': 'fathatan', '\u064c': 'dammatan', '\u064d': 'kasratan', '\u064e': 'fatha', '\u064f': 'damma',
    '\u0650': 'kasra', '\u0651': 'chadda', '\u0652': 'soukoun',
  }));
  const ACCENTS = {
    '\u0300': 'accent grave', '\u0301': 'accent aigu', '\u0302': 'accent circonflexe', '\u0303': 'tilde', '\u0306': 'brève', '\u0307': 'point en chef',
    '\u0308': 'tréma', '\u030a': 'rond en chef', '\u030b': 'double accent aigu', '\u030c': 'caron', '\u0327': 'cédille', '\u0328': 'ogonek',
  };

  function de(c) {
    if (/^[0-9]$/.test(c)) return `chiffre ${c}`;
    if (SIGNES.has(c)) return SIGNES.get(c);
    if (SANS_MAJUSCULE.has(c)) return SANS_MAJUSCULE.get(c);
    if (SIGNES_ARABES.has(c)) return `${SIGNES_ARABES.get(c)}${c === '\u0640' ? '' : ', signe arabe'}`;
    if (ARABES.has(c)) return `${ARABES.get(c)}, lettre arabe`;
    const petite = c.toLowerCase(), casse = c === petite ? 'minuscule' : 'majuscule';
    if (LATINES.has(petite)) return `${LATINES.get(petite)}, ${casse}`;
    if (CYRILLIQUES.has(petite)) return `${CYRILLIQUES.get(petite)}, ${casse} cyrillique`;
    const [lettre, ...accents] = petite.normalize('NFD');
    const grecque = GRECQUES.get(lettre);
    if (!grecque && !/^[a-z]$/.test(lettre)) return '';
    // En grec, le seul accent d'aujourd'hui a son propre nom.
    const noms = accents.map(a => (grecque && a === '\u0301' ? 'tonos' : ACCENTS[a])).join(' et ');
    if (!noms && !grecque) return `${petite} ${casse}`;
    return `${grecque ?? lettre}${noms && ` ${noms}`}, ${casse}${grecque ? ' grecque' : ''}`;
  }
  return { de };
})();
