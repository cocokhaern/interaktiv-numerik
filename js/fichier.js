/* Chapitre du fichier. Les octets ne sont pas une illustration : ce fichier en fabrique un vrai BMP,
   le même que celui du bouton « Télécharger », et tout le reste de la page le lit. */
(() => {
  const {
    $, REDUIT, POLICE, milliers, bits, hexa, rgb, codeHexa, encreSur, creer, remplirCodes, toile, carre,
  } = Commun;
  const minuscules = t => t.toLowerCase().replace(/[^a-z0-9]/g, '');
  const cite = t => `«\u00a0${t}\u00a0»`;

  const BMP = (() => {
    const { L, H, pixels } = Images.TOUCAN, ENTETE = 54;
    /* Le format veut des lignes dont la longueur est un multiple de 4 octets, quitte à
       les compléter par des zéros. Avec 24 pixels, soit 72 octets, il n'y a rien à ajouter. */
    const LIGNE = Math.ceil(L * 3 / 4) * 4;
    const octets = new Uint8Array(ENTETE + LIGNE * H);
    /* DataView écrit des nombres sur plusieurs octets. Son dernier argument, true,
       demande l'ordre « petit bout d'abord » (little-endian) imposé par le format. */
    const ecrire = new DataView(octets.buffer);
    octets.set([66, 77]);                          // « BM »
    ecrire.setUint32(2, octets.length, true);      // taille du fichier
    ecrire.setUint32(10, ENTETE, true);            // début des pixels
    ecrire.setUint32(14, 40, true);                // taille de la seconde partie de l'en-tête
    ecrire.setInt32(18, L, true);
    ecrire.setInt32(22, H, true);                  // une hauteur positive veut dire « du bas vers le haut »
    ecrire.setUint16(26, 1, true);
    ecrire.setUint16(28, 24, true);                // 24 bits par pixel
    ecrire.setUint32(34, LIGNE * H, true);         // taille des pixels
    ecrire.setInt32(38, 2835, true);               // 2835 pixels par mètre, soit 72 par pouce
    ecrire.setInt32(42, 2835, true);
    pixels.forEach((c, i) => {
      const ligne = H - 1 - Math.floor(i / L);     // la dernière ligne de l'image est écrite en premier
      octets.set(c.toReversed(), ENTETE + ligne * LIGNE + i % L * 3); // bleu, vert, rouge
    });
    return { octets, ENTETE };
  })();

  /* Les champs de l'en-tête, dans l'ordre du fichier. « faux » donne la valeur
     fausse à essayer, et l'effet qu'elle a sur un logiciel qui lit l'image. */
  const CHAMPS = [
    { n: 2, titre: 'La signature', role: 'Les lettres B et M de la table ASCII. Un logiciel lit d’abord ces deux octets pour reconnaître le format.',
      faux: { octets: [80, 77], refus: true, effet: 'Avec «\u00a0PM\u00a0», le logiciel ne reconnaît plus un BMP. Il refuse d’ouvrir le fichier.' } },
    { n: 4, titre: 'La taille du fichier', unite: 'octets', role: 'La longueur totale, pour vérifier que rien ne manque, par exemple après un téléchargement interrompu.',
      faux: { valeur: 9999, effet: 'Beaucoup de logiciels n’utilisent pas ce champ pour dessiner\u00a0: l’image s’affiche quand même.' } },
    { n: 2, titre: 'Une première réserve', role: 'Deux octets laissés à zéro. Le format les met à la disposition du logiciel qui crée l’image.',
      faux: { valeur: 7, effet: 'Aucun effet\u00a0: ces octets sont ignorés à la lecture.' } },
    { n: 2, titre: 'Une seconde réserve', role: 'Deux autres octets libres, eux aussi laissés à zéro.',
      faux: { valeur: 7, effet: 'Aucun effet\u00a0: ces octets sont ignorés à la lecture.' } },
    { n: 4, titre: 'L’adresse des pixels', unite: 'octets à sauter', role: 'Comme un numéro de page dans un sommaire, elle dit où trouver le premier pixel. Avant lui, il y a les 14 octets de la première partie et les 40 de la seconde.',
      faux: { valeur: 55, effet: 'Un seul octet de décalage, et tout glisse\u00a0: le vert est pris pour du bleu, le rouge pour du vert. Les couleurs n’ont plus de sens.' } },
    { n: 4, titre: 'La taille de la seconde partie', unite: 'octets', role: '40 octets, ces quatre-là compris. Il existe des versions plus longues\u00a0: ce nombre annonce donc quels champs vont suivre.',
      faux: { valeur: 41, refus: true, effet: 'Aucune version ne mesure 41 octets. Le logiciel ne sait plus lire la suite et abandonne.' } },
    { n: 4, titre: 'La largeur', unite: 'pixels', role: 'Le nombre de pixels avant d’aller à la ligne. C’est l’information qui manquait à la file du chapitre de l’image.',
      faux: { valeur: 20, effet: 'Avec 20 au lieu de 24, chaque ligne s’arrête quatre pixels trop tôt. L’image part en biais.' } },
    { n: 4, titre: 'La hauteur', unite: 'pixels', role: 'Le nombre de lignes. S’il est positif, la première ligne du fichier est celle du bas.',
      faux: { valeur: -16, effet: 'Avec −16, le logiciel lit la première ligne comme celle du haut. Le toucan a la tête en bas.' } },
    { n: 2, titre: 'Le nombre de plans', role: 'Il vaut toujours 1. C’est un héritage d’anciens matériels, qui rangeaient l’image en plusieurs couches.',
      faux: { valeur: 3, refus: true, effet: 'Le format impose 1. Un logiciel strict refuse donc le fichier.' } },
    { n: 2, titre: 'Les bits par pixel', unite: 'bits', role: 'C’est la profondeur de couleur. 24 bits font trois octets\u00a0: un pour le bleu, un pour le vert, un pour le rouge.',
      faux: { valeur: 32, effet: 'Le logiciel prend quatre octets par pixel au lieu de trois. Les couleurs se décalent, et les pixels manquent avant la fin.' } },
    { n: 4, titre: 'La compression', role: '0 veut dire «\u00a0aucune\u00a0»\u00a0: les pixels sont écrits tels quels. C’est ce qui nous permet de les lire à l’œil nu.',
      faux: { valeur: 4, refus: true, effet: '4 annonce des pixels compressés en JPEG. Le logiciel essaie de les décompresser et échoue.' } },
    { n: 4, titre: 'La taille des pixels', unite: 'octets', role: '16 lignes de 24 pixels, à trois octets chacun. Sans compression, ce champ est facultatif et peut valoir zéro.',
      faux: { valeur: 0, effet: 'Aucun effet ici\u00a0: le logiciel refait le calcul lui-même.' } },
    { n: 4, titre: 'La finesse horizontale', unite: 'pixels par mètre', role: 'Elle indique quelle taille donner à l’image sur le papier. 2\u00a0835 pixels par mètre correspondent à 72 par pouce.',
      faux: { valeur: 300, effet: 'À l’écran, rien ne change. Imprimée, l’image serait bien plus large.' } },
    { n: 4, titre: 'La finesse verticale', unite: 'pixels par mètre', role: 'La même indication, dans le sens de la hauteur.',
      faux: { valeur: 300, effet: 'À l’écran, rien ne change. Imprimée, l’image serait bien plus haute.' } },
    { n: 4, titre: 'Les couleurs de la palette', role: 'Les images qui ont peu de couleurs les listent une fois, puis y renvoient par un numéro. Ici, chaque pixel contient sa propre couleur\u00a0: d’où ce zéro.',
      faux: { valeur: 5, effet: 'Aucun effet visible ici\u00a0: les pixels ne renvoient à aucune palette.' } },
    { n: 4, titre: 'Les couleurs importantes', role: 'Il aidait les vieux écrans, limités à quelques couleurs, à choisir lesquelles garder. 0 veut dire que toutes comptent.',
      faux: { valeur: 5, effet: 'Aucun effet\u00a0: les logiciels actuels l’ignorent.' } },
  ];
  let debut = 0;
  for (const c of CHAMPS) {
    c.debut = debut;
    debut += c.n;
    c.octets = [...BMP.octets.subarray(c.debut, debut)];
    // Petit bout d'abord : le premier octet compte les unités, le deuxième les 256.
    c.valeur = c.octets.reduce((s, o, i) => s + o * 256 ** i, 0);
  }

  /* Un petit lecteur de BMP, qui obéit à la lettre à l'en-tête. En lui donnant
     un fichier au champ faussé, on obtient l'erreur réelle et non un dessin truqué. */
  function lireBmp(o) {
    const v = new DataView(o.buffer);
    const debut = v.getUint32(10, true), largeur = v.getInt32(18, true), hauteur = v.getInt32(22, true), parPixel = v.getUint16(28, true) / 8;
    const ligne = Math.ceil(largeur * parPixel / 4) * 4, H = Math.abs(hauteur), sortie = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < largeur; x++) {
      const i = debut + (hauteur > 0 ? H - 1 - y : y) * ligne + x * parPixel;
      sortie.push(i + 2 < o.length ? [o[i + 2], o[i + 1], o[i]] : null); // null : le fichier est fini
    }
    return { largeur, hauteur: H, sortie };
  }
  // Peint les pixels lus par lireBmp, chacun sur « t » points de côté.
  function peindre(g, { largeur, sortie }, t) {
    sortie.forEach((p, i) => {
      if (!p) return;
      g.fillStyle = rgb(p);
      carre(g, i % largeur, Math.floor(i / largeur), t);
    });
  }

  /* ---------- La lecture animée ---------- */
  function lecture() {
    const { L, H } = Images.TOUCAN, { octets, ENTETE } = BMP;
    // On lit seulement les pixels, un par étape. « pos » est le numéro du pixel en cours.
    const etapes = Array.from({ length: L * H }, (_, i) => ({ debut: ENTETE + i * 3, ligne: Math.floor(i / L), x: i % L }));
    const FIN = etapes.length;
    const couleur = e => [...octets.subarray(e.debut, e.debut + 3)].reverse(); // bleu, vert, rouge remis à l'endroit
    const rang = e => H - 1 - e.ligne; // la première ligne lue est celle du bas
    /* Les premiers pixels passent lentement, pour qu'on lise leurs octets. La lecture accélère
       ensuite peu à peu, et l'image entière se dessine en une trentaine de secondes.
       Au bout d'une ligne, elle marque un temps : on voit pourquoi elle remonte. */
    const DUREES = { depart: 900, fin: 25, part: 0.88, ligne: 600 }; // en millisecondes ; « part » est ce qu'on garde de la durée à chaque pixel
    let pos = 0, duree = DUREES.depart, minuterie = 0, defile = 0, idFlux = 0;

    const image = $('f-image');
    image.innerHTML = '<i></i>'.repeat(L * H);
    const cellules = [...image.children];

    /* --- Le ruban d'octets : une tête de lecture fixe, et les octets qui défilent --- */
    const CASE = 84, HAUT = 165, BIT = CASE / 8; // chaque bit a la même place, et les octets se touchent
    // L'ordre du fichier est bleu, vert, rouge. Chaque octet est écrit dans la couleur de sa lumière.
    const LUMIERES = [['bleu', '#8fb2ff'], ['vert', '#3fd873'], ['rouge', '#ff7d76']];
    const place = k => k * 3 * CASE; // où commence un pixel sur le ruban
    const centre = () => pos === FIN ? place(FIN) : place(pos) + 1.5 * CASE;

    /* Au-dessus du ruban, là où finit une ligne de l'image. Le ruban, lui, ne s'interrompt pas :
       dans le fichier, rien ne sépare deux lignes. */
    function dessinerRetour(g, x) {
      g.fillStyle = g.strokeStyle = '#fff';
      g.font = `600 15px ${POLICE}`;
      g.textAlign = 'right';
      g.fillText(`${L} pixels lus`, x - 20, 15);
      g.textAlign = 'left';
      g.fillText('à la ligne\u00a0!', x + 20, 15);
      g.textAlign = 'center';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x + 11, 2); g.lineTo(x + 11, 11); g.lineTo(x - 11, 11);
      g.moveTo(x - 5, 5); g.lineTo(x - 11, 11); g.lineTo(x - 5, 17);
      g.stroke();
    }
    function dessinerPixel(g, k, x) {
      const e = etapes[k], c = couleur(e);
      // Une seule bande : la couleur que donnent ensemble les trois octets, et son code.
      g.fillStyle = rgb(c);
      g.fillRect(x + 1, 25, 3 * CASE - 2, 26);
      g.fillStyle = encreSur(c);
      g.font = `700 19px ${POLICE}`;
      g.fillText(codeHexa(c), x + 1.5 * CASE, 45);
      LUMIERES.forEach(([nom, encre], i) => {
        const o = octets[e.debut + i], m = x + (i + 0.5) * CASE;
        g.fillStyle = encre;
        g.font = `500 14px ${POLICE}`;
        g.fillText(nom, m, 67);
        g.font = `700 30px ${POLICE}`;
        g.fillText(hexa(o), m, 97);
        g.fillStyle = '#fff';
        g.font = `600 18px ${POLICE}`;
        g.fillText(o, m, 121);
        // Les bits se suivent sans espace. Leur couleur dit à quel octet ils appartiennent.
        g.fillStyle = encre;
        [...bits(o)].forEach((b, n) => g.fillText(b, x + i * CASE + (n + 0.5) * BIT, 148));
      });
    }
    function dessinerFlux() {
      // Le ruban est composé sur 165 de haut, puis agrandi ou réduit avec la scène.
      const { g, l: largeur, h: hauteur } = toile($('f-flux')), zoom = hauteur / HAUT, l = largeur / zoom;
      g.scale(zoom, zoom);
      g.textAlign = 'center';
      const x0 = l / 2 - defile;
      for (let k = 0; k < FIN; k++) {
        const x = x0 + place(k);
        if (x + 3 * CASE + 120 < 0) continue; // déjà sorti par la gauche
        if (x > l + 120) break;
        g.globalAlpha = k <= pos ? 1 : 0.55;
        dessinerPixel(g, k, x);
        if (etapes[k].x === L - 1 && k < FIN - 1) dessinerRetour(g, x + 3 * CASE);
      }
      g.globalAlpha = 1;
      if (pos < FIN) { // le cadre de lecture entoure les trois octets du pixel en cours
        g.strokeStyle = '#fff';
        g.lineWidth = 2;
        g.strokeRect(x0 + place(pos), 22, 3 * CASE, HAUT - 27);
      }
    }
    function glisser() {
      cancelAnimationFrame(idFlux);
      const pas = () => {
        const reste = centre() - defile;
        if (REDUIT.matches || Math.abs(reste) < 2) defile = centre();
        else {
          // On parcourt une part du chemin restant : le mouvement ralentit en arrivant.
          defile += reste * (Math.abs(reste) > 40 * CASE ? 0.3 : 0.14);
          idFlux = requestAnimationFrame(pas);
        }
        dessinerFlux();
      };
      idFlux = requestAnimationFrame(pas);
    }

    /* --- Le détail du pixel lu --- */
    function decrire(e) {
      if (!e) return ['Tous les pixels sont lus', `${milliers(FIN * 3)} octets ont donné ${FIN} pixels.`];
      const titre = `Pixel ${pos + 1} sur ${FIN}\u00a0: ligne ${rang(e) + 1}, colonne ${e.x + 1}`;
      if (e.x < L - 1) return [titre, `Rouge, vert, bleu, dans l’ordre\u00a0: ${codeHexa(couleur(e))}`];
      return [titre, `${L} pixels lus\u00a0: ${rang(e) ? 'on passe à la ligne' : 'l’image est finie'}.`];
    }
    function afficher() {
      const e = etapes[pos];
      cellules.forEach(c => { c.style.background = ''; c.className = ''; });
      etapes.forEach((p, k) => {
        if (k > pos) return;
        const c = cellules[rang(p) * L + p.x];
        c.style.background = rgb(couleur(p));
        // La ligne qui vient de se remplir se souligne d'un trait, le temps de passer à la suivante.
        if (e?.x === L - 1 && p.ligne === e.ligne) c.className = 'pleine';
        if (k === pos) c.className = 'ici';
      });
      const [titre, texte] = decrire(e);
      $('f-titre').textContent = titre;
      $('f-texte').textContent = texte;
      // Le ruban est un dessin : un lecteur d'écran reçoit ici les mêmes octets.
      $('f-octets').textContent = e ? LUMIERES.map(([nom], k) => {
        const v = octets[e.debut + k];
        return `${nom}\u00a0: ${v}, ${hexa(v)}, ${bits(v)}`;
      }).join('. ') : '';
      $('f-pos').value = pos;
      $('f-pos').setAttribute('aria-valuetext', titre);
      $('f-lire').textContent = minuterie ? 'Pause' : pos === FIN || pos === 0 ? 'Lire les pixels' : 'Reprendre';
      glisser();
    }
    function pause() {
      clearTimeout(minuterie);
      minuterie = 0;
      $('f-lu').setAttribute('aria-live', 'polite');
    }
    function aller(k) {
      pause();
      pos = Math.min(FIN, Math.max(0, k));
      afficher();
    }
    function tic() {
      pos++;
      if (pos < FIN) {
        minuterie = setTimeout(tic, etapes[pos].x === L - 1 ? Math.max(duree, DUREES.ligne) : duree);
        duree = Math.max(DUREES.fin, duree * DUREES.part);
      } else pause();
      afficher();
    }
    $('f-lire').addEventListener('click', () => {
      if (minuterie) return aller(pos);
      // Pendant la lecture, un lecteur d'écran serait submergé d'annonces.
      $('f-lu').setAttribute('aria-live', 'off');
      if (pos === FIN) defile = 0;
      if (pos === FIN || pos === 0) pos = -1;
      duree = DUREES.depart;
      tic();
    });
    $('f-pos').max = FIN;
    $('f-pos').addEventListener('input', e => aller(+e.target.value));
    image.addEventListener('click', e => {
      const i = cellules.indexOf(e.target);
      if (i >= 0) aller(etapes.findIndex(p => p.x === i % L && rang(p) === Math.floor(i / L)));
    });
    $('f-taille').textContent = milliers(octets.length);
    $('f-telecharger').href = URL.createObjectURL(new Blob([octets], { type: 'image/bmp' }));
    new ResizeObserver(dessinerFlux).observe($('f-flux'));
    document.fonts.ready.then(dessinerFlux);
    defile = centre();
    afficher();
  }

  /* ---------- L'en-tête, champ par champ ---------- */
  function entete() {
    let choisi = 6, fausse = false; // on ouvre sur la largeur, le champ le plus parlant
    // Le plan du fichier : les deux parties de l'en-tête, puis tout le reste.
    $('q-plan').innerHTML = [['Première partie', 14], ['Seconde partie', 40], ['Les pixels', BMP.octets.length - BMP.ENTETE]]
      .map(([nom, n]) => `<div><b>${nom}</b>${milliers(n)} octets</div>`).join('');
    const boutons = CHAMPS.map((champ, i) => {
      // Une case par octet. Le premier champ de la seconde partie commence une ligne.
      const b = creer('button', { type: 'button', className: champ.debut === 14 ? 'partie' : '' }, ...champ.octets.map(() => creer('span')));
      b.style.setProperty('--octets', champ.n);
      b.addEventListener('click', () => { choisi = i; fausse = false; afficher(); });
      return b;
    });
    $('q-champs').append(...boutons);

    function fausser(c) {
      const o = BMP.octets.slice(), v = new DataView(o.buffer);
      if (c.faux.octets) o.set(c.faux.octets, c.debut);
      else if (c.n === 2) v.setUint16(c.debut, c.faux.valeur, true);
      else v.setInt32(c.debut, c.faux.valeur, true);
      return o;
    }
    // « 182 + 4 × 256 = 1 206 octets » : le calcul n'est montré que s'il y a plus d'un octet à compter.
    function ecrire(valeur, montres, unite = '') {
      const calcul = valeur > 255 ? `${montres[0]} + ${montres[1]} × 256 = ` : '';
      return `${calcul}${milliers(valeur).replace('-', '−')} ${unite}`.trim();
    }
    function dessiner() {
      const { g, l, h } = toile($('q-image')), c = CHAMPS[choisi];
      if (fausse && c.faux.refus) {
        g.strokeStyle = g.fillStyle = '#fff';
        g.lineWidth = 3;
        const m = Math.min(l, h) * 0.16;
        g.beginPath();
        g.moveTo(l / 2 - m, h * 0.4 - m); g.lineTo(l / 2 + m, h * 0.4 + m);
        g.moveTo(l / 2 + m, h * 0.4 - m); g.lineTo(l / 2 - m, h * 0.4 + m);
        g.stroke();
        g.font = `600 18px ${POLICE}`;
        g.textAlign = 'center';
        g.fillText('Fichier illisible', l / 2, h * 0.8);
        return;
      }
      peindre(g, lireBmp(fausse ? fausser(c) : BMP.octets), l / Images.TOUCAN.L);
    }
    function afficher() {
      const c = CHAMPS[choisi];
      // Une valeur fausse s'écrit aussi dans la grille : c'est bien le fichier que l'on modifie.
      const octets = fausse ? fausser(c) : BMP.octets;
      boutons.forEach((b, i) => {
        const { debut, n, titre } = CHAMPS[i], ecrits = [...octets.subarray(debut, debut + n)].map(hexa);
        ecrits.forEach((t, k) => { b.children[k].textContent = t; });
        b.setAttribute('aria-label', `${ecrits.join(' ')}\u00a0: ${titre}`);
        b.setAttribute('aria-pressed', String(i === choisi));
      });
      // On signale la partie dont on parle, et les pixels quand le champ donne leur adresse.
      [...$('q-plan').children].forEach((d, i) => d.classList.toggle('ici', i === (choisi < 5 ? 0 : 1) || (i === 2 && choisi === 4)));
      const montres = [...octets.subarray(c.debut, c.debut + c.n)];
      const valeur = fausse && c.faux.valeur !== undefined ? c.faux.valeur : c.valeur;
      remplirCodes($('q-codes'), [
        ['Place', `${c.debut + 1} à ${c.debut + c.n}`],
        ['Hexa', montres.map(hexa).join(' ')],
        ['Décimal', montres.join(' ')],
        ['Binaire', montres.map(v => bits(v)).join(' ')],
      ]);
      $('q-titre').textContent = `${c.titre}\u00a0: ${choisi === 0 ? cite(String.fromCharCode(...montres)) : ecrire(valeur, montres, c.unite)}`;
      $('q-texte').textContent = fausse ? c.faux.effet : c.role;
      $('q-fausser').checked = fausse;
      dessiner();
    }
    $('q-fausser').addEventListener('change', e => { fausse = e.target.checked; afficher(); });
    new ResizeObserver(dessiner).observe($('q-image'));
    document.fonts.ready.then(dessiner);
    afficher();
  }

  /* ---------- L'extension ----------
     L'état est l'extension choisie. Le nom, l'icône et le logiciel qui s'ouvre en dépendent ;
     les octets, jamais. */
  function extension() {
    const SIGNATURE = cite('BM');
    const refus = signature => ext => `Un fichier .${ext} commence par ${cite(signature)}. Ici, le logiciel trouve ${SIGNATURE}, et refuse donc de l’ouvrir. Le toucan est pourtant intact.`;
    const image = () => `Le fichier commence toujours par ${SIGNATURE}, comme un BMP. Un logiciel qui lit ces lettres l’affiche, un autre peut le refuser.`;
    const son = () => 'Un lecteur de musique y cherche du son, et n’en trouve pas. Le toucan est pourtant intact.';
    const bureau = refus('PK'); // un document Office récent est un fichier ZIP
    // Ce que chaque extension annonce : l'icône, ce que montre le logiciel, et l'explication.
    const CONNUES = {
      bmp: ['Image', 'image', () => `Cette fois, le nom dit vrai\u00a0: le fichier commence par ${SIGNATURE}, comme tous les BMP.`],
      jpg: ['Image', 'image', image], jpeg: ['Image', 'image', image], png: ['Image', 'image', image], gif: ['Image', 'image', image],
      txt: ['Texte', 'texte', () => 'Un éditeur de texte lit chaque octet comme une lettre. Le toucan est intact, mais on ne le reconnaît plus\u00a0!'],
      mp3: ['Son', 'refus', son], wav: ['Son', 'refus', son],
      pdf: ['PDF', 'refus', refus('%PDF')], zip: ['ZIP', 'refus', bureau],
      docx: ['Texte', 'refus', bureau], xlsx: ['Tableur', 'refus', bureau], pptx: ['Présen\u00adtation', 'refus', bureau],
      exe: ['Logiciel', 'refus', () => 'Windows essaie de lancer un logiciel, n’en trouve pas, et affiche une erreur. Le toucan est pourtant intact.'],
    };
    const EXEMPLES = ['bmp', 'jpg', 'txt', 'mp3', 'pdf'];
    // Les mêmes octets, lus comme des lettres. Les commandes, invisibles, laissent un blanc.
    const enLettres = new TextDecoder('windows-1252').decode(BMP.octets.subarray(0, 400)).replace(/[\u0000-\u001f\u007f-\u009f]+/g, ' ');
    let ext = 'jpg';

    const boutons = EXEMPLES.map(e => {
      const b = creer('button', { type: 'button', className: 'btn', textContent: `.${e}` });
      b.addEventListener('click', () => { $('x-libre').value = ext = e; afficher(); });
      return b;
    });
    $('x-exemples').append(...boutons);
    // Les titres des trois rangées, puis une colonne par octet.
    $('x-octets').append(...['Décimal', 'Hexa', 'Binaire'].map(textContent => creer('b', { textContent })),
      ...[...BMP.octets.subarray(0, 14)].flatMap(o => [o, hexa(o), bits(o)]).map(textContent => creer('span', { textContent })));

    function dessiner() {
      const { g, l, h } = toile($('x-image')), { L, H } = Images.TOUCAN, t = Math.min(l / L, h / H);
      g.translate((l - t * L) / 2, (h - t * H) / 2);
      peindre(g, lireBmp(BMP.octets), t);
    }
    function afficher() {
      const [type, vue, dire] = CONNUES[ext] ?? ['?', 'inconnu', () => ext
        ? `Si aucun logiciel n’est associé à ${cite(`.${ext}`)}, l’ordinateur demande lequel utiliser. Avec un logiciel de dessin, le toucan réapparaît.`
        : 'Sans extension, l’ordinateur ne sait plus quel logiciel ouvrir, et vous le demande. Le toucan est pourtant intact.'];
      const masque = $('x-masquer').checked && ext in CONNUES; // une extension inconnue reste toujours visible
      $('x-type').textContent = type;
      $('x-nom').textContent = masque || !ext ? 'toucan' : `toucan.${ext}`;
      $('x-image').hidden = vue !== 'image';
      $('x-contenu').hidden = vue === 'image';
      $('x-contenu').textContent = { texte: enLettres, refus: 'Fichier illisible', inconnu: 'Avec quel logiciel l’ouvrir\u00a0?' }[vue] ?? '';
      $('x-texte').textContent = dire(ext);
      boutons.forEach((b, i) => b.setAttribute('aria-pressed', String(EXEMPLES[i] === ext)));
      if (vue === 'image') dessiner();
    }
    $('x-libre').addEventListener('input', e => { ext = minuscules(e.target.value); afficher(); });
    $('x-masquer').addEventListener('change', afficher);
    new ResizeObserver(() => { if (!$('x-image').hidden) dessiner(); }).observe($('x-image'));
    afficher();
  }

  lecture();
  entete();
  extension();
})();
