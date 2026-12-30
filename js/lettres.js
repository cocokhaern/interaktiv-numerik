/* Chapitre des lettres. Tout repose sur des tables : une liste de signes, où la place de chacun est
   son numéro. Encoder et décoder ne font que chercher dans ces listes. */
(() => {
  const { $, POLICE, hasard, milliers, pluriel, bits, hexa, creer, remplirCodes, choix, inactif } = Commun;
  const enHexa = octets => octets.map(hexa).join(' ');

  const ERREUR = String.fromCodePoint(0xfffd); // un losange avec « ? », signe officiel d'un octet illisible
  const INCONNU = [63]; // « ? » remplace un caractère absent de la table : l'information est perdue
  const TABLES = (() => {
    /* Le navigateur connaît déjà ces tables : on lui fait décoder les 256 octets
       possibles, et l'on obtient la liste des caractères. */
    const JEUX = {
      'Windows-1252': ['windows-1252', 'Europe de l’Ouest'],
      'Windows-1250': ['windows-1250', 'Europe centrale'],
      'Windows-1251': ['windows-1251', 'Cyrillique'],
      'Windows-1253': ['windows-1253', 'Grec'],
      'Windows-1256': ['windows-1256', 'Arabe'],
      'Mac Roman': ['macintosh', 'Ancien Mac'],
    };
    const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
    const essayer = t => { try { return utf8.decode(t); } catch { return null; } };
    /* « ecrire » transforme un caractère en octets. « lire » lit le début d'une
       suite et renvoie le caractère et le nombre d'octets consommés. */
    const tables = {
      'UTF-8': {
        region: 'Toutes les écritures',
        ecrire: c => [...new TextEncoder().encode(c)],
        lire: o => {
          for (let n = 1; n <= Math.min(4, o.length); n++) {
            const c = essayer(o.subarray(0, n));
            if (c) return [c, n];
          }
          return [ERREUR, 1];
        },
      },
    };
    for (const [nom, [code, region]] of Object.entries(JEUX)) {
      const signes = [...new TextDecoder(code).decode(Uint8Array.from({ length: 256 }, (_, i) => i))]
        // Au-delà de 127, quelques numéros sont vides : on les marque illisibles.
        .map((c, i) => i > 127 && /\p{Cc}/u.test(c) ? ERREUR : c);
      const numeros = new Map(signes.map((c, i) => [c, i]).filter(([c]) => c !== ERREUR));
      tables[nom] = {
        region, signes,
        ecrire: c => numeros.has(c) ? [numeros.get(c)] : INCONNU,
        lire: o => [signes[o[0]], 1],
      };
    }
    tables.ASCII = {
      region: 'Anglais',
      ecrire: c => c.codePointAt(0) < 128 ? [c.codePointAt(0)] : INCONNU,
      lire: o => [o[0] < 128 ? String.fromCharCode(o[0]) : ERREUR, 1],
    };
    return tables;
  })();
  function decoder(octets, table) {
    const lues = [];
    for (let i = 0; i < octets.length;) {
      const [c, n] = TABLES[table].lire(octets.subarray(i));
      lues.push({ c, n, debut: i });
      i += n;
    }
    return lues;
  }
  const cite = t => `«\u00a0${t}\u00a0»`;
  // Une espace ou un retour à la ligne serait invisible : on montre un symbole.
  const visible = c => /^[ \u00a0]$/.test(c) ? '␣' : c === '\n' ? '↵' : /^[\p{Cc}\p{Cf}]$/u.test(c) ? '·' : c;

  /* ---------- Tableaux de caractères ----------
     Une seule touche dans l'ordre de Tab, puis les flèches. Sans cela, il faudrait une centaine de
     pressions pour traverser le tableau. */
  function creerTable(hote, nombre, surChoix) {
    const touches = Array.from({ length: nombre }, (_, i) => {
      const b = creer('button', { type: 'button' });
      b.addEventListener('click', () => surChoix(i));
      return b;
    });
    hote.append(...touches);
    let choisie = 0;
    hote.addEventListener('keydown', e => {
      const colonnes = getComputedStyle(hote).gridTemplateColumns.split(' ').length;
      const pas = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -colonnes, ArrowDown: colonnes }[e.key];
      if (!pas) return;
      e.preventDefault(); // sinon la flèche ferait aussi défiler la page
      if (!touches[choisie + pas]) return;
      surChoix(choisie + pas);
      touches[choisie].focus();
    });
    function marquer(i) {
      choisie = i;
      touches.forEach((b, k) => {
        b.setAttribute('aria-pressed', String(k === i));
        b.tabIndex = k === i ? 0 : -1;
      });
    }
    return { touches, marquer };
  }
  /* Remplit une case : son numéro en petit, puis son signe. */
  function remplirCase(b, numero, signe, nom) {
    b.replaceChildren(creer('small', { textContent: numero }), ` ${signe}`);
    // Le nom lu reprend le texte affiché, puis le précise : « 7 BEL, sonnerie ».
    b.setAttribute('aria-label', `${numero} ${signe}${nom !== signe ? `, ${nom}` : ''}`);
  }
  /* 128 cases seraient trop petites pour un doigt. Sur téléphone, le CSS n'en montre donc qu'une
     moitié, celle du caractère choisi ; sur grand écran, il montre tout et cache ces deux boutons. */
  function creerMoities(boutons, table, debut, surChoix) {
    const actif = choix(boutons, [`${debut} à ${debut + 63}`, `${debut + 64} à ${debut + 127}`], m => surChoix(m));
    return m => { actif(m); table.dataset.moitie = m; };
  }
  /* Écrit un caractère en très grand, et le réduit seulement s'il dépasse de sa case, en largeur (un
     emoji, un signe cunéiforme) ou en hauteur. La case change avec la fenêtre et le zoom du
     navigateur, et la largeur d'un caractère avec la police de l'appareil : on mesure donc. */
  function agrandir(hote, texte) {
    const signe = creer('span', { textContent: texte });
    hote.replaceChildren(signe);
    const trop = Math.max(signe.offsetWidth / (hote.clientWidth * 0.92), signe.offsetHeight / hote.clientHeight);
    if (trop > 1) signe.style.fontSize = `${1 / trop}em`;
  }
  /* La fiche d'identité d'un caractère : son nom, ses nombres, son histoire. Elle n'existe qu'une fois
     dans la page, et change de place selon l'écran : sous les boutons au téléphone, à côté du grand
     caractère sur PC. Le CSS ne sait pas faire passer un élément d'une boîte à une autre. */
  const GRAND_ECRAN = matchMedia('(min-width:1000px)'); // la même limite que dans le CSS
  function creerFiche(glyphe) {
    const fiche = glyphe.closest('.atelier').querySelector('.fiche'), commandes = fiche.parentElement;
    const placer = () => GRAND_ECRAN.matches ? glyphe.after(fiche) : commandes.append(fiche);
    GRAND_ECRAN.addEventListener('change', placer);
    placer();
    let montre = '';
    // La place du caractère change avec la fenêtre : on le mesure alors à nouveau.
    new ResizeObserver(() => agrandir(glyphe, montre)).observe(glyphe);
    return signe => agrandir(glyphe, montre = signe);
  }
  /* Le titre d'une fiche. Sur PC, le caractère est déjà écrit en grand à côté : son rappel n'y reste
     que pour les lecteurs d'écran. */
  const titrer = (hote, signe, texte) => hote.replaceChildren(creer('span', { className: 'rappel', textContent: signe && `${signe}\u00a0: ` }), texte);
  const ligneTable = valeurs => creer('tr', {}, ...valeurs.map(textContent => creer('td', { textContent })));

  /* ---------- La table ASCII ---------- */
  function ascii() {
    // Les 32 premiers numéros et le 127 sont des commandes : sigle officiel, nom, et rôle des plus connues.
    const COMMANDES = [
      ['NUL', 'vide', 'Un octet à zéro. Beaucoup de logiciels s’en servent pour marquer la fin d’un texte.'],
      ['SOH', 'début d’en-tête'], ['STX', 'début du texte'], ['ETX', 'fin du texte', 'Sur un clavier, Ctrl + C envoie ce numéro à un terminal : c’est ainsi qu’on interrompt un logiciel.'],
      ['EOT', 'fin de transmission'], ['ENQ', 'demande de réponse'], ['ACK', 'bien reçu'],
      ['BEL', 'sonnerie', 'Elle faisait tinter une vraie cloche pour appeler l’opérateur. Un terminal bipe encore quand il la reçoit.'],
      ['BS', 'retour arrière', 'Le chariot reculait d’une case. C’est l’origine de la touche qui efface le caractère précédent.'],
      ['HT', 'tabulation', 'La touche Tab. Elle avance jusqu’à la prochaine colonne, pour aligner du texte.'],
      ['LF', 'nouvelle ligne', 'Le papier montait d’une ligne. C’est le retour à la ligne de macOS et de Linux. Windows écrit 13 puis 10.'],
      ['VT', 'tabulation verticale'], ['FF', 'nouvelle page', 'L’imprimante éjectait la feuille et passait à la suivante.'],
      ['CR', 'retour chariot', 'Le chariot revenait au début de la ligne. Windows l’écrit encore juste avant le 10, à chaque retour à la ligne.'],
      ['SO', 'autre jeu de signes'], ['SI', 'jeu de signes normal'], ['DLE', 'échappement de liaison'], ['DC1', 'commande d’appareil 1'], ['DC2', 'commande d’appareil 2'],
      ['DC3', 'commande d’appareil 3'], ['DC4', 'commande d’appareil 4'], ['NAK', 'mal reçu'], ['SYN', 'synchronisation'], ['ETB', 'fin de bloc'], ['CAN', 'annulation'],
      ['EM', 'fin du support'], ['SUB', 'remplacement'], ['ESC', 'échappement', 'La touche Échap. Dans un terminal, elle annonce aussi un ordre, par exemple pour changer la couleur du texte.'],
      ['FS', 'séparateur de fichiers'], ['GS', 'séparateur de groupes'], ['RS', 'séparateur d’enregistrements'], ['US', 'séparateur d’unités'],
    ];
    COMMANDES[127] = ['DEL', 'effacement', 'Sur un ruban perforé, percer les sept trous rayait un caractère. 127 est justement le numéro dont les sept bits valent 1.'];

    const signe = k => k === 32 ? 'espace' : COMMANDES[k]?.[0] ?? String.fromCharCode(k);
    const { touches, marquer } = creerTable($('c-table'), 128, afficher), montrerSigne = creerFiche($('c-glyphe'));
    const montrerMoitie = creerMoities($('c-moities'), $('c-table'), 0, m => afficher([48, 65][m])); // le 0, ou le A
    touches.forEach((b, k) => {
      remplirCase(b, k, k === 32 ? '␣' : signe(k), COMMANDES[k]?.[1] ?? signe(k));
      if (COMMANDES[k]) b.className = 'commande';
    });

    function afficher(n) {
      marquer(n);
      montrerMoitie(n >> 6);
      const c = signe(n), lettre = /^[a-z]$/i.test(c);
      // Pour une lettre, on montre toujours la majuscule puis la minuscule.
      const lignes = lettre ? [n & ~32, n | 32] : [n];
      $('c-code').replaceChildren(...lignes.map(k => ligneTable([signe(k), k, hexa(k), bits(k)])));
      const commande = COMMANDES[n];
      montrerSigne(n === 32 ? '␣' : c);
      $('c-nom').textContent = commande ? `Commande ${cite(commande[1])}` : Noms.de(String.fromCharCode(n));
      $('c-texte').textContent = commande ? commande[2] ?? 'Elle réglait le dialogue entre deux téléscripteurs, et on ne la croise presque plus.'
        : lettre ? `${lignes[0]} + 32 = ${lignes[1]}\u00a0: pour passer en minuscule, l’ordinateur fait une simple addition. Un seul bit change, celui qui vaut 32.`
        : n >= 48 && n <= 57 ? `Attention, le caractère «\u00a0${c}\u00a0» n’est pas le nombre ${c}\u00a0: c’est un signe, qui porte le numéro ${n}.`
        : n === 32 ? 'Même l’espace a son numéro, le 32. Pour un ordinateur, c’est un caractère comme un autre.'
        : 'La ponctuation et les symboles ont eux aussi leurs numéros.';
    }
    afficher(65);
  }

  /* ---------- Les tables étendues ---------- */
  function accents() {
    const noms = Object.keys(TABLES).filter(t => TABLES[t].signes);
    let jeu = 0, n = 233;
    const changer = k => { n = k + 128; afficher(); };
    const { touches, marquer } = creerTable($('x-table'), 128, changer), montrerSigne = creerFiche($('x-glyphe'));
    const nommer = c => c === ERREUR ? 'numéro sans caractère' : Noms.de(c);
    const montrerMoitie = creerMoities($('x-moities'), $('x-table'), 128, m => changer([0, 105][m])); // le €, ou le é
    // Chaque bouton montre ce que devient le même numéro dans sa table.
    const boutons = noms.map((nom, i) => {
      const signe = creer('b'), b = creer('button', { type: 'button' }, signe, ' ', TABLES[nom].region);
      b.addEventListener('click', () => { jeu = i; afficher(); });
      $('x-jeux').append(b);
      return { b, signe, signes: TABLES[nom].signes };
    });
    /* Ce que le lecteur risque vraiment : un texte écrit chez lui, ouvert avec la table d'ailleurs. */
    function constat() {
      const ici = TABLES[noms[0]].signes[n], ailleurs = TABLES[noms[jeu]].signes[n];
      if (!jeu) return 'C’est la table utilisée en France.';
      if (ici === ERREUR) return 'Ce numéro est vide en France.';
      if (ici === ailleurs) return `Les deux tables sont d’accord sur ${cite(visible(ici))}.`;
      return ailleurs === ERREUR ? `Un ${cite(visible(ici))} français n’y a aucun signe.` : `Un ${cite(visible(ici))} français s’y lit ${cite(visible(ailleurs))}.`;
    }
    function afficher() {
      const { signes } = TABLES[noms[jeu]];
      marquer(n - 128);
      montrerMoitie(n - 128 >> 6);
      touches.forEach((b, k) => {
        const c = signes[k + 128];
        remplirCase(b, k + 128, c === ERREUR ? '' : visible(c), nommer(c));
      });
      boutons.forEach(({ b, signe, signes }, i) => {
        b.setAttribute('aria-pressed', String(i === jeu));
        signe.textContent = signes[n] === ERREUR ? '∅' : visible(signes[n]);
      });
      $('x-code').replaceChildren(ligneTable([noms[jeu], n, hexa(n), bits(n)]));
      const c = signes[n];
      const dessine = c === ERREUR ? '' : montrer(c);
      titrer($('x-nom'), dessine, nommer(c));
      montrerSigne(dessine);
      $('x-texte').textContent = constat();
    }
    afficher();
  }

  /* ---------- Les écritures d'Unicode ----------
     Unicode range ses numéros par écriture. Chaque ligne donne le premier numéro, le dernier, le nom,
     et au besoin un numéro d'arrivée, là où commencent les lettres courantes. La liste n'est pas
     complète : elle garde les écritures que les appareils savent le plus souvent dessiner. */
  const ECRITURES = [
    [0x0, 0x7f, 'ASCII', 65], [0x80, 0xff, 'Accents d’Europe de l’Ouest', 233], [0x100, 0x24f, 'Autres accents latins'],
    [0x250, 0x2af, 'Alphabet phonétique'], [0x300, 0x36f, 'Accents à combiner'], [0x370, 0x3ff, 'Grec', 913],
    [0x400, 0x52f, 'Cyrillique', 1040], [0x530, 0x58f, 'Arménien', 0x531], [0x590, 0x5ff, 'Hébreu', 1488],
    [0x600, 0x6ff, 'Arabe', 1575], [0x700, 0x74f, 'Syriaque', 0x710], [0x780, 0x7bf, 'Thâna (Maldives)'],
    [0x7c0, 0x7ff, 'N’Ko (Afrique de l’Ouest)'], [0x900, 0x97f, 'Dévanagari (Inde, Népal)', 0x905], [0x980, 0x9ff, 'Bengali', 0x985],
    [0xa00, 0xa7f, 'Gourmoukhi (Pendjab)', 0xa05], [0xa80, 0xaff, 'Goudjarati', 0xa85], [0xb80, 0xbff, 'Tamoul', 0xb85],
    [0xc00, 0xc7f, 'Télougou', 0xc05], [0xc80, 0xcff, 'Kannada', 0xc85], [0xd00, 0xd7f, 'Malayalam', 0xd05],
    [0xd80, 0xdff, 'Singhalais', 0xd85], [0xe00, 0xe7f, 'Thaï', 0xe01], [0xe80, 0xeff, 'Lao', 0xe81], [0xf00, 0xfff, 'Tibétain', 0xf40],
    [0x1000, 0x109f, 'Birman'], [0x10a0, 0x10ff, 'Géorgien', 0x10d0], [0x1200, 0x137f, 'Éthiopien'], [0x13a0, 0x13ff, 'Cherokee'],
    [0x1400, 0x167f, 'Syllabaires autochtones du Canada'], [0x1680, 0x169f, 'Ogham (Irlande ancienne)', 0x1681], [0x16a0, 0x16ff, 'Runes'],
    [0x1780, 0x17ff, 'Khmer'], [0x1800, 0x18af, 'Mongol', 0x1820], [0x2000, 0x206f, 'Ponctuation', 0x2020], [0x20a0, 0x20cf, 'Monnaies'],
    [0x2190, 0x21ff, 'Flèches'], [0x2200, 0x22ff, 'Mathématiques'], [0x2500, 0x25ff, 'Formes géométriques', 0x25a0],
    [0x2600, 0x27bf, 'Symboles divers'], [0x2800, 0x28ff, 'Braille', 0x2801], [0x3040, 0x309f, 'Hiragana (Japon)', 0x3042],
    [0x30a0, 0x30ff, 'Katakana (Japon)', 0x30a2], [0x4e00, 0x9fff, 'Caractères chinois'], [0xac00, 0xd7af, 'Hangeul (Corée)'],
    [0x12000, 0x123ff, 'Cunéiforme'], [0x13000, 0x1342f, 'Hiéroglyphes égyptiens'], [0x1d100, 0x1d1ff, 'Musique', 0x1d11e],
    [0x1f000, 0x1f0ff, 'Mah-jong, dominos et cartes'], [0x1f300, 0x1f64f, 'Emojis', 0x1f600], [0x1f680, 0x1f6ff, 'Transports et panneaux'],
    [0x1f900, 0x1f9ff, 'Emojis plus récents', 0x1f980],
  ].map(([premier, dernier, nom, arrivee = premier]) => ({ premier, dernier, nom, arrivee }));
  const ecritureDe = numero => ECRITURES.find(e => numero >= e.premier && numero <= e.dernier);
  const estLibre = c => /[\p{Cn}\p{Cc}\p{Cf}]/u.test(c);
  // Un accent à combiner se pose sur une lettre : on lui prête un cercle pointillé.
  const montrer = c => /\p{M}/u.test(c) ? `◌${c}` : visible(c);

  // Un octet dans sa case, toujours en hexadécimal, décimal et binaire à la fois.
  const caseOctet = o => creer('p', { className: 'un-octet' }, creer('strong', { textContent: hexa(o) }), creer('span', { textContent: o }), creer('span', { textContent: bits(o) }));

  /* ---------- Unicode et UTF-8 ---------- */
  function unicode() {
    const SIGNES = [
      ['A', 'Son numéro est celui d’ASCII. UTF-8 l’écrit en un seul octet, et les anciens fichiers anglais restent donc lisibles.'],
      ['é', 'Après 127, UTF-8 passe à deux octets. C’est pourquoi un accent se remarque tout de suite quand on se trompe de table.'],
      ['€', 'L’euro n’existait pas quand les premières tables ont été dessinées. Unicode lui a simplement donné une place de plus.'],
      ['中', 'Ce caractère veut dire «\u00a0milieu\u00a0» en chinois. Comme la plupart des caractères chinois, il prend trois octets.'],
      ['𒀀', 'Ce signe cunéiforme, tracé dans l’argile il y a plus de 4\u00a0000 ans, voulait dire «\u00a0eau\u00a0» en sumérien. Plus personne ne parle cette langue.'],
      ['😀', 'Un emoji est un caractère comme un autre. Son numéro est si grand qu’il lui faut quatre octets, le maximum.'],
    ];
    const actif = choix($('v-signes'), SIGNES.map(([c]) => c), i => { $('v-libre').value = ''; afficher(...SIGNES[i]); });
    const montrerSigne = creerFiche($('v-glyphe'));
    // Un caractère sans histoire préparée : on dit seulement combien de place il prend.
    const decrire = c => `UTF-8 l’écrit en ${pluriel(TABLES['UTF-8'].ecrire(c).length, 'octet')}.`;
    function afficher(c, texte = decrire(c)) {
      const numero = c.codePointAt(0), famille = ecritureDe(numero);
      actif(SIGNES.findIndex(([signe]) => signe === c));
      montrerSigne(montrer(c));
      $('v-octets').replaceChildren(...TABLES['UTF-8'].ecrire(c).map(caseOctet));
      titrer($('v-numero'), montrer(c), `numéro ${milliers(numero)}`);
      $('v-famille').textContent = famille ? `Famille\u00a0: ${famille.nom}` : '';
      $('v-texte').textContent = texte;
    }
    $('v-libre').addEventListener('input', () => {
      /* Le dernier caractère tapé compte : il suffit de taper, sans effacer. On ne réécrit pas la case
         pendant la frappe, car cela couperait la saisie de certains claviers (accents, chinois). */
      const c = [...$('v-libre').value.normalize('NFC')].filter(x => !/[\u{fe0f}\u{200d}]/u.test(x)).at(-1);
      if (c) afficher(c, SIGNES.find(([signe]) => signe === c)?.[1]);
    });
    /* Aucun appareil n'a de police pour tout Unicode. Affiché en très grand, un caractère manquant ne
       montrerait qu'un petit carré, ou rien : on le compare donc à un numéro qui n'en désigne aucun. */
    const essai = creer('canvas', { width: 40, height: 40 }).getContext('2d', { willReadFrequently: true });
    function dessin(c) {
      essai.clearRect(0, 0, 40, 40);
      essai.font = `24px ${POLICE}`;
      essai.fillText(c, 4, 28);
      return essai.getImageData(0, 0, 40, 40).data.join();
    }
    const VIDE = dessin(''), MANQUANT = dessin('\u{10ffff}');
    // Certains navigateurs refusent, par discrétion, de relire un canevas : même un A y paraît vide. On accepte alors tout.
    const lisible = dessin('A') !== VIDE;
    const seDessine = c => !lisible || ![VIDE, MANQUANT].includes(dessin(c));
    /* On tire d'abord l'écriture, puis le caractère : un tirage direct ne donnerait presque que du
       chinois et du coréen, qui occupent la plus grande part de la table. */
    $('v-hasard').addEventListener('click', () => {
      let c;
      do {
        const { premier, dernier } = ECRITURES[hasard(ECRITURES.length)];
        c = String.fromCodePoint(premier + hasard(dernier - premier + 1));
      } while (estLibre(c) || /\p{Z}/u.test(c) || !seDessine(c));
      $('v-libre').value = c;
      afficher(c);
    });
    afficher(...SIGNES[1]);
  }

  /* ---------- Complément : UTF-8, UTF-16 et UTF-32 ---------- */
  function comparerFormats() {
    // Écrit un numéro sur n octets, le plus grand d'abord : c'est l'ordre dans lequel on lit un nombre.
    const surOctets = (v, n) => Array.from({ length: n }, (_, i) => Math.floor(v / 256 ** (n - 1 - i)) % 256);
    const FORMATS = [
      ['UTF-8', c => TABLES['UTF-8'].ecrire(c)],
      // En JavaScript, un texte est déjà une suite de morceaux de 16 bits.
      ['UTF-16', c => Array.from({ length: c.length }, (_, i) => surOctets(c.charCodeAt(i), 2)).flat()],
      ['UTF-32', c => surOctets(c.codePointAt(0), 4)],
    ];
    const SIGNES = ['A', 'é', '中', '😀'];
    const actif = choix($('f-signes'), SIGNES, afficher);
    function afficher(i) {
      actif(i);
      $('f-formats').replaceChildren(...FORMATS.map(([nom, ecrire]) => creer('div', {}, creer('b', { textContent: nom }), ...ecrire(SIGNES[i]).map(caseOctet))));
    }
    afficher(1);
  }

  /* Dessine les octets par groupes. Un groupe se ferme dès que les lettres écrites
     et les lettres lues s'arrêtent sur le même octet : il montre donc une erreur
     de découpage d'un seul tenant, et peut passer à la ligne sans rien couper. */
  function dessinerOctets(hote, ecrites, octets, lues) {
    hote.replaceChildren();
    const finEcrites = new Map(), finLues = new Map();
    let i = 0;
    for (const e of ecrites) { finEcrites.set(i, e); i += e.octets.length; }
    for (const l of lues) finLues.set(l.debut, l);
    let groupe, debut = 0, finE = 0, finL = 0;
    const poser = (balise, texte, rangee, col, n, classe) => {
      const e = creer(balise, { textContent: texte, className: classe });
      e.style.gridArea = `${rangee} / ${col} / auto / span ${n}`;
      groupe.append(e);
      return e;
    };
    for (let k = 0; k < octets.length; k++) {
      if (k >= finE && k >= finL) {
        groupe = creer('div', { className: 'groupe' });
        hote.append(groupe);
        debut = k;
      }
      const col = k - debut + 1, e = finEcrites.get(k), l = finLues.get(k);
      if (e) { poser('b', visible(e.c), 1, col, e.octets.length, e.octets.length > 1 ? 'large' : ''); finE = k + e.octets.length; }
      if (l) {
        const juste = finEcrites.get(k)?.c === l.c;
        poser('b', visible(l.c), 3, col, l.n, !juste ? 'faux' : l.n > 1 ? 'large' : '');
        finL = k + l.n;
      }
      const multiple = [...groupe.children].some(x => x.classList.contains('large') && x.style.gridRowStart === '1' && finE > k);
      poser('span', octets[k], 2, col, 1, `code ${multiple ? 'large' : ''}`).append(creer('small', { textContent: hexa(octets[k]) }));
    }
    // Le nom de chaque rangée, en tête, avec les mêmes boîtes que les signes pour rester aligné.
    groupe = creer('div', { className: 'groupe noms' });
    hote.prepend(groupe);
    if (ecrites.length) poser('b', 'Écrit', 1, 1, 1, '');
    poser('span', 'Décimal', 2, 1, 1, 'code').append(creer('small', { textContent: 'Hexa' }));
    poser('b', 'Lu', 3, 1, 1, '');
    hote.setAttribute('aria-label', `${pluriel(octets.length, 'octet')}\u00a0: ${[...octets].join(', ')}`);
    ajuster(hote);
  }
  const encoder = (texte, table) => [...texte].map(c => ({ c, octets: TABLES[table].ecrire(c) }));
  /* Les octets restent aussi grands que possible, mais tous visibles : on essaie des cases de plus
     en plus petites jusqu'à ce que tout tienne dans la hauteur donnée par le CSS. */
  function ajuster(hote) {
    const mesure = nom => parseFloat(getComputedStyle(hote).getPropertyValue(nom));
    const surUneLigne = () => hote.firstElementChild.offsetTop === hote.lastElementChild.offsetTop;
    /* Réduit les cases tant qu'il le faut, sans passer sous « minimum ». Dit si elle y est arrivée. */
    function reduire(convient, minimum) {
      for (let cote = mesure('--cote-max'); cote >= minimum; cote -= 2) {
        hote.style.setProperty('--cote', `${cote}px`);
        if (convient()) return true;
      }
      return false;
    }
    const tientEnHauteur = () => hote.scrollHeight <= hote.clientHeight + 1;
    // « --cote-ligne » n'existe que là où l'on préfère une seule ligne. Sinon, on ne regarde que la hauteur.
    if (!reduire(() => surUneLigne() && tientEnHauteur(), mesure('--cote-ligne') || Infinity)) reduire(tientEnHauteur, 18);
  }
  const ajusterAuRedimensionnement = hote => new ResizeObserver(() => ajuster(hote)).observe(hote);

  /* ---------- Encoder avec une table, décoder avec une autre ---------- */
  function deuxTables() {
    for (const [id, defaut] of [['b-ecrit', 'UTF-8'], ['b-lecture', 'Windows-1252']]) {
      $(id).append(...Object.keys(TABLES).map(t => new Option(t, t, t === defaut, t === defaut)));
    }

    function expliquer(lettres, lues, ecrit, lu) {
      const speciale = lettres.find(l => l.c.codePointAt(0) > 127);
      if (!lettres.length) return 'Écrivez quelque chose pour voir ses octets.';
      if (!speciale) return 'Il n’y a ici que des caractères d’ASCII. Leurs numéros sont les mêmes dans toutes ces tables\u00a0: le texte se lit bien partout. Ajoutez un accent pour voir la différence.';
      const perdu = lettres.find(l => l.octets === INCONNU);
      if (perdu) return `La table ${ecrit} n’a pas de numéro pour ${cite(perdu.c)}. Un «\u00a0?\u00a0» a pris sa place dans le fichier\u00a0: aucune table ne pourra retrouver le caractère.`;
      if (ecrit === lu) return `La même table a servi pour encoder et pour décoder\u00a0: le texte est intact. Ici, ${cite(speciale.c)} occupe ${pluriel(speciale.octets.length, 'octet')}.`;
      // La première lettre abîmée sert d'exemple.
      let i = 0;
      const abimee = lettres.find(l => {
        const lue = lues.find(x => x.debut === i);
        i += l.octets.length;
        return lue?.c !== l.c || lue.n !== l.octets.length;
      });
      if (!abimee) return `Par chance, ces caractères portent les mêmes numéros en ${ecrit} et en ${lu}. Le texte est intact.`;
      const { c, octets } = abimee, lue = lues.find(x => x.debut === i - octets.length);
      if (lu === 'ASCII') return `${cite(c)} est noté avec un octet supérieur à 127. ASCII s’arrête à 127\u00a0: le signe ${ERREUR} marque chaque octet illisible.`;
      // Il arrive que des octets voisins forment par hasard une écriture UTF-8 valable : « Ã© » se lit « é ».
      if (lu === 'UTF-8' && lue.c !== ERREUR) return `En ${ecrit}, ${cite(c)} est un seul octet, ${octets[0]}. En UTF-8, cet octet et ${lue.n > 2 ? 'les suivants' : 'le suivant'} forment par hasard un autre caractère, ${cite(lue.c)}. Le fichier, lui, est intact\u00a0: décodez-le en ${ecrit}.`;
      if (lu === 'UTF-8') return `En ${ecrit}, ${cite(c)} est un seul octet, ${octets[0]}. En UTF-8, un octet supérieur à 127 ne va jamais seul\u00a0: le signe ${ERREUR} marque l’erreur. Le fichier, lui, est intact\u00a0: décodez-le en ${ecrit}.`;
      const vu = octets.map(o => TABLES[lu].lire([o])[0]).join('');
      if (ecrit === 'UTF-8') return `En UTF-8, ${cite(c)} occupe ${octets.length} octets\u00a0: ${octets.join(', ')}. Avec ${lu}, chaque octet est une lettre, et on lit ${cite(vu)}. Les octets sont pourtant intacts\u00a0: décodez-les en UTF-8.`;
      return `Le numéro ${octets[0]} désigne ${cite(c)} en ${ecrit}, mais ${vu === ERREUR ? 'rien du tout' : cite(vu)} en ${lu}. L’octet est le même, seule la table change.`;
    }

    function afficher() {
      const ecrit = $('b-ecrit').value, lu = $('b-lecture').value;
      // NFC : un « é » tapé comme « e » + accent devient un seul caractère.
      const lettres = encoder($('b-texte').value.normalize('NFC'), ecrit);
      const octets = Uint8Array.from(lettres.flatMap(l => l.octets));
      const lues = decoder(octets, lu);
      $('b-note').textContent = expliquer(lettres, lues, ecrit, lu);
      dessinerOctets($('b-octets'), lettres, octets, lues);
    }
    for (const id of ['b-texte', 'b-ecrit', 'b-lecture']) $(id).addEventListener('input', afficher);
    ajusterAuRedimensionnement($('b-octets'));
    afficher();
  }

  /* ---------- Relire ou convertir ----------
     L'état d'un fichier ouvert tient en deux choses : ses octets, et la table avec laquelle le
     logiciel les lit. Relire change la table, convertir change les octets. */
  function relireOuConvertir() {
    const JUSTE = 'Été', MONTRES = 24;
    const origine = () => ({ octets: Uint8Array.from(encoder(JUSTE, 'UTF-8').flatMap(l => l.octets)), table: 'Windows-1252' });
    let etat = origine();
    const DEPART = 'Le fichier est sain, mais il est lu avec la mauvaise table. Essayez les boutons\u00a0: un seul répare le mot.';
    let note = DEPART;
    const texte = (table = etat.table) => decoder(etat.octets, table).map(l => l.c).join('');
    // Tant qu'une table au moins redonne le mot, il suffit de relire pour réparer.
    const reparable = () => Object.keys(TABLES).some(t => texte(t) === JUSTE);

    function afficher() {
      const lues = decoder(etat.octets, etat.table);
      $('e-texte').textContent = texte();
      // Convertir plusieurs fois un texte mal lu le fait enfler : on n'en montre que le début.
      dessinerOctets($('e-octets'), [], etat.octets.subarray(0, MONTRES), lues.filter(l => l.debut + l.n <= MONTRES));
      // Il n'y a pas de texte « écrit » auquel comparer : aucune lettre n'est marquée fausse.
      $('e-octets').querySelectorAll('.faux').forEach(x => x.classList.remove('faux'));
      $('e-etat').textContent = `Lu en ${etat.table}, ${etat.octets.length} octets`;
      $('e-note').textContent = note;
    }
    function relire(table) {
      if (table === etat.table) return `Le fichier est déjà lu en ${table}. Rien ne change.`;
      etat = { ...etat, table };
      return `Les ${etat.octets.length} octets n’ont pas bougé. ` + (texte() === JUSTE
        ? 'Avec la bonne table, le texte est réparé.'
        : reparable() ? 'Le texte paraît abîmé, mais rien n’est perdu\u00a0: on peut encore relire avec une autre table.'
        : 'Relire ne suffit plus\u00a0: l’erreur a été enregistrée dans les octets lors de la conversion. Reprenez le fichier d’origine.');
    }
    function convertir(table) {
      const avant = etat.octets, affiche = texte();
      const lettres = encoder(affiche, table);
      etat = { octets: Uint8Array.from(lettres.flatMap(l => l.octets)), table };
      const change = avant.join() !== etat.octets.join();
      let t = change ? `Le fichier a été réécrit\u00a0: ${avant.length} octets avant, ${etat.octets.length} maintenant. ` : 'Ces octets étaient déjà les bons, le fichier est identique. ';
      if (lettres.some(l => l.octets === INCONNU)) return t + `Les signes absents de ${table} sont devenus des «\u00a0?\u00a0». Cette fois, l’information est perdue.`;
      if (affiche !== JUSTE && reparable()) return t + 'Vous avez converti un texte mal lu, mais ces octets redonnent le bon mot avec une autre table.';
      if (affiche !== JUSTE) return t + 'Attention, vous avez converti un texte mal lu. L’erreur est maintenant enregistrée dans les octets.';
      return t + 'Le texte affiché est resté le même\u00a0: c’est une vraie conversion.';
    }
    document.querySelectorAll('[data-geste]').forEach(b => b.addEventListener('click', () => {
      note = (b.dataset.geste === 'relire' ? relire : convertir)(b.dataset.table);
      afficher();
    }));
    $('e-origine').addEventListener('click', () => {
      etat = origine();
      note = DEPART;
      afficher();
    });
    afficher();
    ajusterAuRedimensionnement($('e-octets'));
  }

  /* ---------- Complément : la mécanique d'UTF-8 ---------- */
  function mecanique() {
    function afficher() {
      // On garde le dernier caractère tapé : il suffit de taper sans effacer.
      // Un signe comme 👍🏽 assemble plusieurs numéros Unicode : on détaille alors le premier.
      const signe = [...new Intl.Segmenter('fr').segment($('u-car').value.normalize('NFC'))].at(-1)?.segment ?? '';
      const [c, ...suite] = signe;
      if (!c) { $('u-bits').textContent = ''; $('u-texte').textContent = 'Tapez un caractère, avec ou sans accent.'; return; }
      const octets = TABLES['UTF-8'].ecrire(c);
      $('u-bits').replaceChildren(...octets.flatMap(o => {
        const b = bits(o), n = b.indexOf('0') + 1; // l'annonce va jusqu'au premier 0
        return [creer('span', { className: 'annonce', textContent: b.slice(0, n) }), `${b.slice(n)} `];
      }));
      $('u-texte').textContent = octets.length === 1
        ? `${cite(c)} fait partie d’ASCII. Son octet commence par 0, ce qui annonce un caractère d’un seul octet.`
        : `${cite(c)} occupe ${octets.length} octets\u00a0: ${octets.join(', ')}. Le premier commence par ${'1'.repeat(octets.length)}0\u00a0: autant de 1 que d’octets. Les suivants commencent par 10, qui signale la suite d’un caractère. Les bits blancs, mis bout à bout, donnent le numéro Unicode, ${c.codePointAt(0)}.`;
      if (suite.length) $('u-texte').textContent = `${cite(signe)} assemble ${suite.length + 1} caractères Unicode. Voici le premier. ${$('u-texte').textContent}`;
    }
    $('u-car').addEventListener('input', afficher);
    afficher();
  }

  /* ---------- Complément : se promener dans Unicode ----------
     Les écritures sont mises bout à bout, par pages de 64 cases. Une page est décrite par son
     premier numéro et par l'écriture à laquelle elle appartient. */
  function atlas() {
    const TAILLE = 64;
    const PAGES = ECRITURES.flatMap(e => Array.from({ length: Math.ceil((e.dernier - e.premier + 1) / TAILLE) }, (_, i) => ({ ecriture: e, debut: e.premier + i * TAILLE })));
    let page = 0, n = 0;
    const { touches, marquer } = creerTable($('a-table'), TAILLE, k => { n = PAGES[page].debut + k; afficher(); });
    $('a-bloc').append(...ECRITURES.map(({ nom }) => new Option(nom)));
    // Une écriture ne remplit pas toujours sa dernière page : au-delà, les cases restent vides.
    const dessin = k => {
      const c = String.fromCodePoint(k);
      return k > PAGES[page].ecriture.dernier || estLibre(c) ? '' : montrer(c);
    };
    function aller(numero) {
      n = numero;
      page = PAGES.findIndex(({ debut, ecriture }) => n >= debut && n < debut + TAILLE && n <= ecriture.dernier);
      afficher();
    }
    function afficher() {
      const { debut, ecriture } = PAGES[page], octets = TABLES['UTF-8'].ecrire(String.fromCodePoint(n));
      touches.forEach((b, k) => remplirCase(b, debut + k, dessin(debut + k), dessin(debut + k) || 'vide'));
      marquer(n - debut);
      $('a-bloc').selectedIndex = ECRITURES.indexOf(ecriture);
      remplirCodes($('a-codes'), [
        ['Numéro', `${milliers(n)}, noté U+${n.toString(16).toUpperCase().padStart(4, '0')}`],
        ['Décimal', octets.join(' ')], ['Hexadécimal', enHexa(octets)], ['Binaire', octets.map(o => bits(o)).join(' ')],
      ]);
      inactif($('a-avant'), page === 0);
      inactif($('a-apres'), page === PAGES.length - 1);
    }
    $('a-avant').addEventListener('click', () => aller(PAGES[page - 1].debut));
    $('a-apres').addEventListener('click', () => aller(PAGES[page + 1].debut));
    $('a-bloc').addEventListener('change', e => aller(ECRITURES[e.target.selectedIndex].arrivee));
    aller(ECRITURES[1].arrivee);
  }

  ascii();
  accents();
  unicode();
  comparerFormats();
  deuxTables();
  relireOuConvertir();
  mecanique();
  atlas();
})();
