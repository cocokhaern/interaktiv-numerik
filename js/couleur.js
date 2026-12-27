/* Chapitre de la couleur. Une couleur est toujours un tableau de trois nombres, [rouge, vert, bleu]. */
(() => {
  const {
    $, hasard, milliers, bits, hexa, rgb, codeHexa, couleurEnLettres, encreSur,
    creer, remplirCodes, creerInterrupteurs, inactif, toile, transition,
  } = Commun;
  const CANAUX = [['Rouge', '--rouge'], ['Vert', '--vert'], ['Bleu', '--bleu']];

  /* ---------- Un écran vu à la loupe ---------- */
  function loupe() {
    const N = 144, octets = Images.peindreToucan(N); // un « écran » de 144 pixels sur 144
    const net = creer('canvas', { width: N, height: N });
    net.getContext('2d').putImageData(new ImageData(octets, N), 0, 0);
    const CENTRE = [0.52, 0.33]; // entre l'œil et le bec, là où les couleurs changent vite
    let arreter = () => {}, dit = -1;

    function dessiner() {
      const { g, l } = toile($('m-loupe')), p = $('m-recul').value / 100;
      const vus = 4 * (N / 4) ** p, c = l / vus; // de 4 pixels de large à l'écran entier
      const coin = f => Math.min(N - vus, Math.max(0, f * N - vus / 2));
      const gauche = coin(CENTRE[0]), haut = coin(CENTRE[1]);
      // Quand un pixel devient trop petit pour l'œil, ses bandes laissent place à leur mélange.
      const melange = Math.min(1, Math.max(0, (14 - c) / 9));
      g.fillStyle = '#000';
      g.fillRect(0, 0, l, l);
      if (melange < 1) {
        const bande = c / 3, joint = Math.min(bande * 0.16, 6);
        for (let y = Math.floor(haut); y < Math.min(N, haut + vus); y++) for (let x = Math.floor(gauche); x < Math.min(N, gauche + vus); x++) {
          for (let k = 0; k < 3; k++) {
            g.fillStyle = rgb([0, 0, 0].with(k, octets[(y * N + x) * 4 + k]));
            g.fillRect((x - gauche) * c + k * bande + joint / 2, (y - haut) * c + joint / 2, bande - joint, c - joint);
          }
        }
      }
      g.globalAlpha = melange;
      g.imageSmoothingEnabled = false;
      g.drawImage(net, gauche, haut, vus, vus, 0, 0, l, l);
      g.globalAlpha = 1;
      const etape = c > 40 ? 0 : melange < 1 ? 1 : 2;
      if (etape !== dit) {
        dit = etape;
        $('m-texte').textContent = ['De tout près, on ne voit que du rouge, du vert et du bleu.', 'En reculant, les bandes se touchent et les couleurs commencent à se mélanger.', 'De loin, on voit un toucan. L’orange de son bec n’existe pourtant nulle part sur l’écran.'][etape];
        $('m-recul').setAttribute('aria-valuetext', ['de tout près', 'à mi-distance', 'de loin'][etape]);
      }
      $('m-animer').textContent = p < 0.5 ? 'Reculer' : 'S’approcher';
    }
    $('m-recul').addEventListener('input', () => { arreter(); dessiner(); });
    $('m-animer').addEventListener('click', () => {
      arreter();
      const depart = +$('m-recul').value, arrivee = depart < 50 ? 100 : 0;
      arreter = transition(3500, p => {
        $('m-recul').value = depart + (arrivee - depart) * (p * p * (3 - 2 * p)); // départ et arrivée en douceur
        dessiner();
      });
    });
    new ResizeObserver(dessiner).observe($('m-loupe'));
    dessiner();
  }

  /* ---------- Additionner des lumières ---------- */
  function lumieres() {
    function dessiner() {
      const { g, l, h } = toile($('m-scene')), r = Math.min(l, h) * 0.3;
      /* « lighter » additionne les couleurs, exactement comme deux faisceaux qui
         tombent au même endroit : 255 de rouge + 255 de vert donnent (255, 255, 0). */
      g.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 3; k++) {
        const angle = -Math.PI / 2 + k * Math.PI * 2 / 3;
        g.fillStyle = rgb([0, 0, 0].with(k, 255));
        g.beginPath();
        g.arc(l / 2 + Math.cos(angle) * r * 0.62, h * 0.54 + Math.sin(angle) * r * 0.62, r, 0, Math.PI * 2);
        g.fill();
      }
      g.globalCompositeOperation = 'source-over';
    }
    const MELANGES = [['Rouge + vert', 'Jaune', [255, 255, 0]], ['Rouge + bleu', 'Magenta', [255, 0, 255]], ['Vert + bleu', 'Cyan', [0, 255, 255]], ['Les trois', 'Blanc', [255, 255, 255]], ['Aucune', 'Noir', [0, 0, 0]]];
    remplirCodes($('m-codes'), MELANGES.map(([quoi, nom, c]) => {
      const pastille = creer('i');
      pastille.style.background = rgb(c);
      return [quoi, [pastille, `${nom}, ${codeHexa(c)}`]];
    }));
    new ResizeObserver(dessiner).observe($('m-scene'));
  }

  /* ---------- Curseurs de couleur ---------- */
  // La piste d'un curseur montre ce que chaque réglage donnerait. Avec peu de
  // crans, elle est faite d'aplats : un aplat par position possible.
  const piste = (couleur, k, valeurs = [0, 255]) => {
    const en = v => rgb(couleur.with(k, v));
    if (valeurs.length === 2) return `linear-gradient(90deg, ${en(0)}, ${en(255)})`;
    const n = valeurs.length;
    return `linear-gradient(90deg, ${valeurs.map((v, i) => `${en(v)} ${i * 100 / n}% ${(i + 1) * 100 / n}%`).join(', ')})`;
  };
  // Une ligne par lumière : son nom, son curseur, sa valeur.
  function creerDosage(hote, nom, id, max) {
    const curseur = creer('input', { type: 'range', id, min: 0, max }), sortie = creer('output');
    sortie.htmlFor = id;
    hote.append(creer('div', { className: 'dosage' }, creer('label', { htmlFor: id, textContent: nom }), curseur, sortie));
    return { curseur, sortie };
  }

  /* ---------- Doser chaque lumière ---------- */
  function doser() {
    let pixel = [255, 140, 40];
    const vues = CANAUX.map(([nom, teinte], k) => {
      const canal = creer('div'), hoteInter = creer('div', { className: 'inter' });
      canal.style.setProperty('--allume', `var(${teinte})`);
      const changer = v => { pixel = pixel.with(k, v); afficher(); };
      const { curseur, sortie } = creerDosage(canal, nom, `p-${k}`, 255);
      curseur.addEventListener('input', () => changer(+curseur.value));
      hoteInter.setAttribute('role', 'group');
      hoteInter.setAttribute('aria-label', `${nom}\u00a0: huit interrupteurs`);
      canal.append(hoteInter);
      $('p-canaux').append(canal);
      return { curseur, sortie, basculer: creerInterrupteurs(hoteInter, changer, { etiquettes: false, nom: `${nom}. ` }) };
    });

    function afficher(saisie = false) {
      vues.forEach(({ curseur, sortie, basculer }, k) => {
        curseur.value = pixel[k];
        curseur.style.setProperty('--piste', piste(pixel, k));
        sortie.textContent = pixel[k];
        basculer(pixel[k]);
        $('p-lampes').children[k].style.background = rgb([0, 0, 0].with(k, pixel[k]));
      });
      $('p-couleur').style.background = rgb(pixel);
      $('p-couleur').style.color = encreSur(pixel);
      remplirCodes($('p-codes'), couleurEnLettres(pixel));
      if (!saisie) { $('p-hex').value = codeHexa(pixel); $('p-hex-t').textContent = ''; }
    }
    $('p-hex').addEventListener('input', () => {
      const m = $('p-hex').value.trim().match(/^#?([0-9a-f]{6})$/i);
      $('p-hex-t').textContent = m ? '' : 'Il faut six signes, de 0 à 9 ou de A à F, comme FF8C28.';
      if (!m) return;
      pixel = m[1].match(/../g).map(x => parseInt(x, 16));
      afficher(true); // on ne réécrit pas le champ pendant la frappe
    });
    afficher();
  }

  /* ---------- La profondeur ---------- */
  function profondeur() {
    const PROFONDEURS = [1, 2, 3, 4, 5, 6, 8, 10];
    const TEXTES = {
      1: 'Chaque lumière est éteinte ou allumée. On n’a que huit couleurs.',
      2: 'Le ciel n’est qu’un empilement de bandes.',
      3: 'Les marches restent évidentes.',
      4: 'C’est mieux, mais le ciel et l’eau restent rayés.',
      5: 'De nombreux écrans des années 1990 affichaient à peu près cela.',
      6: 'Il faut déjà regarder de près pour voir les marches.',
      8: 'Un octet par lumière\u00a0: c’est la norme des photos et du web.',
      10: 'C’est la profondeur du HDR, trop fine pour un écran ordinaire.',
    };
    /* Un coucher de soleil calculé point par point : ciel, halo, nuages, brume et reflets
       ne sont que des dégradés, et c'est là qu'une faible profondeur se voit. Les valeurs
       gardent leurs décimales : l'arrondi doit venir de la profondeur choisie, pas d'ici. */
    function peindreCoucher(cote) {
      const valeurs = new Float32Array(cote * cote * 3);
      const entre = (v, a, b) => { const p = Math.min(1, Math.max(0, (v - a) / (b - a))); return p * p * (3 - 2 * p); };
      const meler = (a, b, p) => a.map((v, k) => v + (b[k] - v) * p);
      // Un relief flou, toujours le même : des hauteurs tirées sur une grille, puis lissées.
      const tirage = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
      const flou = (x, y) => {
        const i = Math.floor(x), j = Math.floor(y), p = entre(x - i, 0, 1), q = entre(y - j, 0, 1);
        const haut = tirage(i, j) * (1 - p) + tirage(i + 1, j) * p, bas = tirage(i, j + 1) * (1 - p) + tirage(i + 1, j + 1) * p;
        return haut * (1 - q) + bas * q;
      };
      const nuage = (x, y) => flou(x, y) * 0.55 + flou(x * 2.1 + 7, y * 2.1) * 0.28 + flou(x * 4.3, y * 4.3 + 3) * 0.17;
      const CIEL = [[0, [22, 34, 92]], [0.3, [84, 62, 142]], [0.55, [196, 92, 128]], [0.8, [250, 146, 92]], [1, [255, 214, 138]]];
      const HORIZON = 0.64, SOLEIL = { x: 0.64, y: 0.5 };
      const ciel = (x, y, disque = true) => {
        const h = Math.min(1, y / HORIZON), k = Math.max(1, CIEL.findIndex(([place]) => h <= place));
        let c = meler(CIEL[k - 1][1], CIEL[k][1], (h - CIEL[k - 1][0]) / (CIEL[k][0] - CIEL[k - 1][0]));
        const d = Math.hypot(x - SOLEIL.x, y - SOLEIL.y);
        const n = entre(nuage(x * 3 + 1, y * 11), 0.46, 0.78) * entre(y, 0.02, 0.16) * (1 - entre(y, 0.42, 0.6));
        c = meler(c, meler([255, 178, 140], [92, 66, 128], entre(d, 0.05, 0.6)), n * 0.75);
        c = meler(c, [255, 226, 160], 0.85 * Math.exp(-d * 7)); // le halo
        return disque ? meler(c, [255, 250, 224], 1 - entre(d, 0.05, 0.062)) : c;
      };
      // Trois lignes de collines : plus elles sont loin, plus la brume les éclaircit.
      const COLLINES = [
        [0.55, 0.035, 5, 1, [206, 118, 126], [255, 186, 136]],
        [0.59, 0.04, 7, 4, [128, 72, 112], [226, 134, 122]],
        [0.625, 0.045, 4, 9, [46, 30, 66], [120, 66, 96]],
      ];
      for (let j = 0; j < cote; j++) for (let i = 0; i < cote; i++) {
        const x = (i + 0.5) / cote, y = (j + 0.5) / cote;
        let c;
        if (y < HORIZON) {
          c = ciel(x, y);
          for (const [base, ampleur, frequence, decalage, sommet, pied] of COLLINES) {
            const crete = base - ampleur * (flou(x * frequence + decalage, decalage) * 1.6 + flou(x * frequence * 4, decalage) * 0.35 - 0.6);
            if (y > crete) c = meler(sommet, pied, entre(y, crete, HORIZON + 0.02));
          }
        } else {
          // L'eau renvoie le ciel à l'envers, étiré par les vagues et assombri vers nous.
          const p = (y - HORIZON) / (1 - HORIZON), vague = flou(x * 9, 40 + 14 * Math.sqrt(p) * 3) - 0.5;
          c = meler(ciel(x + vague * 0.05 * p, HORIZON * (1 - p * 0.95), false), [20, 26, 66], 0.18 + 0.5 * p);
          const reflet = Math.exp(-((x - SOLEIL.x + vague * 0.09) ** 2) / (0.0016 + 0.012 * p)) * (1 - 0.65 * p);
          c = meler(c, [255, 206, 138], reflet * 0.8);
        }
        valeurs.set(c, (j * cote + i) * 3);
      }
      return valeurs;
    }
    const COTE = 480;
    let photo = null; // peinte à l'approche de l'écran, pour ne pas ralentir l'ouverture de la page
    function afficher() {
      const n = PROFONDEURS[$('h-bits').value], niveaux = 2 ** n;
      // On découpe la course en marches de même largeur, puis on répartit les nuances de 0 à 255.
      const arrondir = v => Math.min(niveaux - 1, Math.floor(v / 256 * niveaux)) * 255 / (niveaux - 1);
      const { g } = toile($('h-degrade')), { width: l, height: h } = g.canvas, rang = h / 4;
      /* On dessine directement en points d'écran. Avec un affichage agrandi à 125 %, un bord
         posé entre deux points laisserait sinon un trait sombre entre deux nuances. */
      g.setTransform(1, 0, 0, 1, 0, 0);
      /* Une seule lumière par rangée, puis les trois ensemble. Avec un dégradé de
         plusieurs teintes, chaque lumière changerait de marche à un endroit différent
         et les bandes sembleraient irrégulières. */
      [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 1]].forEach((lumiere, r) => {
        const marches = Math.min(niveaux, 256); // l'écran du navigateur n'en montre pas plus
        for (let i = 0; i < marches; i++) {
          const x = Math.round(i / marches * l), v = Math.round(i * 255 / (marches - 1));
          g.fillStyle = rgb(lumiere.map(k => k * v));
          g.fillRect(x, Math.round(r * rang), Math.round((i + 1) / marches * l) - x, Math.round((r + 1) * rang) - Math.round(r * rang));
        }
      });
      if (photo) {
        const c = $('h-photo'), image = new ImageData(COTE, COTE);
        c.width = c.height = COTE;
        for (let i = 0; i < COTE * COTE; i++) {
          for (let k = 0; k < 3; k++) image.data[i * 4 + k] = arrondir(photo[i * 3 + k]);
          image.data[i * 4 + 3] = 255;
        }
        c.getContext('2d').putImageData(image, 0, 0);
      }
      $('h-bits-v').textContent = n;
      $('h-bits').setAttribute('aria-valuetext', `${n} bits`);
      $('h-total').textContent = `${milliers(niveaux)} nuances par lumière`;
      $('h-texte').textContent = `${milliers(niveaux)} × ${milliers(niveaux)} × ${milliers(niveaux)}, soit ${milliers(niveaux ** 3)} couleurs. ${TEXTES[n]}`;
    }
    $('h-bits').addEventListener('input', afficher);
    new ResizeObserver(afficher).observe($('h-degrade'));
    new IntersectionObserver((entrees, observateur) => {
      if (!entrees.some(e => e.isIntersecting)) return;
      observateur.disconnect();
      photo = peindreCoucher(COTE);
      afficher();
    }, { rootMargin: '800px' }).observe($('h-photo'));
    afficher();
  }

  /* ---------- Le HDR ---------- */
  function hdr() {
    const REPERES = [[0.05, 'Une nuit sans lune'], [1, 'Une rue la nuit'], [20, 'Une pièce peu éclairée'], [90, 'Un visage à l’intérieur'], [150, 'Une feuille de papier blanc'], [600, 'Un écran de téléphone au maximum'], [3000, 'Un ciel clair'], [10000, 'Une ampoule allumée']];
    /* Le HDR10 suit une courbe normalisée, appelée PQ (SMPTE ST 2084) : elle associe
       un numéro à chaque luminosité jusqu'à 10 000 nits. Ses constantes sont celles de la norme. */
    const pq = nits => {
      const x = (nits / 10000) ** (2610 / 16384);
      return ((3424 / 4096 + 2413 / 128 * x) / (1 + 2392 / 128 * x)) ** (2523 / 32);
    };
    // Un écran ordinaire est réglé autour de 100 nits. Au-delà, l'image n'a plus de numéro.
    const ordinaire = nits => Math.round(255 * Math.min(1, nits / 100) ** (1 / 2.4));
    const hexaLong = n => n.toString(16).toUpperCase().padStart(3, '0');
    function afficher() {
      // Le curseur suit des puissances de dix, comme notre œil : de 0,01 à 10 000 nits.
      const nits = 10 ** ($('l-nits').value / 100 * 6 - 2);
      const lisible = nits < 10 ? +nits.toPrecision(2) : Math.round(+nits.toPrecision(2));
      const sdr = ordinaire(nits), hdr = Math.round(pq(nits) * 1023);
      $('l-nom').textContent = (REPERES.find(([n]) => nits <= n) ?? REPERES.at(-1))[1];
      $('l-nits-v').textContent = `${milliers(lisible)} nits`;
      $('l-nits').setAttribute('aria-valuetext', `${milliers(lisible)} nits, ${$('l-nom').textContent}`);
      $('l-sdr').style.width = `${sdr / 2.55}%`;
      $('l-hdr').style.width = `${hdr / 10.23}%`;
      remplirCodes($('l-sdr-c'), [['Décimal', `${sdr} sur 255`], ['Hexadécimal', hexa(sdr)], ['Binaire', bits(sdr)]]);
      remplirCodes($('l-hdr-c'), [['Décimal', `${milliers(hdr)} sur 1\u00a0023`], ['Hexadécimal', hexaLong(hdr)], ['Binaire', bits(hdr, 10)]]);
      $('l-texte').textContent = nits > 100
        ? 'L’image ordinaire est bloquée à 255\u00a0: au-delà de 100 nits, tout devient le même blanc. Le HDR10 a encore des numéros, s’il a un écran capable de briller autant.'
        // En bas, rien n'est écrêté : zéro est une vraie limite physique. Seule la finesse change.
        : nits < 1
        ? 'Vers le noir, rien n’est coupé\u00a0: 0 veut dire «\u00a0aucune lumière\u00a0». Mais le HDR10 a plus de numéros pour ces tons, et les ombres gardent leurs détails.'
        : 'Les deux formats savent noter cette lumière. Le HDR10 lui consacre simplement plus de numéros, donc des nuances plus fines.';
    }
    $('l-nits').addEventListener('input', afficher);
    // Un orange lumineux, donné par la luminosité que demande chacune de ses trois lumières.
    $('l-pixel').innerHTML = `<caption class="sr">Un pixel orange en HDR10</caption><thead><tr><th scope="col">Lumière</th><th scope="col">Décimal</th><th scope="col">Hexa</th><th scope="col">Binaire</th></tr></thead><tbody>${
      [900, 260, 20].map((nits, k) => { const v = Math.round(pq(nits) * 1023); return `<tr class="c${k}"><th scope="row">${CANAUX[k][0]}</th><td>${v}</td><td>${hexaLong(v)}</td><td>${bits(v, 10)}</td></tr>`; }).join('')}</tbody>`;
    afficher();
  }

  /* ---------- Le défi ----------
     Viser une valeur parmi 256 sur trois curseurs est décourageant. Les curseurs avancent donc de
     32 en 32, et la cible tombe toujours sur un cran : on peut gagner exactement. */
  function defi() {
    const CRANS = Array.from({ length: 9 }, (_, i) => Math.min(255, i * 32));
    let cible, essai, abandon;
    const curseurs = CANAUX.map(([nom], k) => {
      const c = creerDosage($('d-curseurs'), nom, `d-${k}`, CRANS.length - 1);
      c.curseur.addEventListener('input', () => { essai = essai.with(k, CRANS[c.curseur.value]); abandon = false; afficher(); });
      return c;
    });

    function afficher() {
      $('d-cible').style.background = rgb(cible);
      $('d-moi').style.background = rgb(essai);
      $('d-cible').style.color = encreSur(cible);
      $('d-moi').style.color = encreSur(essai);
      curseurs.forEach(({ curseur, sortie }, k) => {
        curseur.value = CRANS.indexOf(essai[k]);
        curseur.setAttribute('aria-valuetext', essai[k]);
        curseur.style.setProperty('--piste', piste(essai, k, CRANS));
        sortie.textContent = essai[k];
      });
      remplirCodes($('d-codes'), couleurEnLettres(essai));
      // La jauge compare à l'écart le plus grand possible pour cette couleur.
      const ecart = cible.reduce((s, v, k) => s + Math.abs(v - essai[k]), 0);
      const maximum = cible.reduce((s, v) => s + Math.max(v, 255 - v), 0);
      const proche = ecart ? Math.min(99, Math.round(100 - ecart / maximum * 100)) : 100;
      $('d-jauge').style.width = `${proche}%`;
      const reponse = `C’était ${cible.join(', ')}, soit ${codeHexa(cible)}.`;
      $('d-texte').textContent = abandon ? reponse : ecart ? `Proximité\u00a0: ${proche} %.` : `Trouvé\u00a0! ${reponse}`;
      inactif($('d-reponse'), !ecart);
    }
    function nouvelle() {
      essai = [128, 128, 128];
      abandon = false;
      do cible = essai.map(() => CRANS[hasard(CRANS.length)]);
      while (cible.every((v, k) => Math.abs(v - essai[k]) < 64)); // trop proche du gris de départ
      afficher();
    }
    $('d-reponse').addEventListener('click', () => { abandon = true; essai = cible; afficher(); });
    $('d-autre').addEventListener('click', nouvelle);
    nouvelle();
  }

  loupe();
  lumieres();
  doser();
  profondeur();
  hdr();
  defi();
})();
