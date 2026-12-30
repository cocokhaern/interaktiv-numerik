/* Chapitre du son. Un son est un tableau de 44 100 mesures par seconde, entre −1 et 1 : c'est la
   position de la membrane, vers l'arrière ou vers l'avant. Tous les dessins, tous les sons joués et le
   fichier WAV sont calculés à partir de ce tableau : ce que l'on voit est donc ce que l'on entend. */
(() => {
  const { $, REDUIT, POLICE, milliers, bits, hexa, creer, choix, inactif, toile } = Commun;
  const RYTHME = 44100, TOUR = Math.PI * 2;
  const BLANC = '#fff', SAFRAN = '#f4ab25', DISCRET = '#ffffff73';
  /* Un vrai signe moins, et des espaces pleines, plus lisibles dans des chiffres étroits. */
  const nombre = n => milliers(n).replace('-', '−').replaceAll('\u202f', '\u00a0');
  const borne = (v, min, max) => Math.min(max, Math.max(min, v));

  /* Un dessin sur canevas ne suit pas seul la taille de sa scène ni l'arrivée de la police. */
  function redessiner(canevas, dessiner) {
    new ResizeObserver(dessiner).observe(canevas);
    document.fonts.ready.then(dessiner);
  }

  /* ============================================================ Les sons */
  /* Une seconde de son, calculée mesure par mesure. Chaque vibration qui le compose est décrite par
     [vibrations par seconde, force, vitesse à laquelle elle s'éteint]. */
  function composer(vibrations) {
    const mesures = Float32Array.from({ length: RYTHME }, (_, i) => {
      const t = i / RYTHME;
      return vibrations.reduce((s, [f, force, chute = 0]) => s + force * Math.exp(-chute * t) * Math.sin(TOUR * f * t), 0);
    });
    return egaliser(mesures);
  }
  /* Ramène le son à une même force, sans toucher aux limites : la plus grande mesure vaut 0,9. */
  function egaliser(mesures) {
    const sommet = mesures.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
    return sommet ? mesures.map(v => v * 0.9 / sommet) : mesures;
  }
  /* Adoucit le début et la fin : un son coupé net claque. */
  function adoucir(mesures, debut, fin) {
    const n = mesures.length;
    return mesures.map((v, i) => v * Math.min(1, i / (debut * RYTHME), (n - 1 - i) / (fin * RYTHME)));
  }
  /* « aigu » est la vibration la plus rapide du son. Une cloche en réunit beaucoup à la fois : les plus
     rapides s'éteignent en premier, et il ne reste à la fin qu'une note grave et faible. */
  const VIBRATIONS_CLOCHE = [[220, 0.5, 3.4], [440, 1, 5], [528, 0.6, 6], [660, 0.4, 6], [880, 0.6, 7], [1175, 0.4, 9],
    [1760, 0.4, 11], [2350, 0.3, 14], [3520, 0.25, 17], [4900, 0.2, 21], [6700, 0.16, 25], [8800, 0.12, 30]];
  const SONS = [
    { nom: 'Note grave', fichier: 'note-grave', aigu: 220, mesures: composer([[220, 1]]) },
    { nom: 'Note aiguë', fichier: 'note-aigue', aigu: 880, mesures: composer([[880, 1]]) },
    { nom: 'Accord', fichier: 'accord', aigu: 392, mesures: composer([[262, 1], [330, 1], [392, 1]]) },
    { nom: 'Cloche', fichier: 'cloche', aigu: 8800, discret: true, vibrations: VIBRATIONS_CLOCHE, mesures: adoucir(composer(VIBRATIONS_CLOCHE), 0.001, 0.02) },
  ];

  /* Le zoom et le fichier suivent un même son, du premier au dernier atelier. Les autres ateliers
     ont leur propre choix et partent toujours de la cloche : ses nombreux harmoniques et sa fin très
     faible rendent la perte évidente, alors qu'une note pure n'y perdrait rien. */
  const CLOCHE = SONS[3];
  const choisi = { suivi: CLOCHE, rythme: CLOCHE, finesse: CLOCHE, trajet: CLOCHE };
  const surSon = { suivi: [], rythme: [], finesse: [], trajet: [] }; // ce qu'il faut redessiner quand un choix change
  let activer = [];
  function choisirSon(atelier, son) {
    choisi[atelier] = son;
    activer.forEach(f => f());
    surSon[atelier].forEach(f => f());
  }
  function remplirChoix() {
    activer = [...document.querySelectorAll('[data-sons]')].map(hote => {
      const atelier = hote.dataset.sons;
      const liste = ['finesse', 'trajet'].includes(atelier) ? SONS.filter(s => s.discret) : SONS;
      hote.replaceChildren();
      const actif = choix(hote, liste.map(s => s.nom), i => choisirSon(atelier, liste[i]));
      for (const b of hote.children) b.className = 'btn';
      hote.hidden = liste.length < 2;
      return () => actif(liste.indexOf(choisi[atelier]));
    });
    activer.forEach(f => f());
  }

  /* ============================================================ L'écoute */
  /* Un seul son à la fois. Le navigateur n'autorise le son qu'après un geste : le contexte audio n'est
     donc créé qu'au premier appui. */
  const Lecteur = (() => {
    const VOLUME = 0.3, FONDU = 0.012; // un fondu de quelques millièmes de seconde évite un claquement
    let contexte = null, source = null, gain = null, depart = 0, duree = 1, auBout = null;
    function ouvrir() {
      contexte ??= new AudioContext({ sampleRate: RYTHME });
      // Sans cela, un iPhone en mode silencieux couperait le son demandé par le visiteur.
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
      contexte.resume();
      return contexte;
    }
    function lacher() {
      if (!source) return;
      const t = contexte.currentTime;
      source.onended = null;
      gain.gain.setTargetAtTime(0, t, FONDU / 3);
      source.stop(t + FONDU * 2);
      source = null;
    }
    function jouer(mesures, boucle, position = 0) {
      lacher();
      const tampon = contexte.createBuffer(1, mesures.length, RYTHME), t = contexte.currentTime;
      tampon.copyToChannel(mesures, 0);
      source = new AudioBufferSourceNode(contexte, { buffer: tampon, loop: boucle });
      gain = new GainNode(contexte, { gain: 0 });
      gain.gain.setTargetAtTime(VOLUME, t, FONDU / 3);
      source.connect(gain).connect(contexte.destination);
      duree = mesures.length / RYTHME;
      depart = t - position;
      source.onended = () => arreter();
      source.start(t, position);
    }
    function arreter() {
      lacher();
      const f = auBout;
      auBout = null;
      f?.();
    }
    const position = () => source ? Math.max(0, contexte.currentTime - depart) % duree : null;
    return {
      ouvrir, arreter, position,
      lancer(mesures, boucle, fin) { arreter(); ouvrir(); auBout = fin; jouer(mesures, boucle); },
      // Change le son sans l'interrompre : on entend un réglage au moment où on le bouge.
      remplacer: mesures => jouer(mesures, true, position()),
    };
  })();
  /* Un bouton qui lance l'écoute et l'arrête. Le son tourne en boucle, pour qu'on entende l'effet d'un
     réglage pendant qu'on le change. « surLecture » est appelée au départ et à l'arrêt. */
  const boutonsEcoute = [];
  function brancherEcoute(bouton, mesures, { boucle = true, surLecture = () => {} } = {}) {
    let actif = false;
    boutonsEcoute.push(bouton);
    const libelle = bouton.textContent;
    const montrer = oui => {
      actif = oui;
      bouton.textContent = oui ? 'Arrêter' : libelle;
      surLecture(oui);
    };
    bouton.addEventListener('click', () => {
      if (actif) return Lecteur.arreter();
      Lecteur.lancer(mesures(), boucle, () => montrer(false));
      montrer(true);
    });
    // Un son ne continue pas quand on a quitté ce qu'il illustre.
    const vu = bouton.closest('.sous-chapitre, .essai');
    new IntersectionObserver(([e]) => { if (!e.isIntersecting && actif) Lecteur.arreter(); }).observe(vu);
    return { rafraichir() { if (actif) boucle ? Lecteur.remplacer(mesures()) : Lecteur.arreter(); } };
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) Lecteur.arreter(); });

  /* ============================================================ Le dessin des mesures */
  /* Dessine « n » mesures à partir de « debut », en barres posées sur le milieu. Quand une barre serait
     plus fine que l'écran ne le permet, on dessine pour chaque colonne la plus haute et la plus basse des
     mesures qu'elle contient : c'est la forme que montrent tous les logiciels de son. */
  function tracerMesures(g, { x, y, l, demi, debut, n, valeur, couleur = () => SAFRAN }) {
    const pas = l / n;
    g.save();
    g.beginPath();
    g.rect(x, y - demi, l, demi * 2);
    g.clip();
    if (pas < 3) {
      g.fillStyle = couleur(-1);
      for (let c = 0; c < l; c++) {
        let haut = 0, bas = 0;
        for (let i = Math.floor(debut + c / pas); i < debut + (c + 1) / pas; i++) {
          const v = valeur(i);
          haut = Math.max(haut, v);
          bas = Math.min(bas, v);
        }
        g.fillRect(x + c, y - haut * demi - 0.5, 1.2, (haut - bas) * demi + 1);
      }
    } else {
      const joint = Math.min(2, pas * 0.2);
      for (let i = Math.floor(debut); i < debut + n; i++) {
        const haut = valeur(i) * demi;
        g.fillStyle = couleur(i);
        g.fillRect(x + (i - debut) * pas + joint / 2, y - Math.max(haut, 0) - 0.5, pas - joint, Math.abs(haut) + 1);
      }
    }
    g.restore();
  }
  /* Une courbe continue. « f » donne la position pour une abscisse de 0 à 1. */
  function tracerCourbe(g, { x, y, l, demi }, f, couleur, epaisseur) {
    g.strokeStyle = couleur;
    g.lineWidth = epaisseur;
    g.lineJoin = 'round';
    g.beginPath();
    for (let c = 0; c <= l; c++) g.lineTo(x + c, y - f(c / l) * demi);
    g.stroke();
  }
  function tracerAxe(g, x, y, l) {
    g.fillStyle = DISCRET;
    g.fillRect(x, y - 0.5, l, 1);
  }
  const mesure = (mesures, i) => mesures[i] ?? 0; // avant le début et après la fin, le silence

  /* La seconde entière, avec un cadre autour du passage agrandi. */
  function tracerEnsemble(canevas, mesures, debut, n, lecture = null, couleur = '#ffffffb3') {
    const { g, l, h } = toile(canevas);
    tracerMesures(g, { x: 0, y: h / 2, l, demi: h / 2 - 3, debut: 0, n: mesures.length, valeur: i => mesure(mesures, i), couleur: () => couleur });
    const large = Math.max(6, n / mesures.length * l), x = borne(debut / mesures.length * l + (n / mesures.length * l - large) / 2, 0, l - large);
    g.strokeStyle = couleur === SAFRAN ? BLANC : SAFRAN; // le cadre tranche toujours sur le son
    g.lineWidth = 3;
    g.strokeRect(x + 1.5, 1.5, large - 3, h - 3);
    if (lecture !== null) { g.fillStyle = BLANC; g.fillRect(lecture * l - 1, 0, 2, h); }
  }

  /* ============================================================ L'air qui vibre */
  function atelierVibration() {
    const RALENTI = 100;
    const canevas = $('v-dessin');
    let phase = 1, id = 0, avant = 0;
    const rythme = () => +$('v-rythme').value, force = () => +$('v-force').value / 100;
    // Une petite irrégularité, toujours la même, pour que l'air ne ressemble pas à une grille.
    const hasardFixe = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s) - 0.5; };

    function dessinerHautParleur(g, x, y, t, d) {
      const fond = x - t * 0.34, bord = t * 0.46;
      g.lineWidth = 2;
      g.strokeStyle = BLANC;
      g.fillStyle = '#ffffff1f';
      // L'aimant et l'armature ne bougent pas. Seule la membrane, en jaune, va et vient.
      for (const [gauche, haut, large, h] of [[fond - t * 0.16, -t * 0.2, t * 0.16, t * 0.4], [x - t * 0.03, -bord - t * 0.06, t * 0.06, t * 0.06], [x - t * 0.03, bord, t * 0.06, t * 0.06]]) {
        g.fillRect(gauche, y + haut, large, h);
        g.strokeRect(gauche, y + haut, large, h);
      }
      g.beginPath();
      g.moveTo(fond, y - t * 0.2); g.lineTo(x - t * 0.03, y - bord);
      g.moveTo(fond, y + t * 0.2); g.lineTo(x - t * 0.03, y + bord);
      g.stroke();
      g.fillStyle = SAFRAN;
      g.beginPath();
      g.moveTo(x, y - bord); g.lineTo(fond + t * 0.06 + d, y - t * 0.1);
      g.lineTo(fond + t * 0.06 + d, y + t * 0.1); g.lineTo(x, y + bord);
      g.quadraticCurveTo(x - t * 0.12 + d * 2, y, x, y - bord);
      g.fill();
    }
    function dessiner() {
      const { g, l, h } = toile(canevas), marge = Math.min(24, l * 0.04);
      const t = Math.min(h * 0.5, l * 0.3), x = marge + t * 0.54, y = marge + t * 0.52;
      const longueur = (l - x) * 0.42 * 220 / rythme(), k = TOUR / longueur; // un son aigu serre ses vagues
      const ampleur = force() * Math.min(l * 0.03, 0.75 / k);
      const position = d => Math.sin(phase - k * d); // l'air éloigné répète, plus tard, ce qu'a fait la membrane
      dessinerHautParleur(g, x, y, t, force() * t * 0.09 * position(0));
      const debut = x + t * 0.14, pas = borne(l / 62, 6.5, 13), points = Math.max(2, pas * 0.3);
      const haut = y - t * 0.52, rangs = Math.floor(t * 1.04 / pas), temoin = { i: Math.floor((l - debut) / pas * 0.55), j: Math.floor(rangs / 2) };
      for (let i = -1; debut + i * pas < l + pas; i++) for (let j = 0; j < rangs; j++) {
        const repos = debut + (i + hasardFixe(i, j) * 0.7) * pas, ici = i === temoin.i && j === temoin.j;
        const cote = ici ? points * 3 : points;
        g.fillStyle = ici ? SAFRAN : BLANC;
        g.fillRect(repos + ampleur * position(repos - x) - cote / 2, haut + (j + 0.5 + hasardFixe(j, i) * 0.7) * pas - cote / 2, cote, cote);
      }
      // Sous l'air, la même vibration en courbe, avec la même échelle horizontale.
      const taille = borne(l / 34, 13, 20), sommet = haut + t * 1.04 + taille * 2.6;
      const demi = Math.max(10, (h - sommet) / 2 - marge * 0.5), milieu = sommet + demi;
      tracerAxe(g, x, milieu, l - x);
      tracerCourbe(g, { x, y: milieu, l: l - x, demi }, p => force() * position(p * (l - x)), SAFRAN, 4);
      g.fillStyle = BLANC;
      g.textBaseline = 'middle';
      /* Deux cotes, comme sur un plan. La largeur d'une vibration dépend de la fréquence, et la hauteur
         de la courbe de l'intensité : chaque curseur change la sienne. Elles restent en place pendant
         que l'onde passe, pour qu'on puisse les lire. */
      const cote = sommet - taille * 0.7;
      tracerCote(g, x, cote, x + longueur, cote);
      g.font = `600 ${taille}px ${POLICE}`;
      const texte = '1 vibration', dedans = g.measureText(texte).width < longueur;
      g.textAlign = dedans ? 'center' : 'left';
      g.fillText(texte, dedans ? x + longueur / 2 : x + longueur + 10, dedans ? cote - taille * 0.8 : cote);
      tracerCote(g, x - 8, milieu - force() * demi, x - 8, milieu + force() * demi);
      g.textAlign = 'right';
      g.font = `600 condensed ${taille}px ${POLICE}`;
      g.fillText('intensité', x - 18, milieu);
    }
    /* Un trait terminé par deux petites barres. */
    function tracerCote(g, x1, y1, x2, y2) {
      const bout = 5, [dx, dy] = y1 === y2 ? [0, bout] : [bout, 0];
      g.strokeStyle = BLANC;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x1, y1); g.lineTo(x2, y2);
      for (const [x, y] of [[x1, y1], [x2, y2]]) { g.moveTo(x - dx, y - dy); g.lineTo(x + dx, y + dy); }
      g.stroke();
    }
    function boucle(maintenant) {
      phase += Math.min(100, Math.max(0, maintenant - avant)) / 1000 * TOUR * rythme() / RALENTI;
      avant = maintenant;
      dessiner();
      id = requestAnimationFrame(boucle);
    }
    /* À qui a demandé moins d'animations, on montre une image fixe. Le mouvement est pourtant ici
       l'explication : il démarre donc avec le bouton « Écouter », et s'arrête avec lui. */
    let visible = false, ecoutee = false;
    function animer() {
      cancelAnimationFrame(id);
      if (!visible || REDUIT.matches && !ecoutee) return;
      avant = performance.now();
      id = requestAnimationFrame(boucle);
    }
    const ecoute = brancherEcoute($('v-ecouter'), () => Float32Array.from({ length: RYTHME }, (_, i) => force() * Math.sin(TOUR * rythme() * i / RYTHME)),
      { surLecture(oui) { ecoutee = oui; animer(); } });
    function afficher() {
      const f = rythme();
      $('v-rythme-v').textContent = `${nombre(f)}\u00a0Hz`;
      $('v-rythme').setAttribute('aria-valuetext', `${nombre(f)} par seconde`);
      $('v-force-v').textContent = `${$('v-force').value}\u00a0%`;
      $('v-texte').textContent = `${nombre(f)} vibrations par seconde\u00a0: ${f < 260 ? 'c’est grave' : f < 600 ? 'ni grave, ni aigu' : 'c’est aigu'}. Le dessin est ralenti ${RALENTI} fois.`;
      dessiner();
      ecoute.rafraichir();
    }
    for (const c of ['v-rythme', 'v-force']) $(c).addEventListener('input', afficher);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; animer(); }).observe(canevas);
    redessiner(canevas, dessiner);
    afficher();
  }

  /* ============================================================ Zoomer dans un son */
  function atelierZoom() {
    let lecture = null, id = 0, avis = '';
    const vues = () => { // combien de mesures sont visibles, et à partir de laquelle
      const z = $('z-zoom').value / 100, mini = borne(Math.floor($('z-detail').clientWidth / 58), 5, 16);
      const n = Math.round(RYTHME ** (1 - z) * mini ** z); // chaque cran divise la durée par le même nombre
      const debut = borne(Math.round($('z-instant').value / 1000 * RYTHME - n / 2), 0, RYTHME - n);
      return { n, debut };
    };
    function dessiner() {
      const { n, debut } = vues(), { g, l, h } = toile($('z-detail')), pas = l / n;
      const y = h / 2, demi = h / 2 - 28;
      tracerEnsemble($('z-ensemble'), choisi.suivi.mesures, debut, n, lecture);
      tracerMesures(g, { x: 0, y, l, demi, debut, n, valeur: i => mesure(choisi.suivi.mesures, i) });
      tracerAxe(g, 0, y, l);
      if (lecture !== null) { g.fillStyle = BLANC; g.fillRect((lecture * RYTHME - debut) * pas - 1, 0, 2, h); }
      if (pas < 34) return;
      g.globalAlpha = Math.min(1, (pas - 34) / 12);
      g.fillStyle = BLANC;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = `600 condensed ${Math.min(19, pas / 3.4)}px ${POLICE}`;
      for (let i = debut; i < debut + n; i++) {
        const v = mesure(choisi.suivi.mesures, i);
        g.fillText(nombre(Math.round(v * 32768)), (i - debut + 0.5) * pas, y - v * demi + (v < 0 ? 14 : -13));
      }
      g.globalAlpha = 1;
    }
    function decrire(n) {
      if (n > 9000) return `On reconnaît la forme du son. Elle tient en ${nombre(n)} nombres.`;
      if (n > 700) return 'La vibration apparaît\u00a0: ce sont les allers-retours de la membrane.';
      if (n > 90) return 'La courbe semble encore lisse, et pourtant…';
      if (n > 24) return 'Elle est faite de petits pas\u00a0! Chaque barre est une mesure.';
      return 'Un nombre par mesure\u00a0! S’il est négatif, la membrane est vers l’arrière.';
    }
    function afficher() {
      const { n } = vues(), duree = n / RYTHME * 1000; // en millièmes de seconde
      const temps = n === RYTHME ? 'Une seconde entière' : `${duree.toLocaleString('fr-FR', { maximumSignificantDigits: 2 })} ${duree >= 2 ? 'millièmes' : 'millième'} de seconde`;
      $('z-zoom-v').textContent = `×\u00a0${nombre(Math.round(RYTHME / n))}`;
      $('z-zoom').setAttribute('aria-valuetext', `${nombre(n)} mesures visibles`);
      $('z-instant').setAttribute('aria-valuetext', `${$('z-instant').value} millièmes de seconde`);
      $('z-titre').textContent = `${temps}\u00a0: ${nombre(n)} mesures`;
      $('z-texte').textContent = avis || decrire(n);
      dessiner();
    }
    function suivre() {
      const p = Lecteur.position();
      lecture = p;
      dessiner();
      id = requestAnimationFrame(suivre);
    }
    const ecoute = brancherEcoute($('z-ecouter'), () => choisi.suivi.mesures, { boucle: false, surLecture(oui) {
      cancelAnimationFrame(id);
      lecture = null;
      if (oui && !REDUIT.matches) suivre(); else dessiner();
    } });
    for (const c of ['z-zoom', 'z-instant']) $(c).addEventListener('input', () => { avis = ''; afficher(); });
    surSon.suivi.push(() => { avis = ''; ecoute.rafraichir(); afficher(); });
    redessiner($('z-detail'), afficher);
    return texte => { avis = texte; afficher(); };
  }

  /* ============================================================ Votre voix */
  /* L'enregistrement ne quitte pas la page. On capte deux secondes et demie, puis on garde la seconde la
     plus forte : il est ainsi inutile de parler au bon moment. */
  function brancherMicro(annoncer) {
    const DUREE = 2500, bouton = $('micro');
    const REFUS = {
      NotAllowedError: 'Le navigateur n’a pas donné accès au micro. Vous pouvez l’autoriser dans ses réglages, ou continuer avec les autres sons.',
      NotFoundError: 'Aucun micro n’est branché. Les autres sons restent disponibles.',
    };
    const DEFAUT = 'L’enregistrement n’a pas fonctionné dans ce navigateur. Les autres sons restent disponibles.';
    let occupe = false;
    const attendre = duree => new Promise(fini => setTimeout(fini, duree));

    async function capter() {
      const flux = await navigator.mediaDevices.getUserMedia({ audio: true });
      try {
        annoncer('Parlez\u00a0! L’enregistrement dure deux secondes et demie.');
        const appareil = new MediaRecorder(flux), morceaux = [];
        appareil.ondataavailable = e => morceaux.push(e.data);
        const fini = new Promise((bon, mauvais) => { appareil.onstop = bon; appareil.onerror = e => mauvais(e.error); });
        appareil.start();
        await attendre(DUREE);
        appareil.stop();
        await fini;
        // Le navigateur a compressé ce qu'il a capté. Il le retransforme ici en 44 100 mesures par seconde.
        const contexte = Lecteur.ouvrir();
        return (await contexte.decodeAudioData(await new Blob(morceaux).arrayBuffer())).getChannelData(0);
      } finally {
        flux.getTracks().forEach(p => p.stop()); // éteint le micro, et son témoin
      }
    }
    function garderUneSeconde(tout) {
      const energie = i => (tout[i] ?? 0) ** 2;
      let somme = 0, meilleure = -1, debut = 0;
      for (let i = 0; i < RYTHME; i++) somme += energie(i);
      for (let i = 0; i + RYTHME <= tout.length; i++) {
        if (somme > meilleure) { meilleure = somme; debut = i; }
        somme += energie(i + RYTHME) - energie(i);
      }
      return Float32Array.from({ length: RYTHME }, (_, i) => tout[debut + i] ?? 0);
    }
    bouton.addEventListener('click', async () => {
      if (occupe) return;
      Lecteur.arreter();
      occupe = true;
      boutonsEcoute.forEach(b => inactif(b, true)); // sinon le micro capterait le son du chapitre
      const session = navigator.audioSession;
      try {
        if (!navigator.mediaDevices || !window.MediaRecorder) throw new Error('micro indisponible');
        annoncer('Votre navigateur va vous demander l’accès au micro.');
        if (session) session.type = 'play-and-record';
        const voix = garderUneSeconde(await capter());
        if (voix.every(v => Math.abs(v) < 0.01)) return annoncer('On n’entend presque rien. Rapprochez-vous du micro et recommencez.');
        const existante = SONS.find(s => s.voix);
        const s = existante ?? { nom: 'Ma voix', fichier: 'ma-voix', aigu: RYTHME / 2, discret: true, voix: true };
        s.mesures = adoucir(egaliser(voix), 0.005, 0.02);
        if (!existante) { SONS.push(s); remplirChoix(); }
        for (const atelier of Object.keys(choisi)) choisirSon(atelier, s);
        bouton.textContent = 'Recommencer l’enregistrement';
        annoncer('Voici votre voix. Elle vous suit aussi dans les ateliers suivants.');
      } catch (e) {
        annoncer(REFUS[e.name] ?? DEFAUT);
      } finally {
        if (session) session.type = 'playback';
        occupe = false;
        boutonsEcoute.forEach(b => inactif(b, false));
      }
    });
  }

  /* ============================================================ Combien de mesures par seconde ? */
  /* Ce que l'appareil rejoue quand on n'a gardé qu'une mesure sur k : la courbe la plus lisse qui passe
     par ces mesures. Chaque point est une moyenne des mesures voisines, dont les poids (dits de
     Lanczos) s'approchent de ceux d'un vrai lecteur. On ne filtre rien avant de retirer des
     mesures : c'est ce qui laisse apparaître les fausses notes. */
  const sinc = x => x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x);
  function rejouer(mesures, k) {
    if (k === 1) return mesures;
    const PORTEE = 12;
    // Les poids ne dépendent que de la place entre deux mesures gardées : k places possibles.
    const poids = Array.from({ length: k }, (_, p) => Array.from({ length: PORTEE * 2 }, (_, m) => {
      const x = p / k - (m - PORTEE + 1);
      return Math.abs(x) < PORTEE ? sinc(x) * sinc(x / PORTEE) : 0;
    }));
    return mesures.map((_, i) => {
      const base = Math.floor(i / k) - PORTEE + 1;
      return poids[i % k].reduce((s, w, m) => s + w * mesure(mesures, (base + m) * k), 0);
    });
  }

  function atelierRythme() {
    const DUREE = 0.006, DEBUT = 2205, COTE = 128; // un vingtième de seconde après l'attaque
    const saut = () => 2 ** (5 - $('r-rythme').value); // on garde une mesure sur 32, 16, 8, 4, 2 ou 1
    let rejoue; // le son que l'on entend, calculé à partir des seules mesures gardées
    function dessiner() {
      const k = saut(), { g, l, h } = toile($('r-son')), n = Math.round(DUREE * RYTHME), depart = Math.floor(DEBUT / k) * k;
      const { mesures } = choisi.rythme, place = { x: 0, y: h / 2, l, demi: h / 2 - 10 };
      tracerMesures(g, { ...place, debut: 0, n: n / k, valeur: i => mesure(mesures, depart + i * k), couleur: () => k > 1 ? '#f4ab2573' : SAFRAN });
      tracerAxe(g, 0, h / 2, l);
      if (k > 1) { // en blanc, le vrai son ; en jaune, celui que l'on rejoue en reliant les mesures gardées
        const courbe = source => p => mesure(source, Math.round(depart + p * n - k / 2));
        tracerCourbe(g, place, courbe(mesures), BLANC, 2);
        tracerCourbe(g, place, courbe(rejoue), SAFRAN, 4);
      }
      const canevas = $('r-image'), cote = COTE / k;
      canevas.width = canevas.height = cote; // c'est le CSS qui l'agrandit, en répétant les pixels
      canevas.getContext('2d').putImageData(new ImageData(Images.peindreToucan(cote), cote), 0, 0);
      $('r-pixels').textContent = `${cote} × ${cote} pixels`;
    }
    const ecoute = brancherEcoute($('r-ecouter'), () => rejoue);
    function decrire(k) {
      if (k === 1) return 'C’est le son d’origine. On n’a retiré aucune mesure.';
      const debut = `On garde une mesure sur ${k}.`, { aigu, vibrations, voix } = choisi.rythme, limite = RYTHME / k / 2;
      if (aigu < limite) return `${debut} ${vibrations ? 'Tous les harmoniques sont encore là.' : 'Ce son vibre assez lentement\u00a0: il reste intact.'}`;
      /* Avec R mesures par seconde, une note de f vibrations donne les mêmes mesures qu'une note de
         R − f. L'appareil rejoue toujours la plus lente des deux. */
      if (!vibrations && !voix) return `Fausse note\u00a0! On entend ${nombre(Math.round(limite * 2 - aigu))} vibrations par seconde, au lieu de ${nombre(aigu)}.`;
      if (voix) return `${debut} ${k < 8 ? 'Les harmoniques les plus aigus disparaissent.' : k < 32 ? 'Les harmoniques aigus ont disparu, et la voix est étouffée.' : 'Il ne reste presque rien de la voix.'}`;
      const reste = vibrations.filter(([f]) => f < limite).length;
      return `Une mesure sur ${k}\u00a0: il reste ${reste} vibrations sur ${vibrations.length}.`;
    }
    function afficher() {
      const k = saut(), n = nombre(Math.round(RYTHME / k));
      $('r-rythme-v').textContent = n;
      $('r-rythme').setAttribute('aria-valuetext', `${n} mesures par seconde`);
      $('r-texte').textContent = decrire(k);
      rejoue = rejouer(choisi.rythme.mesures, k);
      dessiner();
    }
    const changer = () => { afficher(); ecoute.rafraichir(); };
    $('r-rythme').addEventListener('input', changer);
    surSon.rythme.push(changer);
    redessiner($('r-son'), afficher);
  }

  /* ============================================================ La finesse */
  /* Arrondit une position à la hauteur la plus proche, parmi 2 puissance « b ». Avec un seul bit, il ne
     reste que deux hauteurs : une devant, une derrière. */
  function arrondir(v, b) {
    if (b === 1) return v >= 0 ? 0.5 : -0.5;
    const demi = 2 ** (b - 1);
    return borne(Math.round(v * demi), -demi, demi - 1) / demi;
  }
  function atelierFinesse() {
    const BITS = [1, 4, 8, 16], LOUPE = 441; // un centième de seconde
    const TEXTES = {
      1: 'En avant ou en arrière, rien d’autre. Le son grésille, et pourtant on le devine encore.',
      4: 'Il ne reste que quelques marches. À la fin, le son est plus faible que la première, et il disparaît.',
      8: 'C’est un octet par mesure. Quand le son faiblit, il ne reste que quelques marches, et un léger souffle apparaît.',
      16: 'C’est la finesse du CD. Même la fin du son, très faible, garde sa forme.',
    };
    const DISPARU = 'Ici, le son est plus faible que la première marche. Toutes ses mesures sont arrondies à zéro.';
    let b = 8, arrondies;
    const depart = () => Math.round($('p-instant').value / 1000 * RYTHME);
    const sommetEn = (mesures, i) => mesures.subarray(i, i + LOUPE).reduce((m, v) => Math.max(m, Math.abs(v)), 0);
    /* Au départ, la loupe est là où le son atteint un cinquième de sa force : en 4 bits, il lui reste
       deux marches, et en 8 bits, les siennes se voient encore. Plus à droite, on le voit disparaître. */
    function chercherDepart(mesures) {
      let meilleur = 0, ecart = Infinity;
      for (let i = 0; i + LOUPE <= RYTHME; i += LOUPE) {
        const e = Math.abs(Math.log((sommetEn(mesures, i) + 1e-6) / 0.2));
        if (e < ecart) { ecart = e; meilleur = i; }
      }
      return Math.round(meilleur / RYTHME * 1000);
    }
    function dessinerHauteurs(g, y, l, demi, pas) {
      if (pas * demi < 5) return;
      g.fillStyle = '#ffffff38';
      for (let v = 0; v <= 1; v += pas) for (const s of [-v, v]) g.fillRect(0, y - s * demi - 0.5, l, 1);
    }
    function dessiner() {
      const mesures = choisi.finesse.mesures;
      const haut = toile($('p-ensemble')), bas = toile($('p-detail'));
      const marche = b === 1 ? 0.5 : 2 / 2 ** b;
      dessinerHauteurs(haut.g, haut.h / 2, haut.l, haut.h / 2, marche);
      tracerMesures(haut.g, { x: 0, y: haut.h / 2, l: haut.l, demi: haut.h / 2, debut: 0, n: RYTHME, valeur: i => arrondies[i] });
      haut.g.strokeStyle = BLANC;
      haut.g.lineWidth = 2;
      const debut = depart(), x = debut / RYTHME * haut.l, cadre = Math.max(10, LOUPE / RYTHME * haut.l);
      haut.g.strokeRect(borne(x, 1, haut.l - cadre - 1), 1, cadre, haut.h - 2);
      // La loupe grossit davantage un son faible, sans quoi on ne verrait rien de lui.
      const etendue = Math.max(sommetEn(mesures, debut) * 1.3, 5 / 128);
      const place = { x: 0, y: bas.h / 2, l: bas.l, demi: bas.h / 2 };
      dessinerHauteurs(bas.g, bas.h / 2, bas.l, bas.h / 2, marche / etendue);
      tracerMesures(bas.g, { ...place, debut, n: LOUPE, valeur: i => borne((arrondies[i] ?? 0) / etendue, -1, 1) });
      tracerCourbe(bas.g, place, p => mesure(mesures, Math.round(debut + p * LOUPE)) / etendue, BLANC, 2);
    }
    const ecoute = brancherEcoute($('p-ecouter'), () => arrondies);
    function afficher() {
      const mesures = choisi.finesse.mesures;
      arrondies = mesures.map(v => arrondir(v, b));
      actif(BITS.indexOf(b));
      $('p-titre').textContent = `${nombre(2 ** b)} nombres${b === 1 ? '\u00a0: 0 et 1' : `, de ${nombre(-(2 ** (b - 1)))} à ${nombre(2 ** (b - 1) - 1)}`}`;
      observer();
      ecoute.rafraichir();
    }
    function observer() {
      const debut = depart(), muet = arrondies.subarray(debut, debut + LOUPE).every(v => v === 0);
      $('p-instant').setAttribute('aria-valuetext', `${$('p-instant').value} millièmes de seconde`);
      $('p-texte').textContent = muet && b < 16 ? DISPARU : TEXTES[b];
      dessiner();
    }
    function changerSon() {
      $('p-instant').value = chercherDepart(choisi.finesse.mesures);
      afficher();
    }
    const actif = choix($('p-bits'), BITS.map(n => `${n} bit${n > 1 ? 's' : ''}`), i => { b = BITS[i]; afficher(); });
    $('p-instant').addEventListener('input', observer);
    surSon.finesse.push(changerSon);
    changerSon();
    redessiner($('p-detail'), dessiner);
  }

  /* ============================================================ Du micro au casque */
  /* L'état est la liste des étapes abîmées. Chaque étape reçoit le son de la précédente et lui ajoute son
     défaut : une perte se transmet donc d'elle-même à toutes les suivantes, comme dans la réalité. */
  function atelierTrajet() {
    const DUREE = 0.006, DEBUT = 662, SAUT = 8, GRAVES = 700, APPEL = RYTHME / 8000, LOUPE = 1.3; // juste après l'attaque, quand les harmoniques aigus sonnent encore
    const souffle = Float32Array.from({ length: RYTHME }, () => (Math.random() - 0.5) * 0.12);
    /* Un appareil qui réduit lui-même le nombre de mesures retire d'abord les vibrations trop rapides : il
       ne crée donc pas de fausse note. « k » dit combien de fois il y a moins de mesures. */
    function limiter(mesures, k) {
      const PORTEE = 6, bord = Math.ceil(PORTEE * k);
      const poids = Array.from({ length: bord * 2 + 1 }, (_, j) => sinc((j - bord) / k) * sinc((j - bord) / (bord + 1)) / k);
      return mesures.map((_, i) => poids.reduce((s, w, j) => s + w * mesure(mesures, i + j - bord), 0));
    }
    /* Un petit haut-parleur suit mal les vibrations lentes. Ce calcul classique les affaiblit : chaque
       mesure ne garde que ce qui vient de changer. On le fait deux fois, pour que la perte soit nette. */
    function sansGraves(mesures) {
      const part = 1 / (1 + TOUR * GRAVES / RYTHME);
      let avant = 0, sortie = 0;
      return mesures.map(v => { sortie = part * (sortie + v - avant); avant = v; return sortie; });
    }
    /* Pour chaque étape : son nom, ses deux états, et l'explication de sa perte. */
    const ETAPES = [
      { nom: 'Micro', etats: ['fidèle', 'il souffle'], perte: 'Le micro souffle, et ce souffle est devenu des nombres comme le reste. Les étapes suivantes ne savent pas le distinguer du son.' },
      { nom: 'ADC', etats: ['44\u00a0100 × 16 bits', '5\u00a0513 × 8 bits'], perte: 'Avec si peu de mesures, les harmoniques aigus ne sont pas enregistrés. Le DAC ne peut donc pas les rejouer.' },
      { nom: 'DAC', etats: ['toutes les mesures', 'mode appel'], perte: 'Pendant un appel, un casque Bluetooth peut descendre à 8\u00a0000 mesures par seconde, et sa musique devient sourde. Tout revient en raccrochant.' },
      { nom: 'Casque', etats: ['fidèle', 'sans graves'], perte: 'Les graves sont toujours dans les nombres, mais ce casque ne sait pas les jouer. Avec un autre, ils reviendraient.' },
    ];
    const abimee = [false, true, false, false];
    let sorties; // le son à la sortie de chaque étape

    const vues = ETAPES.map((e, i) => {
      const etat = creer('span'), bouton = creer('button', { type: 'button', className: 'maillon' }, creer('b', { textContent: e.nom }), etat);
      const canevas = creer('canvas');
      canevas.setAttribute('aria-hidden', 'true'); // le texte de l'atelier dit la même chose
      bouton.addEventListener('click', () => { abimee[i] = !abimee[i]; afficher(); });
      $('d-trajet').append(bouton, canevas);
      return { bouton, etat, canevas };
    });
    function calculer() {
      const [micro, adc, dac, casque] = abimee, original = choisi.trajet.mesures;
      const capte = micro ? original.map((v, i) => v + souffle[i]) : original;
      const nombres = capte.map(v => arrondir(v, adc ? 8 : 16));
      const courant = rejouer(nombres, adc ? SAUT : 1);
      const sorti = dac ? limiter(courant, APPEL) : courant;
      sorties = [capte, nombres, sorti, casque ? sansGraves(sansGraves(sorti)) : sorti];
    }
    /* Sous les barres, les nombres eux-mêmes : c'est tout ce qui passe d'un convertisseur à l'autre. */
    function ecrireNombres(g, l, h, taille, depart, k, demi) {
      g.font = `600 condensed ${taille}px ${POLICE}`;
      g.textBaseline = 'alphabetic';
      g.fillStyle = BLANC;
      for (let x = 6, i = 0; x < l; i++) {
        const texte = nombre(Math.round(mesure(sorties[1], depart + i * k) * demi));
        g.fillText(texte, x, h - taille * 0.45);
        x += g.measureText(texte).width + taille * 0.8;
      }
    }
    function dessiner() {
      const n = Math.round(DUREE * RYTHME), k = abimee[1] ? SAUT : 1, depart = Math.floor(DEBUT / k) * k;
      vues.forEach(({ canevas }, i) => {
        const { g, l, h } = toile(canevas), taille = borne(h / 6, 11, 18), bas = i === 1 ? taille * 1.5 : 0;
        const place = { x: 0, y: (h - bas) / 2, l, demi: ((h - bas) / 2 - 3) * LOUPE };
        tracerAxe(g, 0, place.y, l);
        if (i === 1) {
          tracerMesures(g, { ...place, debut: 0, n: n / k, valeur: j => mesure(sorties[1], depart + j * k) });
          return ecrireNombres(g, l, h, taille, depart, k, abimee[1] ? 128 : 32768);
        }
        // En gris, le son d'origine : l'écart avec la courbe jaune est ce qui a été perdu ou ajouté.
        const courbe = mesures => p => mesure(mesures, Math.round(depart + p * n));
        tracerCourbe(g, place, courbe(choisi.trajet.mesures), '#ffffff8c', 2);
        tracerCourbe(g, place, courbe(sorties[i]), SAFRAN, 2.5);
      });
    }
    function decrire() {
      const pertes = ETAPES.filter((_, i) => abimee[i]);
      if (!pertes.length) return ['Rien ne s’est perdu', 'De l’air à l’air, la courbe est restée la même. Entre les deux, le son n’était pourtant qu’une liste de nombres\u00a0!'];
      if (pertes.length === 1) return [`La perte vient d${pertes[0].nom === 'ADC' ? 'e l’ADC' : `u ${pertes[0].nom === 'DAC' ? 'DAC' : pertes[0].nom.toLowerCase()}`}`, pertes[0].perte];
      const avant = abimee[0] || abimee[1], apres = abimee[2] || abimee[3];
      return [`${pertes.length} pertes s’ajoutent`, avant && apres ? 'Un meilleur casque ou un meilleur DAC ne corrigerait que la fin du trajet. Ce qui s’est perdu à l’enregistrement ne reviendra pas.'
        : avant ? 'Tout s’est joué à l’enregistrement. Même le meilleur casque du monde rejouera ces défauts.'
          : 'L’enregistrement est intact. Il suffirait de changer de matériel pour le retrouver en entier.'];
    }
    const ecoute = brancherEcoute($('d-ecouter'), () => sorties[3]);
    function afficher() {
      calculer();
      vues.forEach(({ bouton, etat }, i) => {
        etat.textContent = ETAPES[i].etats[+abimee[i]];
        bouton.classList.toggle('abime', abimee[i]);
      });
      [$('d-titre').textContent, $('d-texte').textContent] = decrire();
      dessiner();
      ecoute.rafraichir();
    }
    surSon.trajet.push(afficher);
    afficher();
    redessiner(vues[0].canevas, dessiner);
  }

  /* ============================================================ Retoucher */
  /* L'état est l'effet choisi et l'instant observé. Les calculs portent sur les nombres entiers du
     fichier, de −32 768 à 32 767 : ceux que l'on lit dans la scène sont donc exactement ceux que l'on
     entend. L'atelier rend de quoi écrire le son retouché dans le fichier WAV. */
  function atelierRetouche() {
    const MIN = -32768, MAX = 32767, ECHO = RYTHME / 4, COLONNES = 4, RIEN = '\u00a0';
    const sansSigne = n => n || 0; // en JavaScript, −0 existe, et s'écrirait « −0 »
    const entier = v => sansSigne(borne(Math.round(v * 32768), MIN, MAX));
    const ajout = n => n < 0 ? `−\u00a0${nombre(-n)}` : `+\u00a0${nombre(n)}`;
    /* L'écho repart du son déjà retouché : chaque répétition se répète donc à son tour, en plus faible. */
    const moitie = i => Math.round((apres[i - ECHO] ?? 0) / 2);
    /* Chaque effet donne : « calcul », la mesure « i » du nouveau son à partir de la liste « avant » ;
       « source », la première des quatre mesures à montrer ; « etape », ce qui arrive à chacune.
       « montrer » déplace le cadre, en millièmes de seconde, là où l'effet se voit : un écho n'a rien
       changé avant sa première répétition, et seuls les passages forts sont coupés. */
    const memePlace = i => i;
    const placeDe = instant => Math.min(RYTHME - COLONNES, Math.round(instant / 1000 * RYTHME));
    function passageLePlusFort() {
      const force = instant => Math.min(...Array.from({ length: COLONNES }, (_, c) => avant[placeDe(instant) + c]));
      let meilleur = 0;
      for (let t = 1; t <= 1000; t++) if (force(t) > force(meilleur)) meilleur = t;
      return meilleur;
    }
    const EFFETS = [
      { nom: 'Plus fort', fichier: 'plus-fort', suite: 'en plus fort', montrer: passageLePlusFort, source: memePlace, calcul: (avant, i) => borne(avant[i] * 2, MIN, MAX), etape: () => '× 2',
        texte: 'On double chaque mesure. Mais aucune ne peut dépasser 32\u00a0767\u00a0: c’est la saturation, et le son grésille.' },
      { nom: 'À l’envers', fichier: 'a-l-envers', suite: 'à l’envers', source: i => RYTHME - COLONNES - i, calcul: (avant, i) => avant[RYTHME - 1 - i], phrase: 'lus de droite à gauche',
        texte: 'Aucun nombre ne change. On les lit simplement du dernier au premier, et le son commence par sa fin.' },
      { nom: 'Accéléré', fichier: 'accelere', suite: 'en accéléré', source: i => i * 2, calcul: (avant, i) => avant[i * 2] ?? 0, saute: true, phrase: 'une mesure sur deux',
        texte: 'On ne garde qu’une mesure sur deux. Le son passe deux fois plus vite, ce qui le rend aussi plus aigu.' },
      { nom: 'Écho', fichier: 'echo', suite: 'avec écho', montrer: actuel => Math.max(actuel, 300), source: memePlace, calcul: (avant, i) => borne(avant[i] + moitie(i), MIN, MAX), etape: (avant, i) => ajout(moitie(i)),
        texte: 'On ajoute à chaque mesure la moitié de ce qu’on entendait un quart de seconde avant\u00a0: le son se répète.' },
      { nom: 'Silence', fichier: 'silence', suite: '+ son opposé', source: memePlace, calcul: () => 0, etape: (avant, i) => ajout(sansSigne(-avant[i])),
        texte: 'On ajoute à chaque mesure le nombre opposé. La somme vaut toujours zéro\u00a0: deux sons réunis donnent le silence\u00a0!' },
    ];
    let effet = EFFETS[1], avant, apres, mesures, surChange = () => {};
    const instant = () => placeDe($('e-instant').value);

    function montrerCalcul(i) {
      const source = effet.source(i), rangs = Array.from({ length: COLONNES }, (_, c) => c);
      const existe = place => place < RYTHME;
      const rangee = (titre, ...cases) => creer('tr', {}, creer('th', { scope: 'row', textContent: titre }), ...cases);
      const etapes = effet.phrase ? [creer('td', { colSpan: COLONNES, textContent: effet.phrase })]
        : rangs.map(c => creer('td', { textContent: effet.etape(avant, source + c) }));
      $('e-calcul').replaceChildren(
        rangee('Avant', ...rangs.map(c => creer('td', { className: effet.saute && c % 2 ? 'saute' : '', textContent: existe(source + c) ? nombre(avant[source + c]) : RIEN }))),
        rangee('Calcul', ...etapes),
        rangee('Après', ...rangs.map(c => creer('td', { textContent: effet.saute && c >= COLONNES / 2 ? RIEN : nombre(apres[i + c]) }))));
    }
    function dessiner() {
      const i = instant();
      tracerEnsemble($('e-avant'), choisi.suivi.mesures, Math.min(effet.source(i), RYTHME - COLONNES), COLONNES);
      tracerEnsemble($('e-apres'), mesures, i, COLONNES, null, SAFRAN);
    }
    function observer() {
      const i = instant();
      $('e-instant').setAttribute('aria-valuetext', `${$('e-instant').value} millièmes de seconde, mesure ${nombre(apres[i])}`);
      montrerCalcul(i);
      dessiner();
    }
    const ecoutes = [brancherEcoute($('e-ecouter-avant'), () => choisi.suivi.mesures), brancherEcoute($('e-ecouter-apres'), () => mesures)];
    function calculer() {
      avant = Array.from(choisi.suivi.mesures, entier);
      apres = [];
      for (let i = 0; i < RYTHME; i++) apres.push(effet.calcul(avant, i)); // dans l'ordre : l'écho relit ce qui précède
      mesures = Float32Array.from(apres, n => n / 32768);
      actif(EFFETS.indexOf(effet));
      $('e-texte').textContent = effet.texte;
      observer();
      ecoutes.forEach(e => e.rafraichir());
      surChange();
    }
    const actif = choix($('e-effets'), EFFETS.map(e => e.nom), i => {
      effet = EFFETS[i];
      if (effet.montrer) $('e-instant').value = effet.montrer(+$('e-instant').value);
      calculer();
    });
    $('e-instant').addEventListener('input', observer);
    surSon.suivi.push(calculer);
    calculer();
    redessiner($('e-avant'), dessiner);
    return { mesures: () => mesures, nom: () => `${choisi.suivi.nom} ${effet.suite}`, fichier: () => `${choisi.suivi.fichier}-${effet.fichier}`, surChange(f) { surChange = f; } };
  }

  /* ============================================================ Le fichier WAV */
  const ENTETE = 44;
  /* Un vrai fichier : le bouton « Télécharger » donne ces octets, et l'atelier lit les mêmes. */
  function ecrireWav(mesures, b) {
    const parMesure = b / 8, taille = mesures.length * parMesure;
    const octets = new Uint8Array(ENTETE + taille), v = new DataView(octets.buffer);
    const lettres = (place, texte) => octets.set([...texte].map(c => c.charCodeAt(0)), place);
    lettres(0, 'RIFF');
    v.setUint32(4, ENTETE - 8 + taille, true);        // « true » : le plus petit d'abord, comme dans un BMP
    lettres(8, 'WAVEfmt ');
    v.setUint32(16, 16, true);                        // taille de la description qui suit
    v.setUint16(20, 1, true);                         // mesures écrites telles quelles
    v.setUint16(22, 1, true);                         // un seul son : ni gauche, ni droite
    v.setUint32(24, RYTHME, true);
    v.setUint32(28, RYTHME * parMesure, true);        // octets par seconde
    v.setUint16(32, parMesure, true);
    v.setUint16(34, b, true);
    lettres(36, 'data');
    v.setUint32(40, taille, true);
    mesures.forEach((m, i) => {
      const n = arrondir(m, b) * 2 ** (b - 1);
      // Le format veut des nombres positifs en 8 bits (128 est le silence), et avec un signe en 16 bits.
      if (b === 8) octets[ENTETE + i] = n + 128; else v.setInt16(ENTETE + i * 2, n, true);
    });
    return octets;
  }
  function atelierFichier(retouche) {
    const FINESSES = [8, 16];
    let b = 16, octets, adresse = '';
    /* On retrouve le son de l'atelier précédent, avant ou après sa retouche. Chaque bouton porte le nom
       exact de son contenu, comme « Cloche à l'envers », qui change donc avec les choix du visiteur. */
    const ORIGINE = { mesures: () => choisi.suivi.mesures, nom: () => choisi.suivi.nom, fichier: () => choisi.suivi.fichier };
    const SOURCES = [ORIGINE, retouche];
    let source = ORIGINE;
    const position = () => +$('w-position').value; // le numéro de la mesure lue, ou −1 pour l'en-tête
    const placeDe = i => ENTETE + i * b / 8;
    const valeur = i => b === 8 ? octets[placeDe(i)] : new DataView(octets.buffer).getInt16(placeDe(i), true);

    /* Quatre octets se suivent toujours à l'écran : quatre mesures en 8 bits, deux en 16 bits. */
    function groupes(p) {
      if (p < 0) return [{ titre: '« RIFF »', octets: [...octets.subarray(0, 4)] }];
      const parMesure = b / 8, premiere = Math.min(p, RYTHME - 4 / parMesure);
      return Array.from({ length: 4 / parMesure }, (_, i) => {
        const debut = placeDe(premiere + i);
        return { titre: `Mesure ${nombre(premiere + i + 1)}`, octets: [...octets.subarray(debut, debut + parMesure)], lue: premiere + i === p };
      });
    }
    function montrerOctets(p) {
      $('w-octets').replaceChildren(...groupes(p).map(({ titre, octets: contenu, lue }) => {
        const cases = contenu.map(o => creer('div', {}, creer('b', { textContent: hexa(o) }), creer('span', { textContent: o }), creer('small', { textContent: bits(o) })));
        const groupe = creer('div', { className: lue === false ? 'groupe' : 'groupe lu' }, creer('p', { textContent: titre }), ...cases);
        groupe.style.setProperty('--octets', contenu.length);
        return groupe;
      }));
    }
    function dessiner() {
      const p = position(), { g, l, h } = toile($('w-detail'));
      const visibles = Math.floor(l / 14), debut = Math.max(p, 0) - Math.floor(visibles / 2);
      const silence = b === 8 ? 128 : 0, demi = 2 ** (b - 1);
      tracerMesures(g, { x: 0, y: h / 2, l, demi: h / 2 - 4, debut, n: visibles, couleur: i => i === p ? BLANC : SAFRAN,
        valeur: i => i < 0 || i >= RYTHME ? 0 : (valeur(i) - silence) / demi });
      tracerAxe(g, 0, h / 2, l);
      tracerEnsemble($('w-ensemble'), source.mesures(), debut, visibles);
    }
    function decrire(p) {
      if (p < 0) return ['L’en-tête, 44 octets', 'Il commence par quatre lettres de la table ASCII, et donne les deux réglages\u00a0: les mesures par seconde et les bits.'];
      const v = valeur(p), [o1, o2] = octets.subarray(placeDe(p), placeDe(p) + 2);
      const cote = n => n > 0 ? 'vers l’avant' : n < 0 ? 'vers l’arrière' : 'au milieu';
      const titre = `Mesure ${nombre(p + 1)}\u00a0: ${nombre(v)}`;
      if (b === 8) return [titre, `L’octet est la mesure elle-même. Le milieu est à 128\u00a0: la membrane est donc ${cote(v - 128)}.`];
      const somme = o1 + 256 * o2;
      return [titre, `${o1} + 256 × ${o2} = ${nombre(somme)}${v < 0 ? `. Au-delà de 32\u00a0767, on retire 65\u00a0536\u00a0: le nombre est négatif, et la membrane ${cote(v)}` : `, et la membrane est ${cote(v)}`}.`];
    }
    function afficher() {
      const p = position(), [titre, texte] = decrire(p);
      $('w-titre').textContent = titre;
      $('w-texte').textContent = texte;
      $('w-position').setAttribute('aria-valuetext', titre);
      montrerOctets(p);
      dessiner();
    }
    function changerFichier() {
      octets = ecrireWav(source.mesures(), b);
      actif(FINESSES.indexOf(b));
      [...$('w-sons').children].forEach((bouton, i) => { bouton.textContent = SOURCES[i].nom(); });
      actifSource(SOURCES.indexOf(source));
      URL.revokeObjectURL(adresse);
      adresse = URL.createObjectURL(new Blob([octets], { type: 'audio/wav' }));
      const lien = $('w-telecharger');
      lien.href = adresse;
      lien.download = `${source.fichier()}-${b}-bits.wav`;
      lien.setAttribute('aria-label', `Télécharger ${lien.download}, ${nombre(octets.length)} octets`);
      afficher();
    }
    const actif = choix($('w-bits'), FINESSES.map(n => `${n} bits`), i => { b = FINESSES[i]; changerFichier(); });
    $('w-position').max = RYTHME - 1;
    $('w-position').value = 1000; // le HTML ne pouvait pas dépasser le maximum par défaut, qui est 100
    $('w-position').addEventListener('input', afficher);
    const actifSource = choix($('w-sons'), SOURCES.map(s => s.nom()), i => { source = SOURCES[i]; changerFichier(); });
    for (const bouton of $('w-sons').children) bouton.className = 'btn';
    surSon.suivi.push(changerFichier);
    retouche.surChange(changerFichier);
    changerFichier();
    redessiner($('w-detail'), dessiner);
  }

  remplirChoix();
  atelierVibration();
  brancherMicro(atelierZoom());
  atelierRythme();
  atelierFinesse();
  atelierTrajet();
  atelierFichier(atelierRetouche());
})();
