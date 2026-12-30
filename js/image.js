/* Chapitre de l'image. Dans chaque atelier, l'état est un nombre ou un tableau de nombres, et
   « afficher » redessine tout à partir de lui. Les gestes du visiteur modifient l'état, jamais
   l'affichage directement. */
(() => {
  const { $, borner, rgb, codeHexa, couleurEnLettres, chiffrer, creer, remplirCodes, inactif, lieu, creerGrille, toile, carre, transition, demonstration, choix, pluriel, milliers } = Commun;
  const { TOUCAN, PAYSAGE, BALLON, peindreToucan } = Images;

  /* Dessine des pixels les uns à côté des autres, sur toute la largeur du canevas. */
  function dessinerFile(canevas, pixels) {
    const { g, l, h } = toile(canevas), d = devicePixelRatio;
    const bord = i => Math.round(i * l / pixels.length * d) / d; // calé sur les points de l'écran
    pixels.forEach((c, i) => {
      g.fillStyle = rgb(c);
      g.fillRect(bord(i), 0, bord(i + 1) - bord(i), h);
    });
  }

  /* Les trois octets d'un pixel, et leur place parmi ceux de toute l'image. */
  const placeDans = (i, total) => `octets ${i * 3 + 1} à ${i * 3 + 3}, sur ${total * 3}`;

  /* ============================================================ Des pixels bout à bout */
  function partieLargeur() {
    const IMAGES = [
      { nom: 'Un animal', sujet: 'le toucan', image: TOUCAN },
      { nom: 'Un paysage', sujet: 'le lac au couchant', image: PAYSAGE },
      { nom: 'Un objet', sujet: 'la montgolfière', image: BALLON },
    ];
    const TOTAL = 384, MAX = 36; // la largeur du canevas, comptée en pixels de l'image
    const curseur = $('r-largeur');
    let choisie = IMAGES[0], largeur = MAX;
    let arreterMouvement = () => {};
    const replier = n => Array.from({ length: TOTAL }, (_, i) => [i % n, Math.floor(i / n)]);
    let positions = replier(largeur); // où chaque pixel est dessiné en ce moment

    /* Les trois images suivent la même largeur. Chacune devient nette à la sienne : c'est bien
       la largeur qui compte, et elle change d'une image à l'autre. */
    const vignettes = IMAGES.map(choix => {
      const canevas = creer('canvas');
      canevas.setAttribute('aria-hidden', 'true');
      const bouton = creer('button', { type: 'button' }, choix.nom, canevas);
      bouton.addEventListener('click', () => { arreter(); choisir(choix); });
      $('r-images').append(bouton);
      return { choix, canevas, bouton };
    });

    function dessiner(canevas, pixels, places) {
      const { g, l } = toile(canevas), c = l / MAX;
      places.forEach(([x, y], i) => {
        g.fillStyle = rgb(pixels[i]);
        carre(g, x, y, c);
      });
    }
    const dessinerImage = () => dessiner($('r-image'), choisie.image.pixels, positions);
    function dessinerVignettes() {
      const places = replier(largeur);
      vignettes.forEach(v => dessiner(v.canevas, v.choix.image.pixels, places));
    }
    function constat() {
      const { sujet, image: { L } } = choisie, n = largeur;
      if (n === L) return `Voici ${sujet}, sur ${TOTAL / L} lignes. Les nombres n’ont pas changé, on va simplement à la ligne au bon endroit.`;
      if (n === L * 2) return 'C’est le double de la bonne largeur. L’image apparaît en deux exemplaires écrasés, côte à côte.';
      if (Math.abs(n - L) <= 2) return `Vous y êtes presque\u00a0! Chaque ligne commence trop ${n < L ? 'tôt' : 'tard'}, et l’image penche.`;
      return 'Les lignes ne tombent pas l’une sous l’autre, et l’image est brouillée.';
    }
    function afficher() {
      curseur.value = $('r-valeur').textContent = largeur;
      $('r-texte').textContent = constat();
      vignettes.forEach(v => v.bouton.setAttribute('aria-pressed', String(v.choix === choisie)));
      dessinerFile($('r-file'), choisie.image.pixels);
      dessinerImage();
      dessinerVignettes();
    }
    function changerLargeur(n, duree = 450) {
      const depart = positions, arrivee = replier(n);
      largeur = n;
      afficher();
      arreterMouvement();
      arreterMouvement = transition(duree, p => {
        const q = 1 - (1 - p) ** 3; // rapide au départ, doux à l'arrivée
        positions = arrivee.map(([x, y], i) => [depart[i][0] + (x - depart[i][0]) * q, depart[i][1] + (y - depart[i][1]) * q]);
        dessinerImage();
      });
    }
    function choisir(choix) {
      choisie = choix;
      changerLargeur(MAX, 0);
    }

    const arreter = demonstration($('r-animer'), () => {
      $('r-texte').setAttribute('aria-live', 'off'); // sinon chaque largeur serait annoncée
      const gestes = [];
      for (let n = MAX; n >= choisie.image.L; n--) gestes.push({ duree: 520, faire: () => changerLargeur(n, 380) });
      return gestes;
    }, () => $('r-texte').setAttribute('aria-live', 'polite'));
    curseur.addEventListener('input', () => { arreter(); changerLargeur(+curseur.value); });
    choisir(IMAGES[0]);
    // Un canevas ne se redessine pas seul quand sa taille change.
    new ResizeObserver(afficher).observe($('r-image'));
  }

  /* ============================================================ Créer une image */
  function partieCreer() {
    const N = 8, BLANC = [255, 255, 255];
    const PALETTE = [['Rouge', [226, 62, 52]], ['Orange', [244, 171, 37]], ['Jaune', [255, 224, 77]], ['Vert', [63, 170, 95]], ['Bleu', [47, 111, 208]], ['Violet', [120, 72, 160]], ['Noir', [26, 20, 32]], ['Blanc', BLANC]];
    const SOURIRE = ['.OJJJJO.', 'OJJJJJJO', 'JJNJJNJJ', 'JJNJJNJJ', 'JJJJJJJJ', 'JNJJJJNJ', 'OJNNNNJO', '.OJJJJO.'].join('');
    const TEINTES = { J: PALETTE[2][1], O: PALETTE[1][1], N: PALETTE[6][1] };
    const vide = () => Array(N * N).fill(BLANC);
    let image = vide(), couleur = PALETTE[0][1], choisi = 0;
    let ecrit = false; // le dernier geste a-t-il posé un pixel ?

    const { cases, marquer } = creerGrille($('t-toile'), N, N, {
      surClic: i => { arreter(); peindre(i); },
      surFleche: i => { arreter(); choisi = i; ecrit = false; afficher(); },
    });
    /* À la souris, on peut peindre en glissant. Au doigt, glisser fait défiler la page.
       La case de départ est peinte dès l'appui : un glissé qui finit ailleurs ne la « clique » pas. */
    cases.forEach((b, i) => {
      const glisser = e => { if (e.pointerType === 'mouse' && e.buttons === 1) { arreter(); peindre(i); } };
      b.addEventListener('pointerdown', glisser);
      b.addEventListener('pointerenter', glisser);
    });
    $('t-toile').addEventListener('dragstart', e => e.preventDefault());
    const boutons = PALETTE.map(([nom, c]) => {
      const b = creer('button', { type: 'button' });
      chiffrer(b, c);
      b.setAttribute('aria-label', `${nom}\u00a0: ${c.join(' ')}`);
      b.addEventListener('click', () => { arreter(); choisir(c); });
      $('t-couleurs').append(b);
      return b;
    });

    function choisir(c) {
      couleur = c;
      ecrit = false;
      afficher();
    }
    function peindre(i) {
      choisi = i;
      image = image.with(i, couleur);
      ecrit = true;
      afficher();
    }
    function afficher() {
      image.forEach((c, i) => {
        chiffrer(cases[i], c);
        cases[i].setAttribute('aria-label', `${lieu(i, N)}\u00a0: ${c.join(' ')}`);
      });
      marquer(choisi);
      dessinerFile($('t-file'), image);
      boutons.forEach((b, k) => b.setAttribute('aria-pressed', String(codeHexa(PALETTE[k][1]) === codeHexa(couleur))));
      $('t-choix').value = codeHexa(couleur).toLowerCase();
      $('t-titre').textContent = ecrit ? `Pixel écrit, ${lieu(choisi, N)}` : 'Couleur choisie';
      const place = ecrit ? placeDans(choisi, N * N) : 'posez un pixel';
      remplirCodes($('t-codes'), [...couleurEnLettres(couleur), ['Dans la file', place]]);
    }

    /* L'ordinateur suit les gestes d'une personne : il prend une couleur, pose
       tous les pixels de cette couleur, puis change de couleur. */
    const arreter = demonstration($('t-demo'), () => {
      image = vide();
      return Object.entries(TEINTES).flatMap(([lettre, teinte]) => [
        { duree: 1300, faire: () => choisir(teinte) },
        ...[...SOURIRE].flatMap((c, i) => c === lettre ? [{ duree: 100, faire: () => peindre(i) }] : []),
      ]);
    });
    $('t-choix').addEventListener('input', e => {
      arreter();
      choisir(e.target.value.slice(1).match(/../g).map(x => parseInt(x, 16)));
    });
    $('t-effacer').addEventListener('click', () => {
      arreter();
      image = vide();
      choisi = 0;
      choisir(couleur);
    });
    afficher();
    new ResizeObserver(() => dessinerFile($('t-file'), image)).observe($('t-file'));
  }

  /* ============================================================ Retoucher */

  /* Un filtre reçoit les trois nombres d'un pixel. Il renvoie, pour chaque lumière,
     le résultat brut (avant limitation entre 0 et 255) et l'écriture du calcul. */
  const FILTRES = (() => {
    const plus = n => v => [v + n, n < 0 ? `${v} − ${-n}` : `${v} + ${n}`];
    const pareil = v => [v, String(v)];
    const eteindre = v => [0, `${v} × 0`];
    const contraste = v => [Math.round((v - 128) * 1.5 + 128), `(${v} − 128) × 1,5 + 128`];
    const parLumiere = (...f) => c => c.map((v, k) => f[k](v));
    // Certains filtres mélangent les trois lumières : chaque résultat est une somme pesée.
    const melanger = parts => c => parts.map(poids => [
      Math.round(poids.reduce((s, p, k) => s + p * c[k], 0)),
      poids.map((p, k) => `${String(p).replace('.', ',')}×${c[k]}`).join(' + '),
    ]);
    const gris = [0.3, 0.59, 0.11]; // l'œil est plus sensible au vert qu'au bleu
    return [
      { nom: 'Éclaircir', detail: '+ 30 partout', calcul: parLumiere(plus(30), plus(30), plus(30)) },
      { nom: 'Assombrir', detail: '− 30 partout', calcul: parLumiere(plus(-30), plus(-30), plus(-30)) },
      { nom: 'Contraster', detail: 'écarter du milieu', calcul: parLumiere(contraste, contraste, contraste) },
      { nom: 'Inverser', detail: '255 − valeur', calcul: c => c.map(v => [255 - v, `255 − ${v}`]), note: 'Inversez encore une fois\u00a0: l’image revient.' },
      { nom: 'Réchauffer', detail: 'rouge\u00a0+\u00a030, bleu\u00a0−\u00a030', calcul: parLumiere(plus(30), pareil, plus(-30)) },
      { nom: 'Refroidir', detail: 'rouge\u00a0−\u00a030, bleu\u00a0+\u00a030', calcul: parLumiere(plus(-30), pareil, plus(30)) },
      { nom: 'Noir et blanc', detail: 'trois nombres égaux', calcul: melanger([gris, gris, gris]), note: 'Le vert compte le plus, car notre œil y est le plus sensible.' },
      { nom: 'Sépia', detail: 'vieille photo', calcul: melanger([[0.4, 0.8, 0.2], [0.3, 0.7, 0.2], [0.3, 0.5, 0.1]]) },
      { nom: 'Garder le rouge', detail: 'vert et bleu à zéro', calcul: parLumiere(pareil, eteindre, eteindre) },
      { nom: 'Retourner', detail: 'changer de place' }, // sans calcul : seul l'ordre des pixels change
    ];
  })();

  function partieRetoucher() {
    const LUMIERES = ['Rouge', 'Vert', 'Bleu'];
    const { L, H, pixels: origine } = BALLON;
    const loupe = $('i-loupe'), cadre = $('i-cadre');
    let image = origine;
    let choisi = 6 * L + 5;   // le pixel dont on détaille le calcul, sur la toile du ballon
    let passe = [];           // états précédents, pour « Annuler »
    let compte = null;        // dernier calcul montré : { titre, lignes, note }

    for (const filtre of FILTRES) {
      const b = creer('button', { type: 'button', className: 'btn' }, filtre.nom, creer('small', { textContent: filtre.detail }));
      b.addEventListener('click', () => appliquer(filtre));
      $('i-filtres').append(b);
    }
    const { cases, marquer } = creerGrille($('i-grille'), L, H, { surClic: choisir, surFleche: choisir });
    // Au doigt, un pixel de l'image est trop petit pour être visé : on l'atteint par la loupe.
    loupe.addEventListener('click', e => {
      const voisin = e.target.closest('[data-i]');
      if (voisin) choisir(+voisin.dataset.i);
    });

    function choisir(i) {
      choisi = i;
      compte = null;
      afficher();
    }
    function remplacer(nouvelle, nouveauCompte) {
      passe.push(image);
      image = nouvelle;
      compte = nouveauCompte;
      afficher();
    }
    function appliquer(filtre) {
      if (filtre.calcul) calculer(filtre); else retourner(filtre);
    }
    function calculer({ nom, calcul, note }) {
      const deborde = ([brut]) => brut !== borner(brut);
      const resultats = image.map(calcul);
      const perdus = resultats.filter(r => r.some(deborde)).length;
      const bilan = perdus
        ? `${perdus} ${perdus > 1 ? 'pixels' : 'pixel'} sur ${L * H} ${perdus > 1 ? 'ont' : 'a'} buté sur 0 ou 255\u00a0: ces nuances sont perdues.`
        : note ?? `Même calcul pour les ${L * H} pixels.`;
      remplacer(resultats.map(r => r.map(([brut]) => borner(brut))), {
        titre: nom,
        note: bilan,
        lignes: regrouper(resultats[choisi].map(([brut, ecriture]) => {
          if (ecriture === String(brut)) return `${brut}, inchangé`;
          const fin = deborde([brut]) ? ` → ${borner(brut)}` : '';
          return `${ecriture} = ${String(brut).replace('-', '−')}${fin}`;
        })),
      });
    }
    /* Une ligne par lumière, ou une seule quand le calcul est le même pour les trois. */
    function regrouper(calculs) {
      return new Set(calculs).size === 1 ? [['Les trois', calculs[0]]] : calculs.map((c, k) => [LUMIERES[k], c]);
    }
    function retourner({ nom }) {
      const miroir = i => i - i % L + (L - 1 - i % L), source = miroir(choisi);
      remplacer(image.map((_, i) => image[miroir(i)]), {
        titre: nom,
        note: 'Aucun nombre n’a changé\u00a0: les pixels ont seulement changé de place.',
        lignes: [['Avant', `colonne ${source % L + 1}`], ['Après', `colonne ${choisi % L + 1}`], ['Couleur', codeHexa(image[source])]],
      });
    }

    function afficher() {
      image.forEach((c, i) => {
        chiffrer(cases[i], c);
        cases[i].setAttribute('aria-label', `${lieu(i, L)}\u00a0: ${c.join(' ')}`);
      });
      marquer(choisi);
      afficherLoupe();
      $('i-titre').textContent = compte?.titre ?? `Pixel choisi, ${lieu(choisi, L)}`;
      remplirCodes($('i-calcul'), compte?.lignes ?? [...couleurEnLettres(image[choisi]), ['Dans la file', placeDans(choisi, L * H)]]);
      $('i-note').textContent = compte?.note ?? 'Choisissez un pixel ou un filtre.';
      inactif($('i-annuler'), !passe.length);
      inactif($('i-origine'), image.every((c, i) => codeHexa(c) === codeHexa(origine[i])));
    }
    const borne = (v, max) => Math.min(max, Math.max(0, v));
    /* La loupe agrandit le pixel choisi et ses voisins, sans sortir de l'image. */
    function afficherLoupe() {
      const style = getComputedStyle(loupe);
      const colonnes = +style.getPropertyValue('--colonnes'), lignes = +style.getPropertyValue('--lignes');
      const x0 = borne(choisi % L - (colonnes - 1) / 2, L - colonnes);
      const y0 = borne(Math.floor(choisi / L) - (lignes - 1) / 2, H - lignes);
      loupe.replaceChildren(...Array.from({ length: colonnes * lignes }, (_, k) => {
        const i = (y0 + Math.floor(k / colonnes)) * L + x0 + k % colonnes;
        const voisin = creer('div', { className: i === choisi ? 'ici' : '' });
        voisin.dataset.i = i;
        chiffrer(voisin, image[i]);
        return voisin;
      }));
      const part = (n, total) => `${n / total * 100}%`;
      Object.assign(cadre.style, { left: part(x0, L), top: part(y0, H), width: part(colonnes, L), height: part(lignes, H) });
    }
    $('i-annuler').addEventListener('click', () => { image = passe.pop(); compte = null; afficher(); });
    $('i-origine').addEventListener('click', () => remplacer(origine, null));
    addEventListener('resize', afficherLoupe); // la loupe montre plus de pixels sur grand écran
    afficher();
  }

  /* ============================================================ Compléments */
  /* Un canevas dont chaque point est un pixel de l'image : c'est le CSS qui l'agrandit. « pixelated »
     lui fait répéter les pixels, au lieu de les adoucir. « octets » : rouge, vert, bleu, opacité. */
  function poserImage(canevas, octets, cote) {
    canevas.width = canevas.height = cote;
    canevas.style.imageRendering = 'pixelated';
    canevas.getContext('2d').putImageData(new ImageData(octets, cote), 0, 0);
  }

  function complementAgrandir() {
    const COTE = 144, CENTRE = [0.5, 0.31]; // entre l'œil et le bec
    const original = creer('canvas');
    poserImage(original, peindreToucan(COTE), COTE);
    const FACONS = [
      ['Répéter', 'chaque pixel est recopié tel quel. À force d’agrandir, on voit des marches d’escalier.'],
      ['Adoucir', 'les couleurs passent doucement d’un pixel à l’autre. Les marches disparaissent, mais l’image devient floue.'],
    ];
    let facon = 1;
    function afficher() {
      const canevas = $('z-image'), { g, l } = toile(canevas), zoom = +$('z-zoom').value, vus = COTE / zoom;
      const coin = part => Math.min(COTE - vus, Math.max(0, part * COTE - vus / 2));
      g.imageSmoothingEnabled = facon === 1;
      if (l) g.drawImage(original, coin(CENTRE[0]), coin(CENTRE[1]), vus, vus, 0, 0, l, l);
      $('z-valeur').textContent = `× ${zoom}`;
      $('z-zoom').setAttribute('aria-valuetext', `${zoom} fois`);
      $('z-texte').textContent = zoom === 1 ? `Voici l’image entière, avec ses ${COTE} pixels de côté.`
        : `Il ne reste que ${pluriel(Math.round(vus), 'pixel')} de large pour remplir la même place\u00a0: ${FACONS[facon][1]}`;
    }
    const actif = choix($('z-facon'), FACONS.map(([nom]) => nom), i => { actif(facon = i); afficher(); });
    actif(facon);
    $('z-zoom').addEventListener('input', afficher);
    new ResizeObserver(afficher).observe($('z-image')); // la taille est nulle tant que le complément est replié
    afficher();
  }

  function complementVoisins() {
    const COTE = 72, original = peindreToucan(COTE);
    /* Neuf multiplicateurs, dans l'ordre de lecture : le cinquième est celui du pixel lui-même. */
    const FILTRES = [
      { nom: 'Original', poids: [0, 0, 0, 0, 1, 0, 0, 0, 0], texte: 'On garde le pixel, et on ignore ses voisins\u00a0: rien ne change.' },
      { nom: 'Flou', poids: Array(9).fill(1), diviseur: 9, texte: 'On additionne les neuf pixels et on divise par 9. Chacun devient la moyenne de ses voisins, et les différences s’estompent.' },
      { nom: 'Netteté', poids: [0, -1, 0, -1, 5, -1, 0, -1, 0], texte: 'On compte le pixel cinq fois, puis on retire quatre de ses voisins. La moindre différence entre eux est donc exagérée.' },
      { nom: 'Contours', poids: [0, 1, 0, 1, -4, 1, 0, 1, 0], absolu: true, texte: 'Si le pixel ressemble à ses voisins, le total est proche de 0, donc noir. Seuls les bords restent visibles.' },
    ];
    function filtrer({ poids, diviseur = 1, absolu }) {
      const sortie = new Uint8ClampedArray(original.length);
      const dedans = v => Math.min(COTE - 1, Math.max(0, v)); // au bord, on reprend le dernier pixel connu
      for (let y = 0; y < COTE; y++) for (let x = 0; x < COTE; x++) {
        const i = (y * COTE + x) * 4;
        for (let k = 0; k < 3; k++) {
          const total = poids.reduce((s, p, n) => s + p * original[(dedans(y + Math.floor(n / 3) - 1) * COTE + dedans(x + n % 3 - 1)) * 4 + k], 0) / diviseur;
          sortie[i + k] = absolu ? Math.abs(total) : total; // ce tableau borne lui-même entre 0 et 255
        }
        sortie[i + 3] = 255;
      }
      return sortie;
    }
    function afficher(i) {
      const filtre = FILTRES[i];
      actif(i);
      poserImage($('v-image'), filtrer(filtre), COTE);
      $('v-poids').tBodies[0].replaceChildren(...[0, 3, 6].map(debut => creer('tr', {}, ...filtre.poids.slice(debut, debut + 3).map((p, k) =>
        creer('td', { textContent: String(p).replace('-', '−'), className: debut + k === 4 ? 'centre' : '' })))));
      $('v-texte').textContent = filtre.texte;
    }
    const actif = choix($('v-filtres'), FILTRES.map(f => f.nom), afficher);
    afficher(3);
  }

  function complementMessage() {
    const COTE = 32, original = peindreToucan(COTE);
    const couleurs = Array.from(original.keys()).filter(i => i % 4 < 3); // les octets de couleur, sans l'opacité
    function afficher() {
      const octets = new TextEncoder().encode($('s-message').value);
      const bitsDuMessage = [...octets].flatMap(o => [...o.toString(2).padStart(8, '0')].map(Number));
      const image = original.slice(), derniers = original.slice();
      couleurs.forEach((place, i) => {
        const bit = bitsDuMessage[i] ?? 0;
        image[place] = image[place] & ~1 | bit; // efface le dernier bit, puis écrit celui du message
        derniers[place] = bit * 255; // rendu visible : 0 reste noir, 1 devient une lumière au maximum
      });
      poserImage($('s-image'), image, COTE);
      poserImage($('s-bits'), derniers, COTE);
      $('s-texte').textContent = octets.length
        ? `En UTF-8, votre message occupe ${pluriel(octets.length, 'octet')}, donc ${milliers(bitsDuMessage.length)} bits. Il en reste ${milliers(couleurs.length - bitsDuMessage.length)} de libres dans cette toute petite image.`
        : 'Écrivez un message pour voir ses bits apparaître en haut de la seconde image.';
    }
    $('s-message').addEventListener('input', afficher);
    afficher();
  }

  function complementSeuil() {
    const COTE = 176, original = peindreToucan(COTE);
    function afficher() {
      const seuil = +$('k-seuil').value, sortie = original.slice();
      let blancs = 0;
      for (let i = 0; i < sortie.length; i += 4) {
        // La clarté d'un pixel, avec les mêmes poids que le filtre noir et blanc.
        const blanc = original[i] * 0.3 + original[i + 1] * 0.59 + original[i + 2] * 0.11 > seuil;
        sortie[i] = sortie[i + 1] = sortie[i + 2] = blanc ? 255 : 0;
        blancs += blanc;
      }
      poserImage($('k-image'), sortie, COTE);
      const part = Math.round(blancs / COTE ** 2 * 100);
      $('k-valeur').textContent = seuil;
      $('k-texte').textContent = `${milliers(COTE ** 2)} pixels, un bit chacun\u00a0: ${part}\u00a0% sont blancs, et le reste est noir.`;
    }
    $('k-seuil').addEventListener('input', afficher);
    afficher();
  }

  partieLargeur();
  partieCreer();
  partieRetoucher();
  complementAgrandir();
  complementVoisins();
  complementMessage();
  complementSeuil();
})();
