/* Chapitre des nombres. Dans chaque atelier, l'état est un nombre (ou deux), et « afficher » redessine
   tout à partir de lui. */
(() => {
  const {
    $, POLICE, POIDS, pluriel, bits, hexa, creer, remplirCodes, choix, creerInterrupteurs, inactif, toile,
  } = Commun;

  /* ---------- Phare, cuivre, fibre et disque ---------- */
  function signaux() {
    const ENCRE = '#1a1420', SAFRAN = '#f4ab25', CUIVRE = '#d9814a', LASER = '#ff5a52';
    /* Le morse compte en unités de temps : un éclat court dure 1, un long 3, et le silence 1 entre
       deux éclats, 3 entre deux chiffres. On en tire une suite de 0 et de 1, et la place de chaque chiffre. */
    const MORSE = [], CHIFFRES = [];
    [['1', '.----'], ['2', '..---'], ['3', '...--']].forEach(([chiffre, eclats]) => {
      const debut = MORSE.length;
      for (const eclat of eclats) MORSE.push(...(eclat === '.' ? [1] : [1, 1, 1]), 0);
      CHIFFRES.push({ chiffre, debut, fin: MORSE.length - 1 });
      MORSE.push(0, 0);
    });
    MORSE.push(0, 0, 0, 0); // une pause avant de recommencer
    const LETTRE = [...bits(83)].map(Number); // la lettre S
    const canevas = [$('s-phare'), $('s-cuivre'), $('s-fibre'), $('s-disque')];
    /* Les dessins sont composés pour un cadre d'au moins 340 × 230. Sur une scène plus grande
       ou plus basse, on change l'unité au lieu d'étirer les formes ou de les superposer. */
    function cadre(c) {
      const { g, l, h } = toile(c), k = Math.min(l / 340, h / 230);
      g.scale(k, k);
      return { g, l: l / k, h: h / k };
    }
    let avant = 0, id = 0;
    let temps = 4.4; // la première image montre déjà un message en cours
    const visibles = new Set();

    const creneau = (g, suite, x, y, l, h, avance, couleur) => {
      // La trace du signal : haut pour 1, bas pour 0, jusqu'à l'instant présent.
      const pas = l / suite.length;
      g.strokeStyle = '#ffffff40';
      g.lineWidth = 1;
      g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + l, y + h); g.stroke();
      g.strokeStyle = couleur;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x, y + h);
      for (let i = 0; i < suite.length && i < avance; i++) {
        const niveau = suite[i] ? y : y + h;
        g.lineTo(x + i * pas, niveau);
        g.lineTo(x + Math.min(i + 1, avance) * pas, niveau);
      }
      g.stroke();
    };
    /* Le message se répète sans fin. Ce qui n'est pas encore relu reste affiché en
       plus sombre, comme sur un oscilloscope : le schéma n'est donc jamais vide. */
    const RYTHME = 1.4; // bits par seconde
    const ecrireMessage = (g, avance, l, h, couleur) => {
      const place = [16, h - 30, l - 32, 14];
      creneau(g, LETTRE, ...place, 8, couleur + '55');
      creneau(g, LETTRE, ...place, avance, couleur);
      ecrireBits(g, avance, 16, h - 42, l - 32);
    };
    const ecrireBits = (g, avance, x, y, l) => {
      g.font = `650 19px ${POLICE}`;
      g.textAlign = 'center';
      LETTRE.forEach((b, i) => {
        g.fillStyle = i < avance ? '#fff' : '#ffffff66';
        g.fillText(b, x + (i + 0.5) * l / 8, y);
      });
    };

    function phare(t) {
      const { g, l, h } = cadre(canevas[0]);
      const avance = t * 5 % MORSE.length, allume = MORSE[Math.floor(avance)];
      const sol = h - 62, x = l * 0.24;
      g.fillStyle = '#0c3a40';
      g.fillRect(0, sol, l, h - sol);
      if (allume) {
        const faisceau = g.createLinearGradient(x, 0, l, 0);
        faisceau.addColorStop(0, '#f4ab25ee');
        faisceau.addColorStop(1, '#f4ab2510');
        g.fillStyle = faisceau;
        g.beginPath(); g.moveTo(x, 42); g.lineTo(l, 4); g.lineTo(l, 108); g.lineTo(x, 52); g.fill();
      }
      g.fillStyle = '#d6d5d3';
      g.beginPath(); g.moveTo(x - 11, 60); g.lineTo(x + 11, 60); g.lineTo(x + 19, sol); g.lineTo(x - 19, sol); g.fill();
      g.fillStyle = '#98301f';
      g.beginPath(); g.moveTo(x - 13.5, 85); g.lineTo(x + 13.5, 85); g.lineTo(x + 16, 112); g.lineTo(x - 16, 112); g.fill();
      g.fillRect(x - 15, 56, 30, 5);
      g.fillRect(x - 12, 30, 24, 6);
      g.fillStyle = allume ? '#fff3d0' : '#4a4152';
      g.fillRect(x - 8, 36, 16, 20);
      creneau(g, MORSE, 16, h - 30, l - 32, 14, avance, SAFRAN);
      g.font = `650 19px ${POLICE}`;
      g.textAlign = 'center';
      // Chaque chiffre s'écrit une fois ses éclats terminés.
      g.fillStyle = '#fff';
      CHIFFRES.filter(({ fin }) => avance >= fin).forEach(({ chiffre, debut, fin }) => {
        g.fillText(chiffre, 16 + (debut + fin) / 2 / MORSE.length * (l - 32), h - 38);
      });
    }

    function cuivre(t) {
      const { g, l, h } = cadre(canevas[1]);
      const avance = t * RYTHME % 8, actif = LETTRE[Math.floor(avance)];
      const y = 78, a = 56, b = l - 56;
      // Une pile à gauche, une lampe à droite, un fil aller et un fil retour.
      g.strokeStyle = CUIVRE;
      g.lineWidth = 9;
      g.strokeRect(a - 22, y - 38, b - a + 44, 76);
      g.fillStyle = ENCRE;
      g.fillRect(a - 40, y - 24, 36, 48);
      g.fillStyle = '#d6d5d3';
      g.fillRect(a - 36, y - 18, 28, 36);
      g.fillRect(a - 28, y - 23, 12, 5);
      g.fillStyle = ENCRE;
      g.font = `700 18px ${POLICE}`;
      g.textAlign = 'center';
      g.fillText('+', a - 22, y + 7);
      // L'interrupteur, sur le fil du haut : fermé, il laisse passer le courant.
      const m = l / 2;
      g.fillStyle = ENCRE;
      g.fillRect(m - 24, y - 46, 48, 16);
      g.strokeStyle = '#fff';
      g.lineWidth = 4;
      g.beginPath(); g.moveTo(m - 24, y - 38); g.lineTo(m + (actif ? 24 : 18), y - (actif ? 38 : 58)); g.stroke();
      // Les charges en mouvement : elles s'arrêtent dès que le circuit s'ouvre.
      if (actif) {
        g.fillStyle = '#fff';
        const long = 2 * (b - a + 44) + 152;
        for (let i = 0; i < 16; i++) {
          let d = (i / 16 * long + t * 70) % long;
          const L = b - a + 44;
          let px, py;
          if (d < L) [px, py] = [a - 22 + d, y - 38];
          else if ((d -= L) < 76) [px, py] = [b + 22, y - 38 + d];
          else if ((d -= 76) < L) [px, py] = [b + 22 - d, y + 38];
          else [px, py] = [a - 22, y + 38 - (d - L)];
          if (px < a - 4 && Math.abs(py - y) < 24) continue; // caché par la pile
          g.fillRect(px - 2.5, py - 2.5, 5, 5);
        }
      }
      g.fillStyle = actif ? SAFRAN : '#4a4152';
      g.fillRect(b + 6, y - 18, 32, 36);
      g.strokeStyle = '#fff';
      g.lineWidth = 1;
      g.strokeRect(b + 6.5, y - 17.5, 31, 35);
      ecrireMessage(g, avance, l, h, CUIVRE);
    }

    /* La fibre est vue en coupe : un tube de verre droit, un laser à gauche, un capteur
       à droite. Les bits avancent à la file. Un 1 est un éclat qui rebondit entre les
       parois, un 0 est un vide. Quand un bit touche le capteur, il s'inscrit en bas. */
    function fibre(t) {
      const { g, l, h } = cadre(canevas[2]);
      const EN_ROUTE = 4; // nombre de bits présents dans la fibre
      const phase = t * RYTHME % 8;
      const a = 54, b = l - 54, haut = 54, bas = 98, large = (b - a) / EN_ROUTE;
      g.fillStyle = '#2e2838';
      g.fillRect(a, haut, b - a, bas - haut);
      // Le trajet de la lumière est fixe : un zigzag. L'éclat n'en montre qu'un morceau, qui avance.
      const rebond = (b - a) / 12;
      const trajet = () => {
        g.beginPath();
        for (let k = 0; k <= 12; k++) g.lineTo(a + k * rebond, k % 2 ? haut + 5 : bas - 5);
        g.stroke();
      };
      g.textAlign = 'center';
      g.font = `650 17px ${POLICE}`;
      // Le message est écrit trois fois : la fin d'un tour croise ainsi le début du suivant.
      for (let i = 0; i < 24; i++) {
        const bit = LETTRE[i % 8], tete = b + (phase - i) * large;
        const x1 = Math.max(a, tete - large), x2 = Math.min(b, tete);
        if (x2 <= x1) continue;
        if (bit) {
          g.save();
          g.beginPath(); g.rect(x1, haut, x2 - x1, bas - haut); g.clip();
          g.fillStyle = LASER + '59';
          g.fillRect(x1, haut, x2 - x1, bas - haut);
          g.strokeStyle = '#ffd9d6';
          g.lineWidth = 3;
          trajet();
          g.restore();
        }
        const milieu = tete - large / 2;
        if (milieu < a || milieu > b) continue;
        g.fillStyle = bit ? '#fff' : '#ffffff8c';
        g.fillText(bit, milieu, haut - 12);
      }
      // Les parois de verre, qui renvoient la lumière.
      g.fillStyle = '#d6d5d3';
      g.fillRect(a, haut - 2, b - a, 3);
      g.fillRect(a, bas - 1, b - a, 3);
      const emis = LETTRE[Math.floor(phase + EN_ROUTE) % 8], recu = LETTRE[Math.floor(phase)];
      g.font = `600 15px ${POLICE}`;
      for (const [x, on, nom, cote, bord] of [[14, emis, 'Laser', 'left', 14], [l - 54, recu, 'Capteur', 'right', l - 14]]) {
        g.fillStyle = '#d6d5d3';
        g.fillRect(x, haut - 6, 40, bas - haut + 12);
        g.fillStyle = on ? LASER : '#4a4152';
        g.fillRect(x + 10, haut + 12, 20, 20);
        g.fillStyle = '#fff';
        g.textAlign = cote;
        g.fillText(nom, bord, bas + 26);
      }
      ecrireMessage(g, phase, l, h, LASER);
    }

    /* Sur le disque, chaque bit occupe une petite zone de grains. Tous les grains
       d'une zone pointent du même côté. Les zones défilent sous une tête fixe. */
    const NORD = '#ff5a52', SUD = '#6d9bff', ZONE = 76;
    function disque(t) {
      const { g, l, h } = cadre(canevas[3]);
      const phase = t * RYTHME % 8, m = l / 2, haut = 62, bas = 132;
      const lu = LETTRE[Math.floor(phase)];
      for (let i = -4; i < 14; i++) {
        const x = m + (i - phase) * ZONE, bit = LETTRE[(i + 8) % 8]; // la piste n'a pas de fin
        if (x > l || x + ZONE < 0) continue;
        g.fillStyle = bit ? '#4d2028' : '#202c4d';
        g.fillRect(x + 1, haut, ZONE - 2, bas - haut);
        g.strokeStyle = bit ? NORD : SUD;
        g.lineWidth = 2;
        for (let c = 0; c < 4; c++) for (let r = 0; r < 3; r++) {
          // Une flèche par grain, vers le haut pour le nord, vers le bas pour le sud.
          const gx = x + 12 + c * 17.3, gy = haut + 13 + r * 22, s = bit ? 1 : -1;
          g.beginPath();
          g.moveTo(gx, gy + 7 * s); g.lineTo(gx, gy - 7 * s);
          g.moveTo(gx - 4, gy - 3 * s); g.lineTo(gx, gy - 7 * s); g.lineTo(gx + 4, gy - 3 * s);
          g.stroke();
        }
      }
      // La tête de lecture, au bout de son bras.
      g.fillStyle = '#d6d5d3';
      g.fillRect(m - 5, 0, 10, 26);
      g.beginPath(); g.moveTo(m - 20, 24); g.lineTo(m + 20, 24); g.lineTo(m + 7, 54); g.lineTo(m - 7, 54); g.fill();
      g.fillStyle = lu ? NORD : SUD;
      g.font = `700 18px ${POLICE}`;
      g.textAlign = 'left';
      g.fillText(lu ? 'Nord' : 'Sud', m + 32, 42);
      ecrireMessage(g, phase, l, h, NORD);
    }

    const dessiner = () => [phare, cuivre, fibre, disque].forEach(f => f(temps));
    function boucle(maintenant) {
      temps += Math.min(0.05, Math.max(0, (maintenant - avant) / 1000));
      avant = maintenant;
      dessiner();
      id = requestAnimationFrame(boucle);
    }
    /* Les signaux tournent en permanence et ne s'arrêtent que hors de l'écran, pour la
       batterie. Ils ignorent le réglage « réduire les animations » du système : le mouvement
       est ici l'explication, il reste lent et petit, et le phare fait moins de trois éclats
       par seconde, seuil au-delà duquel un clignotement peut gêner. */
    function regler() {
      cancelAnimationFrame(id);
      if (!visibles.size) return dessiner();
      avant = performance.now();
      id = requestAnimationFrame(boucle);
    }
    const obs = new IntersectionObserver(entrees => {
      entrees.forEach(e => visibles[e.isIntersecting ? 'add' : 'delete'](e.target));
      regler();
    });
    const taille = new ResizeObserver(dessiner);
    canevas.forEach(c => { obs.observe(c); taille.observe(c); });
    document.fonts.ready.then(dessiner);
  }

  /* ---------- Des paquets de huit ----------
     On montre tous les messages possibles, avec un sens pour chacun : on voit ainsi la liste
     doubler, au lieu d'avoir à l'imaginer. */
  function paquets() {
    const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
    const lettre = i => String.fromCharCode(65 + i);
    const renvoi = '<a class="renvoi" href="lettres.html">le chapitre des lettres</a>';
    // Un signe visible, ou rien : le chapitre des lettres expliquera ce que cachent les cases vides.
    const ouest = new TextDecoder('windows-1252');
    const caractere = i => {
      const c = ouest.decode(new Uint8Array([i]));
      return /[\p{C}\p{Z}]/u.test(c) ? '' : c;
    };
    const LISTES = [ // pour n bits : le texte, le mot le plus long, et le sens du message i (rien s'il reste libre)
      ['De quoi répondre par oui ou par non.', 3, i => ['non', 'oui'][i]],
      ['De quoi distinguer les quatre saisons.', 9, i => ['printemps', 'été', 'automne', 'hiver'][i]],
      ['Assez pour les sept jours de la semaine, et il reste même une place libre.', 8, i => JOURS[i]],
      ['Assez pour un chiffre de 0 à 9, et six places restent libres.', 5, i => i < 10 ? i : undefined],
      ['Assez pour les 26 lettres, à condition de se passer des minuscules.', 5, i => i < 26 ? lettre(i) : undefined],
      ['Assez pour les majuscules, les minuscules et les chiffres, mais pas pour la ponctuation.', 5, i => i < 26 ? lettre(i) : i < 52 ? lettre(i - 26).toLowerCase() : i < 62 ? i - 52 : undefined],
      [`Assez pour écrire en anglais\u00a0: c’est la table ASCII. Ses cases vides ont un rôle, expliqué dans ${renvoi}.`, 2, caractere],
      [`Un octet\u00a0! De quoi ajouter é, à ou ç. Mais chaque région du monde a rempli ces 128 places de plus à sa façon, comme on le verra dans ${renvoi}.`, 2, caractere],
    ];
    function afficher() {
      const n = +$('o-bits').value, total = 2 ** n, [texte, lettres, sens] = LISTES[n - 1];
      const hote = $('o-messages');
      $('o-bits-v').textContent = n;
      $('o-total').textContent = `${Array(n).fill(2).join(' × ')} = ${total}${n > 1 ? '' : ' messages'}`;
      $('o-texte').innerHTML = texte; // nos propres textes, dont deux contiennent un lien
      hote.setAttribute('aria-label', `Les ${total} messages possibles`);
      hote.classList.toggle('serres', n > 6);
      const mesures = { colonnes: 2 ** Math.ceil(n / 2), rangees: 2 ** Math.floor(n / 2), bits: n, lettres };
      for (const [nom, v] of Object.entries(mesures)) hote.style.setProperty(`--${nom}`, v);
      hote.replaceChildren(...Array.from({ length: total }, (_, i) => {
        const s = sens(i);
        return creer('div', { className: s === undefined ? 'libre' : '' }, creer('b', { textContent: bits(i, n) }), s ?? 'libre');
      }));
    }
    $('o-bits').addEventListener('input', afficher);
    afficher();
  }

  /* ---------- L'octet ---------- */
  function octet() {
    let n = 65;
    const changer = v => { n = v; afficher(); };
    const basculer = creerInterrupteurs($('n-inter'), changer);
    function afficher() {
      basculer(n);
      $('n-total').textContent = n;
      remplirCodes($('n-codes'), [['En décimal', n], ['En binaire', bits(n)]]);
      const allumes = POIDS.filter(p => n & p);
      $('n-somme').textContent = allumes.length > 1 ? `${allumes.join(' + ')} = ${n}`
        : allumes.length ? 'Un seul interrupteur est allumé.' : 'Tous les interrupteurs sont éteints.';
      inactif($('n-moins'), n === 0);
      inactif($('n-plus'), n === 255);
    }
    $('n-moins').addEventListener('click', () => changer(n - 1));
    $('n-plus').addEventListener('click', () => changer(n + 1));
    afficher();
  }

  /* ---------- Addition et soustraction posées ---------- */
  /* Construit une ligne de tableau. Les colonnes vont de la plus forte valeur, à
     gauche, à 1, à droite ; « contenu » reçoit le numéro de la colonne. */
  function lignePosee(titre, classe, colonnes, contenu, ici = -1, tag = 'td') {
    return `<tr class="${classe}"><th scope="row">${titre}</th>${
      Array.from({ length: colonnes }, (_, k) => colonnes - 1 - k).map(i =>
        `<${tag}${tag === 'th' ? ' scope="col"' : ''} class="${i === ici ? 'ici' : ''}">${contenu(i)}</${tag}>`).join('')}</tr>`;
  }
  function operations() {
    const a = $('add-a'), b = $('add-b');
    let faites = 0; // nombre de colonnes déjà calculées, en partant de la droite
    let plus = true;
    const actif = choix($('pose-op'), ['Additionner', 'Soustraire'], i => { plus = i === 0; aller(0); });

    function afficher() {
      // On ne soustrait que le plus petit du plus grand : un résultat négatif
      // demanderait une convention de plus.
      if (!plus && +b.value > +a.value) b.value = a.value;
      const A = +a.value, B = +b.value, R = plus ? A + B : A - B;
      const colonnes = plus ? 9 : 8;
      $('add-a-v').textContent = A;
      $('add-b-v').textContent = B;
      const bit = (n, i) => n >> i & 1;
      const retenues = [0];
      for (let i = 0; i < colonnes; i++) {
        retenues.push(plus ? bit(A, i) + bit(B, i) + retenues[i] >> 1 : +(bit(A, i) < bit(B, i) + retenues[i]));
      }
      const ligne = (titre, classe, contenu, tag) => lignePosee(titre, classe, colonnes, contenu, faites - 1, tag);
      const signe = plus ? '+' : '−';
      $('pose').innerHTML = `<caption class="sr">${plus ? 'Addition' : 'Soustraction'} posée en binaire</caption>
        <thead>${ligne('Valeur', '', i => 2 ** i, 'th')}</thead>
        <tbody>${ligne('Retenue', 'ret', i => i <= faites && retenues[i] ? 1 : '')}
        ${ligne(A, '', i => i < 8 ? bit(A, i) : '')}
        ${ligne(`${signe} ${B}`, '', i => i < 8 ? bit(B, i) : '')}
        ${ligne(faites === colonnes ? `= ${R}` : 'Résultat', 'somme', i => i < faites ? bit(R, i) : '')}</tbody>`;

      let texte = 'Avancez d’une colonne à la fois, en partant de la droite, ou changez les deux nombres.';
      if (faites === colonnes) {
        texte = `${A} ${signe} ${B} = ${R}.` + (R > 255 ? ' Le résultat dépasse 255\u00a0: il ne tient plus sur un octet, il faut un neuvième bit.' : '');
      } else if (faites) {
        const i = faites - 1, r = retenues[i], haut = bit(A, i), bas = bit(B, i);
        texte = `Colonne ${2 ** i}\u00a0: `;
        if (plus) {
          const total = haut + bas + r;
          texte += `${haut} + ${bas}${r ? ' + 1 de retenue' : ''} = ${total}. ` + (total < 2 ? `On écrit ${total}.` : `En binaire, ${total} s’écrit ${bits(total, 2)}\u00a0: on écrit ${total - 2} et on retient 1.`);
        } else {
          const retire = bas + r, detail = r ? `${bas} et 1 de retenue` : `${bas}`;
          texte += haut >= retire ? `${haut} moins ${detail}, il reste ${haut - retire}.`
            : `${haut} moins ${detail}, c’est impossible. On ajoute 2 en haut\u00a0: ${haut + 2} − ${retire} = ${haut + 2 - retire}, et on retient 1.`;
        }
      }
      $('pose-texte').textContent = texte;
      actif(plus ? 0 : 1);
      $('pose-suivant').textContent = complet() ? 'Recommencer' : 'Colonne suivante';
    }
    const aller = n => { faites = n; afficher(); };
    const complet = () => faites === (plus ? 9 : 8);
    a.addEventListener('input', () => aller(0));
    b.addEventListener('input', () => aller(0));
    $('pose-suivant').addEventListener('click', () => aller(complet() ? 0 : faites + 1));
    afficher();
  }

  /* ---------- L'hexadécimal ----------
     Les mêmes carrés sont rangés deux fois : par dix, puis par seize. Le nombre de rangées
     pleines donne le premier signe, et ce qui dépasse donne le second. */
  const signe = v => v.toString(16).toUpperCase();
  function seize() {
    $('x-signes').innerHTML = Array.from({ length: 16 }, (_, v) => `<div class="${v > 9 ? 'ici' : ''}"><b>${signe(v)}</b>${v}</div>`).join('');

    function ranger(canevas, n, paquet) {
      const { g, l, h } = toile(canevas), pas = Math.min(l / 16, h / 26), c = pas * 0.86; // 26 rangées de dix, au plus
      const pleins = Math.floor(n / paquet);
      for (let i = 0; i < n; i++) {
        const y = Math.floor(i / paquet);
        g.fillStyle = y < pleins ? '#1a1420' : '#f4ab25';
        g.fillRect(i % paquet * pas, y * pas, c, c);
      }
    }
    const signes = (hote, plein, reste) => hote.replaceChildren(
      creer('span', { className: 'plein', textContent: plein }), creer('span', { className: 'reste', textContent: reste }));
    function afficher() {
      const n = +$('x-n').value, h = n >> 4, b = n % 16, d = Math.floor(n / 10), u = n % 10;
      $('x-n-v').textContent = n;
      ranger($('x-dix'), n, 10);
      ranger($('x-seize'), n, 16);
      signes($('x-dix-s'), d, u); // au-delà de 99, dix dizaines font une centaine : trois chiffres
      signes($('x-seize-s'), signe(h), signe(b));
      const dit = v => v > 9 ? ` (${signe(v)})` : '';
      $('x-dix-t').textContent = `${pluriel(d, 'paquet')} de 10, et il reste ${u}\u00a0: on écrit ${n} en décimal.`;
      $('x-seize-t').textContent = `${pluriel(h, 'paquet')}${dit(h)} de 16, et il reste ${b}${dit(b)}\u00a0: on écrit ${h ? signe(h) : ''}${signe(b)} en hexadécimal.`;
    }
    $('x-n').addEventListener('input', afficher);
    new ResizeObserver(afficher).observe($('x-dix'));
    afficher();
  }

  /* ---------- Un même nombre, plusieurs écritures ---------- */
  function notations() {
    // Du plus grand au plus petit. Un signe placé avant un plus grand se retranche : IV vaut 5 − 1.
    const ROMAINS = [[100, 'C'], [90, 'XC', '(100 − 10)'], [50, 'L'], [40, 'XL', '(50 − 10)'], [10, 'X'], [9, 'IX', '(10 − 1)'], [5, 'V'], [4, 'IV', '(5 − 1)'], [1, 'I']];
    function romain(n) {
      const signes = [], valeurs = [];
      for (const [valeur, signe, detail] of ROMAINS) {
        for (; n >= valeur; n -= valeur) { signes.push(signe); valeurs.push(detail ?? valeur); }
      }
      return { ecrit: signes.join(''), somme: valeurs.join(' + ') };
    }
    /* Un chiffre maya va de 0 à 19 : un point vaut 1, une barre vaut 5, et un coquillage note le zéro.
       « bas » est la ligne sur laquelle le chiffre repose. */
    function chiffreMaya(v, bas) {
      if (!v) return `<path d="M14 ${bas - 14}q36 -34 72 0q-36 30 -72 0zM32 ${bas - 24}q-6 10 0 20M50 ${bas - 30}v29M68 ${bas - 24}q6 10 0 20" fill="none" stroke="currentColor" stroke-width="3"/>`;
      const barres = Math.floor(v / 5), points = v % 5;
      return Array.from({ length: barres }, (_, i) => `<rect x="10" y="${bas - 12 - i * 18}" width="80" height="12"/>`).join('')
        + Array.from({ length: points }, (_, i) => `<circle cx="${50 + (i - (points - 1) / 2) * 21}" cy="${bas - 9 - barres * 18}" r="8"/>`).join('');
    }
    function afficher() {
      const n = +$('e-n').value, { ecrit, somme } = romain(n), vingtaines = Math.floor(n / 20), reste = n % 20;
      $('e-n-v').textContent = n;
      $('e-dec').textContent = n;
      $('e-hex').textContent = n.toString(16).toUpperCase();
      $('e-bin').textContent = bits(n).replace(/(....)/, '$1 ');
      $('e-rom').textContent = ecrit || '–';
      // Les étages se lisent de haut en bas : les vingtaines, puis les unités.
      $('e-maya').innerHTML = (vingtaines ? chiffreMaya(vingtaines, 80) : '') + chiffreMaya(reste, 180);
      $('e-maya').setAttribute('aria-label', vingtaines ? `En haut, ${vingtaines}. En bas, ${reste}.` : `${reste}`);
      $('e-rom-t').textContent = n ? `Les Romains additionnaient des lettres\u00a0: ${somme}.` : 'Les Romains n’avaient pas de signe pour le zéro.';
      $('e-maya-t').textContent = n < 20 ? (n ? 'Chez les Mayas, un point vaut 1, et une barre vaut 5.' : 'Les Mayas en avaient un, en forme de coquillage.')
        : `Les Mayas comptaient par vingt\u00a0: ${pluriel(vingtaines, 'vingtaine')} en haut, et ${reste} en bas.`;
    }
    $('e-n').addEventListener('input', afficher);
    afficher();
  }

  /* ---------- Quatre bits, un signe ---------- */
  function moities() {
    let n = 43;
    const QUATRE = [8, 4, 2, 1];
    // « decalage » : la moitié gauche compte les seize, la droite les unités.
    const vues = [['Moitié gauche', 'plein', 4], ['Moitié droite', 'reste', 0]].map(([nom, className, decalage]) => {
      const inter = creer('div', { className: 'inter' }), valeur = creer('p'), ecrit = creer('b');
      inter.setAttribute('role', 'group');
      inter.setAttribute('aria-label', nom);
      $('h-coupe').append(creer('div', { className }, inter, valeur, ecrit));
      const basculer = creerInterrupteurs(inter, v => {
        n = n & ~(15 << decalage) | v << decalage; // on remplace quatre bits, les autres ne bougent pas
        afficher();
      }, { poids: QUATRE, nom: `${nom}. ` });
      return { decalage, basculer, valeur, ecrit };
    });
    function afficher() {
      for (const { decalage, basculer, valeur, ecrit } of vues) {
        const v = n >> decalage & 15;
        basculer(v);
        valeur.textContent = v;
        ecrit.textContent = signe(v);
      }
      $('h-texte').textContent = `${bits(n).replace(/(....)/, '$1 ')} s’écrit ${hexa(n)}, et vaut ${n} en décimal.`;
    }
    afficher();
  }

  /* ---------- Dans vos logiciels ---------- */
  function calculatrice() {
    let n = 65;
    /* La Calculatrice : quatre écritures d'un seul nombre, n. Chaque case sait le lire
       dans sa base et l'écrire. Taper dans l'une change n, puis afficher() refait les autres. */
    let frappe = null; // la case où l'on est en train de taper
    const cases = [
      ['HEX', 16, /^[0-9a-f]+$/i, 'les chiffres de 0 à 9 et les lettres de A à F', v => v.toString(16).toUpperCase()],
      ['DEC', 10, /^[0-9]+$/, 'les chiffres de 0 à 9', String],
      ['OCT', 8, /^[0-7]+$/, 'les chiffres de 0 à 7', v => v.toString(8)],
      // La Calculatrice groupe les bits par quatre : un groupe par signe hexadécimal.
      ['BIN', 2, /^[01]+$/, 'les chiffres 0 et 1', v => bits(v).replace(/(....)/, '$1 ')],
    ].map(([nom, base, valide, signes, ecrire]) => {
      const id = `n-${nom.toLowerCase()}`;
      const label = creer('label', { textContent: nom, htmlFor: id });
      // « inputMode » choisit le clavier du téléphone.
      const champ = creer('input', { type: 'text', id, autocomplete: 'off', spellcheck: false, inputMode: base === 16 ? 'text' : 'numeric' });
      champ.setAttribute('autocapitalize', 'characters');
      champ.setAttribute('aria-describedby', 'n-saisie');
      champ.addEventListener('input', () => {
        const texte = champ.value.replace(/\s/g, ''), v = parseInt(texte, base);
        const erreur = !texte ? 'La case est vide\u00a0: écrivez un nombre de 0 à 255.'
          : !valide.test(texte) ? `${nom} n’accepte que ${signes}.`
          : v > 255 ? `C’est trop pour un octet\u00a0: le maximum est ${ecrire(255)}, soit huit bits à 1.` : '';
        if (erreur) { // le nombre ne change pas tant que la saisie n'est pas lisible
          champ.setAttribute('aria-invalid', 'true');
          $('n-saisie').textContent = erreur;
          return;
        }
        champ.removeAttribute('aria-invalid');
        n = v;
        frappe = champ;
        afficher();
        frappe = null;
      });
      // En quittant la case, ou avec Entrée, on remet l'écriture au propre.
      champ.addEventListener('change', () => afficher());
      $('n-calculatrice').append(label, champ);
      return { champ, ecrire };
    });
    function afficher() {
      // La case en cours de frappe garde ce que le visiteur a tapé : la réécrire déplacerait son curseur.
      for (const c of cases) if (c.champ !== frappe) { c.champ.value = c.ecrire(n); c.champ.removeAttribute('aria-invalid'); }
      $('n-saisie').textContent = 'Écrivez un nombre de 0 à 255 dans la case de votre choix\u00a0: les trois autres suivent.';
    }
    afficher();
  }

  /* ---------- Compléments : multiplier et diviser ---------- */
  function multiplierEtDiviser() {
    function multiplier() {
      const A = +$('mul-a').value, B = +$('mul-b').value;
      $('mul-a-v').textContent = A;
      $('mul-b-v').textContent = B;
      const nombre = (v, taille) => i => i < taille ? v >> i & 1 : '';
      // Un produit partiel par bit du second nombre, décalé d'une case à chaque fois.
      const partiels = [0, 1, 2, 3].map(k => {
        const un = B >> k & 1;
        return lignePosee(`${A} × ${un}`, un ? '' : 'zero', 8, i => i < k || i > k + 3 ? '' : un ? A >> (i - k) & 1 : 0);
      }).join('');
      $('mul').innerHTML = `<caption class="sr">Multiplication posée en binaire</caption>
        <thead>${lignePosee('Valeur', '', 8, i => 2 ** i, -1, 'th')}</thead>
        <tbody>${lignePosee(A, '', 8, nombre(A, 4))}${lignePosee(`× ${B}`, '', 8, nombre(B, 4))}</tbody>
        <tbody class="somme">${partiels}</tbody>
        <tbody>${lignePosee(`= ${A * B}`, 'somme', 8, nombre(A * B, 8))}</tbody>`;
    }
    function diviser() {
      const A = +$('div-a').value, D = +$('div-b').value;
      $('div-a-v').textContent = A;
      $('div-b-v').textContent = D;
      let reste = 0;
      const lignes = [];
      for (let i = 31 - Math.clz32(A); i >= 0; i--) { // on part du premier 1
        reste = reste * 2 + (A >> i & 1);
        const tient = reste >= D;
        lignes.push(`<tr><td>${A >> i & 1}</td><td>${reste} (${reste.toString(2)})</td><td>${tient ? `oui, ${reste} − ${D} = ${reste - D}` : 'non'}</td><td>${+tient}</td></tr>`);
        if (tient) reste -= D;
      }
      $('div').innerHTML = `<caption class="sr">Division posée en binaire</caption>
        <thead><tr><th scope="col">Bit abaissé</th><th scope="col">Il reste</th><th scope="col">${D} y tient-il\u00a0?</th><th scope="col">On écrit</th></tr></thead><tbody>${lignes.join('')}</tbody>`;
      const Q = Math.floor(A / D);
      $('div-texte').textContent = `La dernière colonne se lit de haut en bas\u00a0: ${lignes.map(l => l.match(/<td>(\d)<\/td><\/tr>$/)[1]).join('')}, soit ${Q}. Donc ${A} = ${D} × ${Q}${reste ? ` + ${reste}` : ''}.`;
    }
    for (const id of ['mul-a', 'mul-b']) $(id).addEventListener('input', multiplier);
    for (const id of ['div-a', 'div-b']) $(id).addEventListener('input', diviser);
    multiplier();
    diviser();
  }

  signaux();
  paquets();
  octet();
  operations();
  seize();
  notations();
  moities();
  calculatrice();
  multiplierEtDiviser();
})();
