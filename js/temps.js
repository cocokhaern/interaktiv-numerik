/* Chapitre du temps. Partout, l'état est un nombre : les secondes écoulées depuis le 1er janvier 1970
   à minuit UTC. Les dates et les heures affichées en sont toujours déduites. */
(() => {
  const { $, REDUIT, POLICE, milliers, creer, choix, inactif, toile, carre } = Commun;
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
    /* « reste » : combien de vibrations manquent encore quand on choisit cette vitesse. Au ralenti,
       on commence juste avant que l'aiguille avance, sinon il faudrait l'attendre des heures. */
    const VITESSES = [
      { nom: 'Vitesse réelle', lenteur: 1, reste: RYTHME, duree: 'Une seconde dure une seconde.',
        texte: 'Le quartz et le compteur vont trop vite pour nos yeux. À 32\u00a0768, on repart de zéro et l’aiguille avance.' },
      { nom: '100 fois plus lent', lenteur: 100, reste: RYTHME / 20, duree: 'Une seconde dure 1 min 40.',
        texte: 'Le quartz est encore flou, mais on voit le compteur se remplir.' },
      { nom: '20\u00a0000 fois plus lent', lenteur: 20000, reste: 8, duree: 'Une seconde dure plus de 5 heures.',
        texte: 'On voit enfin le quartz vibrer. Chaque aller-retour ajoute 1 au compteur.' },
    ];
    const canevas = $('q-montre'), SAFRAN = '#f4ab25', BLANC = '#fff', ENCRE = '#1a1420';
    let vibrations = 0, vitesse = 0, marche = !REDUIT.matches, visible = false, id = 0, avant = 0;

    /* Un diapason : deux branches qui s'écartent et se rapprochent ensemble. */
    function diapason(g, x, y, t, ecart) {
      const demi = t * 0.17, bas = y + t * 0.18;
      g.beginPath();
      g.moveTo(x - demi - ecart, y - t * 0.5);
      g.lineTo(x - demi, bas);
      g.lineTo(x + demi, bas);
      g.lineTo(x + demi + ecart, y - t * 0.5);
      g.moveTo(x, bas);
      g.lineTo(x, y + t * 0.5);
      g.stroke();
    }
    function dessinerQuartz(g, x, y, t) {
      const ampleur = t * 0.1;
      g.strokeStyle = SAFRAN;
      g.lineWidth = t * 0.13;
      g.lineJoin = 'miter';
      if (VITESSES[vitesse].lenteur > 1000) return diapason(g, x, y, t, ampleur * Math.sin(2 * Math.PI * vibrations));
      // Trop rapide pour l'œil : on voit toutes les positions à la fois, sans clignotement.
      g.globalAlpha = 0.28;
      for (const e of [-1, -0.5, 0, 0.5, 1]) diapason(g, x, y, t, ampleur * e);
      g.globalAlpha = 1;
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
    function dessinerCompteur(g, x, y, large, haut) {
      const compte = Math.floor(vibrations) % RYTHME, jauge = haut * 0.2;
      g.fillStyle = BLANC;
      g.textBaseline = 'alphabetic';
      g.textAlign = 'left';
      g.font = `650 ${haut * 0.62}px ${POLICE}`;
      g.fillText(nombre(compte), x, y + haut * 0.52);
      g.textAlign = 'right';
      g.font = `500 ${haut * 0.22}px ${POLICE}`;
      g.fillText(`sur ${nombre(RYTHME)} vibrations`, x + large, y + haut * 0.52);
      g.globalAlpha = 0.25;
      g.fillRect(x, y + haut - jauge, large, jauge);
      g.globalAlpha = 1;
      g.fillStyle = SAFRAN;
      g.fillRect(x, y + haut - jauge, large * compte / RYTHME, jauge);
    }
    function dessiner() {
      const { g, l, h } = toile(canevas);
      const large = Math.min(l - 32, h * 1.5, 900), x = (l - large) / 2;
      const dessin = Math.min(h * 0.54, large * 0.46), haut = Math.min(h * 0.27, large * 0.24);
      const vide = (h - dessin - haut) / 3;
      dessinerQuartz(g, x + large * 0.24, vide + dessin / 2, dessin);
      dessinerCadran(g, x + large - dessin / 2, vide + dessin / 2, dessin);
      dessinerCompteur(g, x, vide * 2 + dessin, large, haut);
    }
    function boucle(maintenant) {
      // Après une longue pause du navigateur, on ne rattrape pas le temps perdu.
      const ecoule = Math.min(100, Math.max(0, maintenant - avant));
      avant = maintenant;
      vibrations += ecoule / 1000 * RYTHME / VITESSES[vitesse].lenteur;
      dessiner();
      id = requestAnimationFrame(boucle);
    }
    /* L'animation ne tourne que si le visiteur la voit et ne l'a pas arrêtée. À qui a demandé moins
       d'animations à son système, elle attend qu'il la lance. */
    function regler() {
      cancelAnimationFrame(id);
      $('q-marche').textContent = marche ? 'Arrêter' : 'Démarrer';
      if (!marche || !visible) return dessiner();
      avant = performance.now();
      id = requestAnimationFrame(boucle);
    }
    function choisir(i) {
      actif(vitesse = i);
      const { duree, texte, reste } = VITESSES[i];
      vibrations = Math.ceil((vibrations + reste) / RYTHME) * RYTHME - reste;
      $('q-duree').textContent = duree;
      $('q-texte').textContent = texte;
    }
    const actif = choix($('q-vitesses'), VITESSES.map(v => v.nom), i => { choisir(i); marche = true; regler(); });
    $('q-marche').addEventListener('click', () => { marche = !marche; regler(); });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; regler(); }).observe(canevas);
    redessiner(canevas, dessiner);
    choisir(0);
    regler();
  }

  /* ---------- Le compteur depuis 1970 ---------- */
  function compteur() {
    const SAUTS = [
      ['1 s', 1, 'Une seconde de plus ou de moins, c’est 1.'],
      ['1 min', 60, 'Une minute, c’est 60 secondes.'],
      ['1 h', HEURE, 'Une heure, c’est 60 × 60 = 3\u00a0600 secondes.'],
      ['1 jour', JOUR, 'Un jour, c’est 24 × 3\u00a0600 = 86\u00a0400 secondes.'],
      ['365 jours', 365 * JOUR, '365 jours, c’est 365 × 86\u00a0400 = 31\u00a0536\u00a0000 secondes.'],
    ];
    const MIN = -(2 ** 31), MAX = 4e9; // de 1901 à 2096
    const maintenant = () => Math.floor(Date.now() / 1000);
    let n = maintenant(), saut = 3, direct = true, visible = false, minuterie = 0;

    const cases = ['jours', 'heures', 'minutes', 'secondes'].map(nom => {
      const valeur = creer('b');
      $('c-decoupe').append(creer('div', {}, valeur, ' ', creer('span', { textContent: nom })));
      return valeur;
    });
    const actif = choix($('c-pas'), SAUTS.map(s => s[0]), i => { actif(saut = i); afficher(); });

    function afficher() {
      const reste = n - Math.floor(n / JOUR) * JOUR; // reste positif, même avant 1970
      const parts = [Math.floor(n / JOUR), Math.floor(reste / HEURE), Math.floor(reste % HEURE / 60), reste % 60];
      $('c-nombre').textContent = nombre(n);
      cases.forEach((c, i) => { c.textContent = nombre(parts[i]); });
      $('c-date').textContent = `${dateComplete(n)} UTC`;
      inactif($('c-moins'), n - SAUTS[saut][1] < MIN);
      inactif($('c-plus'), n + SAUTS[saut][1] > MAX);
      $('c-direct').setAttribute('aria-pressed', String(direct));
    }
    /* On attend la prochaine seconde entière au lieu de compter 1000 ms : aucun retard ne s'accumule. */
    function battre() {
      clearTimeout(minuterie);
      if (!direct || !visible) return;
      n = maintenant();
      afficher();
      minuterie = setTimeout(battre, 1000 - Date.now() % 1000);
    }
    function aller(vers, texte, enDirect = false) {
      n = vers;
      direct = enDirect;
      annoncer('c-texte', texte, `${nombre(n)}, ${dateComplete(n)}`);
      afficher();
      battre();
    }
    const DIRECT = 'C’est l’instant présent. Le nombre augmente de 1 à chaque seconde.';
    for (const [id, sens] of [['c-moins', -1], ['c-plus', 1]]) {
      $(id).addEventListener('click', () => aller(n + sens * SAUTS[saut][1],
        `${SAUTS[saut][2]}${n < JOUR && n + sens * SAUTS[saut][1] < 0 ? ' Avant 1970, le nombre est négatif.' : ''}`));
    }
    $('c-zero').addEventListener('click', () => aller(0, 'Le point de départ. Tout ce qui s’est passé avant porte un nombre négatif.'));
    $('c-direct').addEventListener('click', () => aller(maintenant(), DIRECT, true));
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; battre(); }).observe($('c-nombre'));
    actif(saut);
    aller(n, DIRECT, true);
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
    const ZONE = 'Europe/Paris', DEPART = 90; // 02:30, une première fois
    const NUITS = [
      { nom: 'Octobre 2027', bascule: Date.UTC(2027, 9, 31, 1) / 1000 },
      { nom: 'Mars 2027', bascule: Date.UTC(2027, 2, 28, 1) / 1000 },
    ];
    let nuit = 0;
    const curseur = $('d-minute');
    const debut = () => NUITS[nuit].bascule - 2 * HEURE; // on montre deux heures avant, et deux heures après
    const enEte = n => decalage(n, ZONE) === 2 * HEURE;

    function expliquer(n) {
      const { heure } = lire(n, ZONE), ete = enEte(n), apres = n >= NUITS[nuit].bascule;
      const regle = ete ? 'Heure d’été\u00a0: on ajoute 2 h à l’heure UTC.' : 'Heure d’hiver\u00a0: on ajoute 1 h à l’heure UTC.';
      if (nuit === 0 && heure.startsWith('02')) return `${apres ? 'Second' : 'Premier'} passage à ${heure}. ${regle}`;
      if (nuit === 1 && apres) return `${regle} L’affichage saute de 01:59 à 03:00\u00a0: 02:30 n’existe pas.`;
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
      inactif($('d-avant'), m < 60);
      inactif($('d-apres'), m + 60 > +curseur.max);
    }
    const actif = choix($('d-sens'), NUITS.map(n => n.nom), i => {
      actif(nuit = i);
      curseur.value = DEPART;
      dessinerFrise();
      afficher();
    });
    curseur.value = DEPART;
    curseur.addEventListener('input', afficher);
    for (const [id, pas] of [['d-avant', -60], ['d-apres', 60]]) {
      $(id).addEventListener('click', () => { curseur.value = +curseur.value + pas; afficher(); });
    }
    actif(nuit);
    dessinerFrise();
    afficher();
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
    const signe = () => ecart < 0 ? '−' : '+';
    /* « largeur » : la part de la ligne, sur 24. « changer » renvoie la nouvelle date, « unite » nomme le pas. */
    const MORCEAUX = [
      { nom: 'année', largeur: 10, unite: 'un an', changer: s => ajouterMois(12 * s), valeur: () => d.getUTCFullYear(),
        titre: 'L’année, sur quatre chiffres', texte: () => 'Avec 27 seulement, on ne saurait pas s’il s’agit de 1927 ou de 2027.' },
      { nom: 'mois', largeur: 7, unite: 'un mois', changer: ajouterMois, valeur: () => `-${deux(d.getUTCMonth() + 1)}`,
        titre: 'Le mois, toujours en deuxième', texte: () => `Aucun doute possible\u00a0: ${deux(d.getUTCMonth() + 1)} est ici le mois ${/^[ao]/.test(nomDuMois()) ? 'd’' : 'de '}${nomDuMois()}.` },
      { nom: 'jour', largeur: 7, unite: 'un jour', changer: s => plusTard(s * JOUR), valeur: () => `-${deux(d.getUTCDate())}`,
        titre: 'Le jour, en dernier', texte: () => 'Du plus grand au plus petit\u00a0: rangées par ordre alphabétique, ces dates se retrouvent aussi dans l’ordre du temps.' },
      { nom: 'repère', largeur: 4, valeur: () => 'T',
        titre: 'La lettre T, pour «\u00a0time\u00a0»', texte: () => 'Elle sépare la date de l’heure, sans laisser d’espace au milieu.' },
      { nom: 'heure', largeur: 11, unite: 'une heure', changer: s => plusTard(s * HEURE), valeur: () => `${deux(d.getUTCHours())}:30:00`,
        titre: 'L’heure, de 00 à 23', texte: () => 'Heures, minutes, secondes. Compter sur 24 heures évite de préciser matin ou après-midi.' },
      { nom: 'décalage', largeur: 9, unite: 'une heure', valeur: () => `${signe()}${deux(Math.abs(ecart))}:00`,
        titre: 'Le décalage avec UTC', texte: () => 'L’heure écrite reste la même, mais le nombre change\u00a0: 14:30 à Paris et 14:30 à Tokyo ne sont pas le même instant.' },
    ];
    const nomDuMois = () => d.toLocaleDateString('fr-FR', { month: 'long', timeZone: 'UTC' });
    const DECALAGE = MORCEAUX.at(-1);

    const boutons = MORCEAUX.map((m, i) => {
      const b = creer('button', { type: 'button' }, creer('b'), ' ', creer('small', { textContent: m.nom }));
      b.style.gridColumn = `span ${m.largeur}`;
      b.addEventListener('click', () => { choisi = i; afficher(); });
      return b;
    });
    $('i-morceaux').append(...boutons);

    const possible = (m, sens) => m === DECALAGE ? ecart + sens >= -12 && ecart + sens <= 14
      : Boolean(m.changer) && dansLesLimites(m.changer(sens));
    function changer(sens) {
      const m = MORCEAUX[choisi];
      if (m === DECALAGE) ecart += sens; else d = m.changer(sens);
      afficher();
    }
    function afficher() {
      const m = MORCEAUX[choisi];
      boutons.forEach((b, i) => {
        b.firstChild.textContent = MORCEAUX[i].valeur();
        b.setAttribute('aria-pressed', String(i === choisi));
      });
      $('i-nombre').textContent = `${nombre(d / 1000 - ecart * HEURE)} secondes`;
      $('i-titre').textContent = m.titre;
      annoncer('i-texte', m.texte(), `${$('i-morceaux').textContent}, ${$('i-nombre').textContent}`);
      for (const [id, sens, signePas] of [['i-moins', -1, '−'], ['i-plus', 1, '+']]) {
        $(id).textContent = m.unite ? `${signePas} ${m.unite}` : signePas;
        inactif($(id), !possible(m, sens));
      }
    }
    $('i-moins').addEventListener('click', () => changer(-1));
    $('i-plus').addEventListener('click', () => changer(1));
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
        ? 'Avec huit octets, les cases de gauche attendent, vides.'
        : 'Rien ne déborde. Avec huit octets, il y a de la place pour 292 milliards d’années.';
      if (reste > 0) return `Encore ${reste} seconde${reste > 1 ? 's' : ''} avant la limite.`;
      if (reste === 0) return 'La limite\u00a0: un 0 pour le signe, puis trente et un 1. C’est le plus grand nombre possible.';
      return 'La retenue est arrivée jusqu’au signe. Le nombre devient négatif, et l’ordinateur affiche une date de 1901.';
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
      const jours = (champ.valueAsNumber - ZERO) / (JOUR * 1000);
      $('t-jours').textContent = champ.value && champ.validity.valid ? jours : '\u00a0';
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
  norme();
  limite();
  tableur();
})();
