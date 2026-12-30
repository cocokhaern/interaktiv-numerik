/* Chapitre du temps. Partout, l'état est un nombre : les secondes écoulées depuis le 1er janvier 1970
   à minuit UTC. Les dates et les heures affichées en sont toujours déduites. */
(() => {
  const { $, POLICE, milliers, hasard, creer, choix, inactif, toile, carre, transition } = Commun;
  const HEURE = 3600, JOUR = 86400;
  const deux = n => String(n).padStart(2, '0');
  /* Un vrai signe moins, aussi large qu'un chiffre, et des espaces pleines : en grands chiffres
     étroits, l'espace fine habituelle ne sépare plus assez les milliers. */
  const nombre = n => milliers(n).replace('-', '−').replaceAll('\u202f', '\u00a0');

  /* ---------- Lire un nombre dans un fuseau ----------
     Le navigateur connaît les fuseaux du monde entier, leurs changements d'heure compris, et
     les applique hors ligne. Lui demander la date évite de recopier ces règles, qui changent. */
  const formats = {};
  function lire(n, zone = 'UTC') {
    formats[zone] ??= new Intl.DateTimeFormat('fr-FR', {
      timeZone: zone, weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
    });
    const p = Object.fromEntries(formats[zone].formatToParts(n * 1000).map(({ type, value }) => [type, value]));
    const quantieme = p.day === '1' ? '1er' : p.day;
    return {
      heure: `${p.hour}:${p.minute}`, secondes: p.second,
      jour: `${p.weekday} ${quantieme} ${p.month}`, date: `${p.weekday} ${quantieme} ${p.month} ${p.year}`,
    };
  }
  const dateComplete = n => { const l = lire(n); return `${l.date}, ${l.heure}:${l.secondes}`; };

  /* Écrit une explication. « lu » n'est que pour les lecteurs d'écran : ce qui a changé dans la scène,
     et qu'ils n'annonceraient pas. */
  const annoncer = (id, texte, lu = '') => $(id).replaceChildren(texte, creer('span', { className: 'sr', textContent: lu && ` ${lu}` }));

  /* Un dessin sur canevas ne suit pas seul la taille de sa scène ni l'arrivée de la police. */
  function redessiner(canevas, dessiner) {
    new ResizeObserver(dessiner).observe(canevas);
    document.fonts.ready.then(dessiner);
  }

  /* ---------- Le quartz ----------
     L'état est le nombre de vibrations comptées. Il donne tout le dessin : la position du quartz,
     le compteur, et l'aiguille, qui avance d'un cran toutes les 32 768 vibrations. */
  function quartz() {
    const RYTHME = 32768;
    const canevas = $('q-montre'), SAFRAN = '#f4ab25', BLANC = '#fff', ENCRE = '#1a1420', CRISTAL = '#dfe6ff';
    let vibrations = 0, id = 0, avant = 0;

    /* Le composant tel qu'on le trouve dans une montre, ouvert pour montrer l'intérieur : un boîtier de
       métal, et dedans une lame de quartz fendue en deux branches, couvertes d'électrodes dorées. */
    function lame(g, x, haut, t, ecart) {
      const branche = t * 0.1, fente = t * 0.05, pied = haut + t * 0.42;
      for (const cote of [-1, 1]) {
        const bas = x + cote * fente / 2, sommet = bas + cote * ecart, large = cote * branche;
        g.fillStyle = CRISTAL;
        g.beginPath();
        g.moveTo(sommet, haut);
        g.lineTo(sommet + large, haut);
        g.lineTo(bas + large, pied);
        g.lineTo(bas, pied);
        g.fill();
        g.strokeStyle = SAFRAN;
        g.lineWidth = branche * 0.4;
        g.beginPath();
        g.moveTo(sommet + large / 2, haut + t * 0.05);
        g.lineTo(bas + large / 2, pied);
        g.stroke();
      }
    }
    function dessinerQuartz(g, x, y, t) {
      const haut = y - t / 2, large = t * 0.46, boitier = t * 0.74, dedans = haut + t * 0.08, socle = dedans + t * 0.42;
      g.strokeStyle = BLANC;
      g.fillStyle = '#ffffff1f';
      g.lineWidth = Math.max(2, t * 0.014);
      g.fillRect(x - large / 2, haut, large, boitier);
      g.strokeRect(x - large / 2, haut, large, boitier);
      // Le quartz bouge bien trop vite pour l'œil : on voit toutes ses positions à la fois.
      g.globalAlpha = 0.4;
      for (const e of [0, 0.5, 1]) lame(g, x, dedans, t, t * 0.045 * e);
      g.globalAlpha = 1;
      g.fillStyle = CRISTAL;
      g.fillRect(x - t * 0.125, socle, t * 0.25, t * 0.14);
      g.strokeStyle = SAFRAN; // les deux fils, par où passe le courant
      g.lineWidth = t * 0.025;
      for (const cote of [-1, 1]) {
        g.beginPath();
        g.moveTo(x + cote * t * 0.075, socle);
        g.lineTo(x + cote * t * 0.075, y + t / 2);
        g.stroke();
      }
      g.fillStyle = BLANC;
      g.fillRect(x - large / 2, haut + boitier - t * 0.07, large, t * 0.07);
      legender(g, 'quartz', x + t * 0.14, dedans + t * 0.2, x + large / 2 + t * 0.12, t);
      legender(g, 'boîtier', x + large / 2, haut + boitier - t * 0.12, x + large / 2 + t * 0.12, t);
    }
    const taille = t => Math.min(24, Math.max(13, t * 0.09));
    function legender(g, mot, depuis, y, vers, t) {
      g.fillStyle = g.strokeStyle = BLANC;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(depuis, y);
      g.lineTo(vers, y);
      g.stroke();
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.font = `500 ${taille(t)}px ${POLICE}`;
      g.fillText(mot, vers + 5, y);
    }
    function dessinerCadran(g, x, y, t) {
      const r = t / 2, tour = 2 * Math.PI, angle = Math.floor(vibrations / RYTHME) % 60 / 60 * tour;
      g.fillStyle = BLANC;
      g.beginPath();
      g.arc(x, y, r, 0, tour);
      g.fill();
      g.strokeStyle = ENCRE;
      for (let i = 0; i < 60; i++) {
        const a = i / 60 * tour, debut = r * (i % 5 ? 0.88 : 0.78);
        g.lineWidth = i % 5 ? 1 : 2.5;
        g.beginPath();
        g.moveTo(x + Math.sin(a) * debut, y - Math.cos(a) * debut);
        g.lineTo(x + Math.sin(a) * r * 0.95, y - Math.cos(a) * r * 0.95);
        g.stroke();
      }
      g.lineWidth = t * 0.035;
      g.beginPath();
      g.moveTo(x - Math.sin(angle) * r * 0.18, y + Math.cos(angle) * r * 0.18);
      g.lineTo(x + Math.sin(angle) * r * 0.74, y - Math.cos(angle) * r * 0.74);
      g.stroke();
    }
    /* Le diviseur : la puce qui reçoit les vibrations et n'en laisse sortir qu'un signal sur 32 768. */
    function dessinerDiviseur(g, x, y, large, haut) {
      const compte = Math.floor(vibrations) % RYTHME, marge = haut * 0.14, jauge = haut * 0.16;
      const gauche = x + marge, droite = x + large - marge, bas = y + haut - marge - jauge;
      g.fillStyle = '#ffffff1f';
      g.strokeStyle = BLANC;
      g.lineWidth = 2;
      g.fillRect(x, y, large, haut);
      g.strokeRect(x, y, large, haut);
      g.fillStyle = BLANC;
      g.textBaseline = 'alphabetic';
      g.textAlign = 'left';
      g.font = `650 ${haut * 0.44}px ${POLICE}`;
      g.fillText(nombre(compte), gauche, y + haut * 0.56);
      g.textAlign = 'right';
      g.font = `500 ${haut * 0.17}px ${POLICE}`;
      g.fillText('diviseur', droite, y + haut * 0.27);
      g.font = `650 ${haut * 0.23}px ${POLICE}`;
      g.fillText(`÷ ${nombre(RYTHME)}`, droite, y + haut * 0.56);
      g.globalAlpha = 0.25;
      g.fillRect(gauche, bas, droite - gauche, jauge);
      g.globalAlpha = 1;
      g.fillStyle = SAFRAN;
      g.fillRect(gauche, bas, (droite - gauche) * compte / RYTHME, jauge);
    }
    /* Les deux liaisons : les vibrations descendent du quartz, le signal remonte vers l'aiguille.
       Il s'allume un quart de seconde, le temps que l'œil le remarque. */
    function dessinerLiaisons(g, quartz, cadran, haut, bas, t) {
      const depuis = vibrations % RYTHME / RYTHME;
      const allume = vibrations >= RYTHME && depuis < 0.25, milieu = (haut + bas) / 2;
      g.strokeStyle = SAFRAN;
      g.lineWidth = t * 0.025;
      g.beginPath();
      for (const cote of [-1, 1]) {
        g.moveTo(quartz + cote * t * 0.075, haut - 2); // un léger recouvrement évite un joint visible
        g.lineTo(quartz + cote * t * 0.075, bas);
      }
      g.stroke();
      g.strokeStyle = allume ? SAFRAN : BLANC;
      g.lineWidth = t * (allume ? 0.07 : 0.025);
      g.beginPath();
      g.moveTo(cadran, bas);
      g.lineTo(cadran, haut);
      g.stroke();
      g.fillStyle = BLANC;
      g.textBaseline = 'middle';
      g.font = `500 ${taille(t)}px ${POLICE}`;
      g.textAlign = 'left';
      g.fillText(`${nombre(RYTHME)} vibrations`, quartz + t * 0.15, milieu);
      g.textAlign = 'right';
      g.fillText('1 signal', cadran - t * 0.08, milieu);
    }
    function dessiner() {
      const { g, l, h } = toile(canevas);
      const large = Math.min(l - 32, h * 1.5, 900), x = (l - large) / 2;
      const dessin = Math.min(h * 0.5, large * 0.42), haut = Math.min(h * 0.32, large * 0.3), lien = Math.min(h * 0.12, large * 0.12);
      const y = (h - dessin - lien - haut) / 2, quartz = x + dessin * 0.26, cadran = x + large - dessin / 2;
      dessinerQuartz(g, quartz, y + dessin / 2, dessin);
      dessinerCadran(g, cadran, y + dessin / 2, dessin);
      dessinerLiaisons(g, quartz, cadran, y + dessin, y + dessin + lien, dessin);
      dessinerDiviseur(g, x, y + dessin + lien, large, haut);
    }
    function boucle(maintenant) {
      // Après une longue pause du navigateur, on ne rattrape pas le temps perdu.
      const ecoule = Math.min(100, Math.max(0, maintenant - avant));
      avant = maintenant;
      vibrations += ecoule / 1000 * RYTHME;
      dessiner();
      id = requestAnimationFrame(boucle);
    }
    /* Le mouvement est ici l'explication : il tourne en permanence, sans bouton, comme les signaux du
       chapitre des nombres. Il s'arrête seulement hors de l'écran, pour ne pas user la batterie. */
    new IntersectionObserver(([e]) => {
      cancelAnimationFrame(id);
      if (!e.isIntersecting) return;
      avant = performance.now();
      id = requestAnimationFrame(boucle);
    }).observe(canevas);
    redessiner(canevas, dessiner);
  }

  /* ---------- Le compteur depuis 1970 ----------
     Un voyage dans le temps : le nombre défile et la date suit, ou l'inverse, ce sont les deux
     lectures d'un même état. */
  function compteur() {
    const MILLIARD = 1e9, DUREE = 1400; // en millisecondes, le temps d'un voyage
    const DEBUT = Date.UTC(1930) / 1000, FIN = Date.UTC(2040) / 1000; // les bords de la ligne du temps
    const maintenant = () => Math.floor(Date.now() / 1000);
    const MOMENTS = [
      { nom: 'Premier pas\nsur la Lune', instant: () => Date.UTC(1969, 6, 21, 2, 56, 15) / 1000,
        texte: 'Neil Armstrong pose le pied sur la Lune. On est avant 1970, donc le nombre est négatif.' },
      { nom: 'Zéro', instant: () => 0, texte: 'Tout part d’ici, pour tous les ordinateurs qui comptent de cette façon.' },
      { nom: 'Création\nde ce site', instant: () => Date.UTC(2026, 11, 26, 16, 8, 57) / 1000,
        texte: 'Le premier message du projet est parti à cette seconde-là. À Paris, il était 17:08.' },
      { nom: 'Maintenant', instant: maintenant, direct: true, texte: 'Nous voilà aujourd’hui\u00a0: le nombre augmente de 1 à chaque seconde.' },
    ];
    const curseur = $('c-voyage'), naissance = $('c-naissance');
    let n = maintenant(), direct = true, actuel = null, arrivee = null, visible = false, minuterie = 0, arreterVoyage = () => {}, avantAppui = null;

    const part = s => Math.min(1, Math.max(0, (s - DEBUT) / (FIN - DEBUT)));
    const trait = creer('i');
    $('c-epoque').append(trait, ...[1950, 1970, 1990, 2010, 2030].map(annee => {
      const repere = creer('span', { textContent: annee, className: annee === 1970 ? 'zero' : '' });
      repere.style.setProperty('--ici', part(Date.UTC(annee) / 1000));
      return repere;
    }));

    function afficher() {
      const [de, a] = [part(0), part(n)].sort((x, y) => x - y);
      $('c-nombre').textContent = nombre(n);
      $('c-date').textContent = dateComplete(n);
      trait.style.setProperty('--de', de);
      trait.style.setProperty('--a', a);
      trait.className = n < 0 ? 'avant' : '';
      curseur.value = Math.floor(n / JOUR);
      curseur.setAttribute('aria-valuetext', `${lire(n).date}, nombre ${nombre(n)}`);
    }
    /* On attend la prochaine seconde entière au lieu de compter 1000 ms : aucun retard ne s'accumule. */
    function battre() {
      clearTimeout(minuterie);
      if (!direct || !visible) return;
      n = maintenant();
      afficher();
      minuterie = setTimeout(battre, 1000 - Date.now() % 1000);
    }
    /* Tout nouveau geste interrompt le voyage en cours et le direct. */
    function partir(texte, moment = null) {
      arreterVoyage();
      clearTimeout(minuterie);
      direct = false;
      actuel = moment;
      arrivee = null;
      boutons.forEach((b, i) => b.setAttribute('aria-pressed', String(MOMENTS[i] === moment)));
      $('c-texte').textContent = texte;
    }
    function voyager(vers, texte, moment) {
      partir(texte, moment);
      const depart = n;
      arrivee = vers;
      arreterVoyage = transition(DUREE, p => {
        const doux = p * p * (3 - 2 * p); // démarre et s'arrête en douceur
        n = Math.round(depart + (vers - depart) * doux);
        afficher();
        if (p === 1 && moment?.direct) { direct = true; battre(); }
      });
    }

    const boutons = MOMENTS.map(m => {
      const b = creer('button', { type: 'button', textContent: m.nom });
      b.addEventListener('click', () => voyager(m.instant(), m.texte, m));
      return b;
    });
    $('c-moments').append(...boutons);

    curseur.min = DEBUT / JOUR;
    curseur.max = FIN / JOUR;
    /* Un doigt qui traverse le curseur pour faire défiler la page ne doit pas non plus arrêter le direct.
       commun.js remet la valeur du curseur ; on passe après lui, sur « window », pour remettre le reste. */
    curseur.addEventListener('pointerdown', () => { avantAppui = { n: arrivee ?? n, texte: $('c-texte').textContent, moment: actuel }; });
    addEventListener('pointercancel', e => {
      if (e.target !== curseur || !avantAppui) return;
      partir(avantAppui.texte, avantAppui.moment);
      n = avantAppui.n; // un voyage interrompu ainsi va droit à son arrivée
      direct = Boolean(actuel?.direct);
      afficher();
      battre();
    });
    curseur.addEventListener('input', () => {
      partir('Quand on avance d’un jour, on ajoute 24 × 3\u00a0600 secondes, soit 86\u00a0400.');
      n = curseur.value * JOUR;
      afficher();
    });
    naissance.min = '1902-01-01';
    naissance.max = new Date().toISOString().slice(0, 10);
    naissance.addEventListener('input', () => {
      if (!naissance.value || !naissance.validity.valid) return; // une année tapée à moitié
      const jour = naissance.valueAsNumber / 1000, fete = jour + MILLIARD;
      voyager(jour, `Votre milliardième seconde de vie ${fete < maintenant() ? 'est passée' : 'arrivera'} le ${lire(fete).date}, vers 31 ans et 8 mois.`);
    });

    new IntersectionObserver(([e]) => { visible = e.isIntersecting; battre(); }).observe($('c-nombre'));
    partir(MOMENTS.at(-1).texte, MOMENTS.at(-1));
    direct = true;
    afficher();
  }

  /* ---------- Un instant, plusieurs heures ---------- */
  /* La carte : 45 lignes de 120 cases, de 3 degrés chacune, du 78e parallèle nord au 57e sud.
     Chaque case est un bit, 1 pour la terre et 0 pour la mer, écrit en hexadécimal : quatre cases
     par signe. D'après les contours de Natural Earth, qui sont dans le domaine public. */
  const CARTE = `
    00000f2fc7fff80000000007c00000 00001ebb807ff800000201fff61000 03c037dbf83ff0000e003fffffffc0
    87ffffff9e3f80007fdfffffffffff 27ffffff1c1e0601efffffffffffff 07fffff8300c0003dffffffffffffc
    0183fff83e000023cfffffffffe040 0000ffff3f0000219fffffffffc0c0 00007fffff800057ffffffffffe080
    00003fffffc0003ffffffffffff000 00001ffffe00001fffffffffffc000 00001ffff800007ffc77ffffff9000
    00001ffff00000707ffbfffffe0000 00001fffe000007017fbfffff22000 00000fffc000003f00fffffff0c000
    000007ff8000007fdbfffffff80000 000003f0800000fffff7fffff80000 000000f0000001fffff9fffff00000
    00000070000003ffff7f1fffe00000 00000076080001fffffe0f9f000000 0000001e000003ffffbc0e1f080000
    00000003000003fffff00607000000 000000011e0001fffff80601000000 000000003f0000fffff80004040000
    000000003fe00043fff0000c300000 000000007fe00001ffe00006e00000 000000007ff80001ffc00006e88000
    000000007fff0000ff800002007000 000000007fff0000ff800000803800 000000003fff0000ff800000000000
    000000003ffe0000ffc8000001d000 000000001ffe0000ff98000007d800 0000000007fe0000ff1000000ff800
    0000000007fc00007f3000003ffc00 000000000ff000007e0000003ffe00 000000000ff000007e0000003ffe00
    000000000fe000003c0000003ffe00 000000000fc0000020000000107c00 000000001f80000000000000001c02
    000000001e00000000000000000002 000000001e0000000000000000000c 000000001c00000000000000000008
    000000001800000000000000000000 000000001800000000000000000000 000000000400000000000000000000`.trim().split(/\s+/).map(ligne => [...ligne].flatMap(signe => [...parseInt(signe, 16).toString(2).padStart(4, '0')].map(Number)));
  const DEGRES = 3, NORD = 78;
  const VILLES = [
    { nom: 'New York', zone: 'America/New_York', lat: 40.7, lon: -74 },
    { nom: 'Paris', zone: 'Europe/Paris', lat: 48.9, lon: 2.3 },
    { nom: 'Delhi', zone: 'Asia/Kolkata', lat: 28.6, lon: 77.2 },
    { nom: 'Tokyo', zone: 'Asia/Tokyo', lat: 35.7, lon: 139.7 },
    { nom: 'Sydney', zone: 'Australia/Sydney', lat: -33.9, lon: 151.2 },
  ];
  /* Fait-il jour à cet endroit ? On cherche le point où le Soleil est au zénith : sa longitude suit
     l'heure, sa latitude suit la saison. Il fait jour à moins d'un quart de tour de ce point.
     Le calcul néglige quelques minutes d'écart au fil de l'année, moins de deux cases ici. */
  function eclairage(n) {
    const rad = Math.PI / 180, heures = (n % JOUR) / HEURE;
    const jourDeLAnnee = (n / JOUR) % 365.2425; // le 1er janvier 1970 était un début d'année
    const soleilLat = -23.44 * Math.cos(2 * Math.PI * (jourDeLAnnee + 10) / 365.2425) * rad;
    const soleilLon = (12 - heures) * 15;
    return (lat, lon) => Math.sin(lat * rad) * Math.sin(soleilLat)
      + Math.cos(lat * rad) * Math.cos(soleilLat) * Math.cos((lon - soleilLon) * rad) > 0;
  }
  /* Le décalage d'une ville : on lit son heure comme si elle était en UTC, et on compare. */
  function decalage(n, zone) {
    const p = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' })
      .formatToParts(n * 1000).reduce((o, { type, value }) => ({ ...o, [type]: +value }), {});
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) / 1000 - n;
  }
  const enHeures = s => `${Math.floor(s / HEURE)}\u00a0h${s % HEURE ? `\u00a0${deux(s % HEURE / 60)}` : ''}`;

  function villes() {
    const COULEURS = { jour: ['#6f8dff', '#f4ab25'], nuit: ['#0d1650', '#4a56a6'] }; // mer, terre
    const QUART = 900, canevas = $('v-carte'), curseur = $('v-instant');
    const minuit = Math.floor(Date.now() / 1000 / JOUR) * JOUR;
    let ville = 1;
    const instant = () => minuit + curseur.value * QUART;

    function dessiner() {
      const { g, l, h } = toile(canevas), n = instant(), faitJour = eclairage(n), c = l / 120;
      CARTE.forEach((ligne, y) => ligne.forEach((terre, x) => {
        const jour = faitJour(NORD - (y + 0.5) * DEGRES, -180 + (x + 0.5) * DEGRES);
        g.fillStyle = COULEURS[jour ? 'jour' : 'nuit'][terre];
        carre(g, x, y, c);
      }));
      const corps = Math.min(26, Math.max(12, l / 42)), haut = corps * 1.4;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      VILLES.forEach((v, i) => {
        const x = (v.lon + 180) / 360 * l, y = (NORD - v.lat) / DEGRES * c, choisie = i === ville;
        // Sur grand écran, la place permet de nommer les villes.
        const cote = Math.max(6, c * 1.4), texte = `${l > 700 ? `${v.nom} ` : ''}${lire(n, v.zone).heure}`;
        g.font = `650 ${corps}px ${POLICE}`;
        const large = g.measureText(texte).width + corps * 0.6;
        const gauche = Math.min(l - large, x - large / 2), dessus = Math.min(h - haut, y + cote);
        g.fillStyle = choisie ? '#fff' : '#1a1420';
        g.fillRect(x - cote / 2 - 1, y - cote / 2 - 1, cote + 2, cote + 2);
        g.fillRect(gauche, dessus, large, haut);
        g.fillStyle = choisie ? '#1a1420' : '#fff';
        g.fillRect(x - cote / 2 + 1, y - cote / 2 + 1, cote - 2, cote - 2);
        g.fillText(texte, gauche + large / 2, dessus + haut / 2 + 1);
      });
    }
    function afficher() {
      const n = instant(), { nom, zone } = VILLES[ville], d = decalage(n, zone), local = lire(n, zone);
      $('v-nombre').textContent = nombre(n);
      curseur.setAttribute('aria-valuetext', `${nombre(n)}, soit ${lire(n).heure} UTC`);
      $('v-heure').textContent = `À ${nom}, il est ${local.heure}, ${local.jour}.`;
      $('v-texte').textContent = `Pour l’afficher, on ${d < 0 ? 'retire' : 'ajoute'} ${enHeures(Math.abs(d))} à l’heure UTC, soit ${nombre(Math.abs(d))} secondes.`;
      dessiner();
    }
    const actif = choix($('v-villes'), VILLES.map(v => v.nom), i => { actif(ville = i); afficher(); });
    curseur.value = Math.floor((Date.now() / 1000 - minuit) / QUART);
    curseur.addEventListener('input', afficher);
    redessiner(canevas, dessiner);
    actif(ville);
    afficher();
  }

  /* ---------- L'heure doublée ou sautée ---------- */
  function changement() {
    const ZONE = 'Europe/Paris', DEPART = 90; // en octobre, 02:30 une première fois
    const MARS = 0, OCTOBRE = 1; // les rangs dans NUITS
    const NUITS = [
      { nom: 'Mars 2027', bascule: Date.UTC(2027, 2, 28, 1) / 1000 },
      { nom: 'Octobre 2027', bascule: Date.UTC(2027, 9, 31, 1) / 1000 },
    ];
    let nuit = OCTOBRE; // la nuit qui donne son titre au sous-chapitre
    const curseur = $('d-minute');
    const debut = () => NUITS[nuit].bascule - 2 * HEURE; // on montre deux heures avant, et deux heures après
    const enEte = n => decalage(n, ZONE) === 2 * HEURE;

    function expliquer(n) {
      const { heure } = lire(n, ZONE), ete = enEte(n), apres = n >= NUITS[nuit].bascule;
      const regle = ete ? 'Heure d’été\u00a0: on ajoute 2 h à l’heure UTC.' : 'Heure d’hiver\u00a0: on ajoute 1 h à l’heure UTC.';
      if (nuit === OCTOBRE && heure.startsWith('02')) return `${apres ? 'Second' : 'Premier'} passage à ${heure}. ${regle}`;
      if (nuit === MARS && apres) return `${regle} On passe directement de 01:59 à 03:00, donc 02:30 n’existe pas\u00a0!`;
      return regle;
    }
    function dessinerFrise() {
      const repere = creer('i');
      $('d-frise').replaceChildren(...[0, 1, 2, 3].map(k => {
        const n = debut() + k * HEURE;
        return creer('div', { className: enEte(n) ? 'ete' : '' },
          creer('strong', { textContent: `${parseInt(lire(n, ZONE).heure)}\u00a0h` }), creer('small', { textContent: enEte(n) ? 'été' : 'hiver' }));
      }), repere);
    }
    function afficher() {
      const m = +curseur.value, n = debut() + m * 60, { heure } = lire(n, ZONE);
      $('d-heure').textContent = heure;
      $('d-nombre').textContent = nombre(n);
      $('d-frise').style.setProperty('--p', m / 240);
      curseur.setAttribute('aria-valuetext', `${heure}, heure d’${enEte(n) ? 'été' : 'hiver'}, nombre ${nombre(n)}`);
      $('d-texte').textContent = expliquer(n);
    }
    const actif = choix($('d-sens'), NUITS.map(n => n.nom), i => {
      actif(nuit = i);
      curseur.value = DEPART;
      dessinerFrise();
      afficher();
    });
    curseur.value = DEPART;
    curseur.addEventListener('input', afficher);
    actif(nuit);
    dessinerFrise();
    afficher();
  }

  /* ---------- La grande table des fuseaux ----------
     La table entière est dans fuseaux.js, et l'on en montre une seule zone à la fois : son nom sur la
     première rangée, ses lignes sur les suivantes. L'état est le rang du changement choisi dans cette
     zone : le passage de la ligne « rang - 1 » à la ligne « rang ». */
  const HISTOIRES = [
    { nom: 'Samoa, 2011', lieu: 'Pacific/Apia', rang: 4,
      texte: 'Le pays rejoint ceux qui ont un jour d’avance. On était jeudi, nous voilà samedi\u00a0: 24 heures ont sauté\u00a0!' },
    { nom: 'Alaska, 1867', lieu: 'America/Sitka', rang: 1,
      texte: 'La Russie remet l’Alaska aux États-Unis, qui l’ont acheté. On prend la date de l’Amérique\u00a0: le même jour recommence.' },
    { nom: 'Paris, 1940', lieu: 'Europe/Paris', rang: 3,
      texte: 'L’armée allemande occupe la ville et lui impose l’heure de Berlin, soit une heure de plus.' },
    { nom: 'Népal, 1986', lieu: 'Asia/Kathmandu', rang: 2,
      texte: 'Le Népal quitte l’heure de l’Inde et ajoute un quart d’heure\u00a0: 5 h 45 d’avance sur UTC.' },
    { nom: 'Kiribati, 1994', lieu: 'Pacific/Kiritimati', rang: 3,
      texte: 'Une partie du pays avait un jour de retard sur l’autre. Pour la rattraper, elle saute le 31 décembre 1994.' },
    { nom: 'Corée du Nord, 2015', lieu: 'Asia/Pyongyang', rang: 4,
      texte: 'On recule d’une demi-heure, pour effacer l’heure héritée de l’occupation japonaise.' },
  ];
  const CONTINENTS = {
    Africa: 'Afrique', America: 'Amérique', Antarctica: 'Antarctique', Arctic: 'Arctique', Asia: 'Asie', Atlantic: 'Atlantique',
    Australia: 'Australie', Europe: 'Europe', Indian: 'Océan Indien', Pacific: 'Pacifique',
  };
  function fuseaux() {
    const { ZONES, LIEUX } = Fuseaux;
    const menu = $('f-lieu'), curseur = $('f-change'), scene = $('f-scene'), corps = $('f-table').tBodies[0];
    const total = ZONES.reduce((n, z) => n + z.lignes.length, 0);
    let lieu, rang, haut = 0, rangees = 5; // « haut » : la première ligne visible, quand la zone est trop longue

    const zone = () => LIEUX.get(lieu);
    const ville = nom => nom.split('/').at(-1).replaceAll('_', ' ');
    const signer = s => { // « +05:45 », avec les secondes quand il y en a
      const a = Math.abs(s), reste = a % 60;
      return `${s < 0 ? '−' : '+'}${deux(Math.floor(a / HEURE))}:${deux(Math.floor(a / 60) % 60)}${reste ? `:${deux(reste)}` : ''}`;
    };
    const enDuree = s => [[Math.floor(s / HEURE), 'h'], [Math.floor(s / 60) % 60, 'min'], [s % 60, 's']].filter(([n]) => n).map(p => p.join('\u00a0')).join(' ');

    /* Une phrase pour n'importe quel changement de la table, déduite de ses deux lignes. */
    function expliquer() {
      const histoire = HISTOIRES.find(h => h.lieu === lieu && h.rang === rang);
      if (histoire) return histoire.texte;
      const [a, b] = zone().lignes.slice(rang - 1), ecart = a.apres - a.avant, nom = ville(zone().nom);
      if (a.cases[2] === '-00') return 'Avant cette date, la table ne donne aucune heure, car elle considère ce lieu comme inhabité.';
      if (b.cases[2] === '-00') return 'À partir de cette date, la table ne donne plus d’heure, car elle considère ce lieu comme inhabité.';
      if (Math.abs(ecart) > JOUR / 2) return `${nom} rejoint les pays qui ont un jour ${ecart > 0 ? 'd’avance\u00a0: une journée disparaît.' : 'de retard\u00a0: la même journée recommence.'}`;
      if (a.cases[2] === 'LMT') return `Jusqu’ici, ${nom} vivait à l’heure de son Soleil. ${ecart
        ? `Avec l’heure commune, les montres ${ecart > 0 ? 'avancent' : 'reculent'} de ${enDuree(Math.abs(ecart))}.` : 'Cette heure devient officielle.'}`;
      if (ecart) return `À ${nom}, on ${ecart > 0 ? 'avance' : 'recule'} de ${enDuree(Math.abs(ecart))}. Le décalage passe de ${signer(a.avant)} à ${signer(a.apres)}.`;
      if (a.cases[0] !== b.cases[0]) return `À ${nom}, les montres ne bougent pas ce jour-là. Le décalage de base change, mais l’heure d’été compense exactement la différence.`;
      if (a.cases[1] !== b.cases[1]) return `À ${nom}, l’heure ne bouge pas ce jour-là. Ce sont les règles de l’heure d’été qui changent.`;
      if (a.cases[2] !== b.cases[2]) return `À ${nom}, l’heure ne bouge pas ce jour-là, seul son nom change.`;
      return `À ${nom}, l’heure ne bouge pas ce jour-là\u00a0: la table passe simplement à la ligne suivante.`;
    }
    /* La table reste immobile, et c'est la ligne en couleur qui s'y déplace. Si la zone est trop longue
       pour l'écran, on la fait glisser juste assez pour que les deux lignes du changement se voient. */
    function dessinerTable() {
      const { nom, lignes } = zone(), visibles = Math.min(lignes.length, rangees - 1); // une rangée pour le nom
      haut = Math.min(Math.max(haut, rang + 1 - visibles), rang - 1, lignes.length - visibles);
      corps.replaceChildren(creer('tr', {}, creer('th', { scope: 'rowgroup', colSpan: 4, textContent: `Zone ${nom}` })),
        ...lignes.slice(haut, haut + visibles).map(({ cases }, i) =>
          creer('tr', { className: { [rang - 1]: 'avant', [rang]: 'apres' }[haut + i] ?? '' }, ...cases.map(textContent => creer('td', { textContent })))));
    }
    function afficher() {
      const { lignes, nom } = zone(), { fin, avant, apres } = lignes[rang - 1];
      const moments = [[fin - 1, avant], [fin, apres]].map(([n, decalage]) => ({ n, ...lire(n + decalage) }));
      $('f-bascule').replaceChildren(...moments.map(m => creer('p', {},
        creer('span', { textContent: nombre(m.n) }), creer('span', { textContent: m.date }), creer('b', { textContent: `${m.heure}:${m.secondes}` }))));
      $('f-rang').textContent = lieu === nom
        ? `${lignes.length} lignes, sur les ${nombre(total)} de la table`
        : `${ville(lieu)} a la même heure que ${ville(nom)} depuis 1970`;
      curseur.max = lignes.length - 1;
      curseur.value = rang;
      curseur.disabled = lignes.length === 2; // un seul changement : rien à parcourir
      const lu = moments.map(m => `${m.date}, ${m.heure}:${m.secondes}`).join(', puis ');
      curseur.setAttribute('aria-valuetext', lu);
      annoncer('f-texte', expliquer(), lu);
      dessinerTable();
    }
    function aller(vers, r) {
      if (vers !== lieu) haut = 0;
      lieu = vers;
      rang = r;
      afficher();
    }

    const groupe = (label, options) => creer('optgroup', { label }, ...options.map(([texte, valeur]) => creer('option', { textContent: texte, value: valeur })));
    const noms = [...LIEUX.keys()].sort((a, b) => ville(a).localeCompare(ville(b)));
    menu.append(groupe('Des histoires', HISTOIRES.map((h, i) => [h.nom, i])),
      ...Object.entries(CONTINENTS).map(([dossier, label]) => groupe(label, noms.filter(n => n.startsWith(`${dossier}/`)).map(n => [ville(n), n]))));
    menu.addEventListener('change', () => {
      const histoire = HISTOIRES[menu.value];
      if (histoire) aller(histoire.lieu, histoire.rang);
      else aller(menu.value, LIEUX.get(menu.value).lignes.length - 1); // le changement le plus récent
    });
    $('f-hasard').addEventListener('click', () => {
      const vers = noms[hasard(noms.length)], { lignes } = LIEUX.get(vers);
      const sauts = lignes.flatMap((l, i) => (i + 1 < lignes.length && l.avant !== l.apres ? [i + 1] : []));
      menu.value = vers;
      aller(vers, sauts.length ? sauts[hasard(sauts.length)] : 1);
    });
    curseur.addEventListener('input', () => {
      if (HISTOIRES[menu.value]) menu.value = lieu; // on quitte l'histoire, le menu redonne le nom du lieu
      aller(lieu, +curseur.value);
    });
    /* La place dépend de l'écran : on compte combien de rangées y tiennent. */
    function mesurer() {
      const occupe = [...scene.children].reduce((h, e) => h + (e === corps.parentNode ? corps.parentNode.tHead.offsetHeight : e.offsetHeight), 0);
      const libre = scene.clientHeight - occupe - 3 * parseFloat(getComputedStyle(scene).rowGap);
      rangees = Math.max(3, Math.floor(libre / corps.parentNode.tHead.offsetHeight));
      dessinerTable();
    }
    aller(HISTOIRES[0].lieu, HISTOIRES[0].rang);
    new ResizeObserver(mesurer).observe(scene);
  }

  /* ---------- La norme ISO 8601 ----------
     « d » est la date telle qu'elle est écrite, sans décalage. L'instant s'obtient en retirant celui-ci. */
  function norme() {
    let d = new Date(Date.UTC(2027, 3, 3, 14, 30)), ecart = 2, choisi = 1;
    /* Un mois de plus que le 31 mars donnerait le 1er mai : on s'arrête au dernier jour du mois. */
    function ajouterMois(mois) {
      const cible = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + mois, 1, d.getUTCHours(), 30));
      const dernier = new Date(Date.UTC(cible.getUTCFullYear(), cible.getUTCMonth() + 1, 0)).getUTCDate();
      cible.setUTCDate(Math.min(d.getUTCDate(), dernier));
      return cible;
    }
    const plusTard = secondes => new Date(+d + secondes * 1000);
    const dansLesLimites = x => x.getUTCFullYear() >= 1970 && x.getUTCFullYear() <= 2099;
    const heure = x => `${deux(x.getUTCHours())}:${deux(x.getUTCMinutes())}`;
    const jourEtHeure = x => `${x.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, ${heure(x)}`;
    const universel = () => plusTard(-ecart * HEURE);
    const enHeures = n => `${n} heure${n > 1 ? 's' : ''}`;
    /* « changer » renvoie la nouvelle date, « unite » nomme le pas. « avant » est le signe qui sépare
       un morceau du précédent : il reste hors du morceau, sinon « -04 » se lirait comme un nombre négatif. */
    const MORCEAUX = [
      { nom: 'année', avant: '', unite: 'un an', changer: s => ajouterMois(12 * s), valeur: () => d.getUTCFullYear(),
        titre: 'L’année, toujours sur quatre chiffres', texte: () => 'Avec 27 seulement, on ne saurait pas si on parle de 1927 ou de 2027.' },
      { nom: 'mois', avant: '-', unite: 'un mois', changer: ajouterMois, valeur: () => deux(d.getUTCMonth() + 1),
        titre: 'Le mois, toujours en deuxième', texte: () => `Plus de doute possible\u00a0: ${deux(d.getUTCMonth() + 1)}, c’est le mois ${/^[ao]/.test(nomDuMois()) ? 'd’' : 'de '}${nomDuMois()}. Et les tirets ne sont là que pour séparer.` },
      { nom: 'jour', avant: '-', unite: 'un jour', changer: s => plusTard(s * JOUR), valeur: () => deux(d.getUTCDate()),
        titre: 'Le jour, en dernier', texte: () => 'Comme on va du plus grand au plus petit, trier ces dates par ordre alphabétique suffit à les remettre dans l’ordre du temps.' },
      { nom: 'T', avant: '', valeur: () => 'T',
        titre: 'La lettre T, comme «\u00a0time\u00a0»', texte: () => 'Elle sert juste à séparer la date de l’heure sans mettre d’espace.' },
      { nom: 'heure', avant: '', unite: 'une heure', changer: s => plusTard(s * HEURE), valeur: () => `${heure(d)}:00`,
        titre: 'L’heure, de 00 à 23', texte: () => 'Heures, minutes, secondes. Et comme on compte sur 24 heures, pas besoin de préciser matin ou après-midi.' },
      { nom: 'décalage', avant: '', unite: 'une heure', valeur: () => `${ecart < 0 ? '-' : '+'}${deux(Math.abs(ecart))}:00`,
        titre: 'Le décalage avec UTC', texte: () => `${ecart ? `Ici, les montres ont ${enHeures(Math.abs(ecart))} ${ecart > 0 ? 'd’avance' : 'de retard'} sur UTC` : 'Ici, les montres sont à l’heure UTC'}, l’heure de Londres en hiver. Sans ça, on ne sait pas de quel instant on parle.` },
    ];
    const nomDuMois = () => d.toLocaleDateString('fr-FR', { month: 'long', timeZone: 'UTC' });
    const DECALAGE = MORCEAUX.at(-1);

    const actif = choix($('i-morceaux'), MORCEAUX.map(m => m.nom), i => { actif(choisi = i); afficher(); });

    const possible = (m, sens) => m === DECALAGE ? ecart + sens >= -12 && ecart + sens <= 14
      : Boolean(m.changer) && dansLesLimites(m.changer(sens));
    function changer(sens) {
      const m = MORCEAUX[choisi];
      if (m === DECALAGE) ecart += sens; else d = m.changer(sens);
      afficher();
    }
    function afficher() {
      const m = MORCEAUX[choisi];
      $('i-ecriture').replaceChildren(...MORCEAUX.flatMap(x => [x.avant, x === m ? creer('mark', { textContent: x.valeur() }) : String(x.valeur())]));
      $('i-place').textContent = jourEtHeure(d);
      $('i-utc').textContent = jourEtHeure(universel());
      $('i-nombre').textContent = nombre(universel() / 1000);
      $('i-titre').textContent = m.titre;
      annoncer('i-texte', m.texte(), $('i-ecriture').textContent);
      for (const [id, sens, signePas] of [['i-moins', -1, '−'], ['i-plus', 1, '+']]) {
        $(id).textContent = m.unite ? `${signePas} ${m.unite}` : signePas;
        inactif($(id), !possible(m, sens));
      }
    }
    $('i-moins').addEventListener('click', () => changer(-1));
    $('i-plus').addEventListener('click', () => changer(1));
    actif(choisi);
    afficher();
  }

  /* ---------- 2038 ----------
     « n » est le vrai nombre de secondes. Le compteur n'en garde que les derniers bits, et relit le
     premier d'entre eux comme un signe : c'est là que la date bascule. */
  function limite() {
    const MAX = 2 ** 31 - 1, AUTOUR = 9;
    const TAILLES = [['4 octets', 32], ['8 octets', 64]];
    let n = MAX - 2, taille = 0;
    const lu = () => Number(BigInt.asIntN(TAILLES[taille][1], BigInt(n)));

    function expliquer() {
      const reste = MAX - n;
      if (taille === 1) return reste >= 0
        ? 'Avec huit octets, il reste beaucoup de cases libres à gauche.'
        : 'Rien ne déborde\u00a0! Avec huit octets, on a de la place pour 292 milliards d’années.';
      if (reste > 0) return `Encore ${reste} seconde${reste > 1 ? 's' : ''} avant la limite.`;
      if (reste === 0) return 'On touche la limite\u00a0: un 0 pour le signe, puis trente et un 1. Impossible d’écrire un nombre plus grand.';
      return 'La retenue est remontée jusqu’au signe\u00a0: le nombre devient négatif, et l’ordinateur affiche une date de 1901\u00a0!';
    }
    function afficher() {
      const bitsTous = BigInt.asUintN(TAILLES[taille][1], BigInt(n)).toString(2).padStart(TAILLES[taille][1], '0');
      $('l-bits').replaceChildren(...[...bitsTous].map((b, i) =>
        creer('i', { textContent: b, className: `${b === '1' ? 'un' : ''}${i ? '' : ' signe'}` })));
      $('l-bits').setAttribute('aria-label', `Le compteur en binaire\u00a0: ${bitsTous.match(/.{8}/g).join(' ')}`);
      $('l-nombre').textContent = nombre(lu());
      $('l-date').textContent = `${dateComplete(lu())} UTC`;
      annoncer('l-texte', expliquer(), `${nombre(lu())}, ${dateComplete(lu())}`);
      inactif($('l-moins'), n <= MAX - AUTOUR);
      inactif($('l-plus'), n >= MAX + AUTOUR);
    }
    const actif = choix($('l-taille'), TAILLES.map(t => t[0]), i => { actif(taille = i); afficher(); });
    $('l-moins').addEventListener('click', () => { n--; afficher(); });
    $('l-plus').addEventListener('click', () => { n++; afficher(); });
    actif(taille);
    afficher();
  }

  /* ---------- Le tableur ----------
     Excel compte les jours. Son jour 1 est le 1er janvier 1900, mais il compte aussi un 29 février 1900
     qui n'a pas existé : à partir de mars 1900, tout se passe comme si le jour 0 était le 30 décembre 1899. */
  function tableur() {
    const ZERO = Date.UTC(1899, 11, 30), champ = $('t-date');
    const afficher = () => {
      const valide = champ.value && champ.validity.valid;
      $('t-jours').textContent = valide ? nombre((champ.valueAsNumber - ZERO) / (JOUR * 1000)) : '\u00a0';
      $('t-epoch').textContent = valide ? nombre(champ.valueAsNumber / 1000) : '\u00a0'; // à minuit, heure UTC
    };
    const auj = new Date();
    champ.value = `${auj.getFullYear()}-${deux(auj.getMonth() + 1)}-${deux(auj.getDate())}`;
    champ.addEventListener('input', afficher);
    afficher();
  }

  quartz();
  compteur();
  villes();
  changement();
  fuseaux();
  norme();
  limite();
  tableur();
})();
