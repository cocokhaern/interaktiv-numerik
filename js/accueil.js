/* Accueil : une image dans laquelle on zoome, du dessin entier jusqu'aux bits. */
(() => {
  const { $, bits, rgb, transition } = Commun;

  /* Le site tenait autrefois dans cette seule page. Les adresses partagées à l'époque, comme
     index.html#couleur ou index.html#couleur-3, mènent maintenant à la page du chapitre. */
  const ancienne = location.hash.match(/^#(?:a-)?(nombres|lettres|couleur|image|fichier)(?:-\d+)?$/);
  if (ancienne) location.replace(`${ancienne[1]}.html`); // « replace » : le bouton Retour ne ramène pas ici

  const N = 48;        // l'image fait 48 × 48 pixels
  const VISIBLES = 3;  // au zoom maximal, on voit 3 × 3 pixels

  const octets = Images.peindreToucan(N);
  const canevas = $('vue');
  const ctx = canevas.getContext('2d');
  const curseur = $('zoom');
  const etapes = [...$('etapes').children];
  const cible = { x: 21, y: 13 }; // le pixel vers lequel on zoome : l'œil
  const LEGENDES = [
    'De loin, c’est un toucan. Et si l’on s’en approchait\u00a0?',
    'De près, on ne voit plus que des carrés d’une seule couleur, que l’on appelle des pixels.',
    'Chaque pixel est noté par trois nombres\u00a0: sa dose de rouge, de vert et de bleu.',
    'Et chaque nombre est une rangée de huit interrupteurs, allumés (1) ou éteints (0). La couleur a disparu, car pour l’ordinateur, il n’y a rien d’autre.',
  ];
  let etapeCourante = -1;
  let cadre = { gauche: 0, haut: 0, vus: N }; // la partie de l'image visible

  function dessiner() {
    const z = curseur.value / 100;
    // Taille réelle à l'écran, pour rester net sur les écrans haute densité.
    const cote = Math.round(canevas.clientWidth * devicePixelRatio);
    if (canevas.width !== cote) canevas.width = canevas.height = cote;

    // Zoom exponentiel : l'impression de vitesse reste constante.
    const vus = N * (VISIBLES / N) ** z;
    const avance = (N - vus) / (N - VISIBLES);
    const coin = c => Math.min(N - vus, Math.max(0, avance * (c - (VISIBLES - 1) / 2)));
    const gauche = coin(cible.x), haut = coin(cible.y);
    cadre = { gauche, haut, vus };
    const t = cote / vus; // taille d'un pixel de l'image

    /* Quatre transitions se suivent : les nombres apparaissent en noir sur un fond
       clair, prennent la couleur de leur lumière, deviennent des bits, puis toute
       couleur s'efface. « part » dit où en est chacune, de 0 à 1. */
    const part = (de, a) => Math.min(1, Math.max(0, (z - de) / (a - de)));
    const nombres = part(0.5, 0.58), teinte = part(0.64, 0.73) * (1 - part(0.91, 0.98)), abstrait = part(0.91, 0.98);
    // Les nombres s'effacent, puis les bits apparaissent : jamais les deux à la fois,
    // et chacun garde sa taille, donc rien ne saute au moment de l'échange.
    const decimaux = 1 - part(0.81, 0.855), binaires = part(0.855, 0.9);
    const joint = t * 0.03 * part(0.25, 0.32); // un joint sépare les pixels vus de près
    const vers = (a, b, p) => a.map((v, k) => Math.round(v + (b[k] - v) * p));
    const encres = [[200, 20, 40], [0, 118, 50], [25, 75, 215]].map(c => vers([0, 0, 0], c, teinte));
    ctx.fillStyle = '#1a1420';
    ctx.fillRect(0, 0, cote, cote);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const [taille, force, ecrire] = decimaux ? [0.27, decimaux, String] : [0.145, binaires, bits];
    ctx.font = `600 ${t * taille}px "Instrument Sans", sans-serif`;
    /* Sans joint, on arrondit au point d'écran : les cases se touchent sans ligne parasite.
       Avec un joint, on n'arrondit plus : à chaque image du zoom, l'arrondi ferait
       trembler les cases d'un point, chacune à son tour. */
    ctx.textRendering = 'geometricPrecision'; // des lettres à leur taille exacte, sans ajustement à chaque image
    /* La police du site a des chiffres de largeurs différentes, et un canevas ne sait pas
       demander les autres. On pose donc chaque chiffre dans une case fixe, large comme un 0 :
       tous s'alignent, unités sous unités, comme dans une police à chasse fixe. */
    const chasse = ctx.measureText('0').width, places = decimaux ? 3 : 8;
    const poser = (texte, cx, y) => [...texte].forEach((c, i) =>
      ctx.fillText(c, cx + (places / 2 - texte.length + i + 0.5) * chasse, y));
    const caler = joint ? v => v : Math.round;

    for (let y = Math.floor(haut); y < Math.min(N, haut + vus); y++) {
      for (let x = Math.floor(gauche); x < Math.min(N, gauche + vus); x++) {
        const i = (y * N + x) * 4;
        const [r, v, b] = octets.subarray(i, i + 3);
        const px = caler((x - gauche) * t), py = caler((y - haut) * t);
        const l = caler((x + 1 - gauche) * t) - px, h = caler((y + 1 - haut) * t) - py;
        ctx.fillStyle = rgb(vers([r, v, b], [255, 255, 255], abstrait));
        ctx.fillRect(px, py, l - joint, h - joint);
        if (nombres) {
          // La plaque claire laisse un cadre de la couleur du pixel.
          const m = t * 0.07;
          ctx.globalAlpha = nombres;
          ctx.fillStyle = '#fff';
          ctx.fillRect(px + m, py + m, l - joint - 2 * m, h - joint - 2 * m);
          ctx.globalAlpha = nombres * force;
          [r, v, b].forEach((n, k) => {
            ctx.fillStyle = rgb(encres[k]);
            poser(ecrire(n), px + (l - joint) / 2, py + h * (0.24 + k * 0.26));
          });
          ctx.globalAlpha = 1;
        }
      }
    }

    const etape = z < 0.25 ? 0 : z < 0.6 ? 1 : z <= 0.86 ? 2 : 3;
    if (etape !== etapeCourante) {
      etapeCourante = etape;
      $('legende').textContent = LEGENDES[etape];
      curseur.setAttribute('aria-valuetext', etapes[etape].textContent);
      etapes.forEach((b, k) => b.setAttribute('aria-pressed', String(k === etape)));
    }
  }

  let arreter = () => {};
  function allerA(z) {
    arreter();
    const depart = +curseur.value;
    arreter = transition(900, p => {
      curseur.value = depart + (z - depart) * (p * p * (3 - 2 * p)); // départ et arrivée en douceur
      dessiner();
    });
  }

  curseur.addEventListener('input', () => { arreter(); dessiner(); });
  etapes.forEach(b => b.addEventListener('click', () => allerA(+b.dataset.z)));
  // Toucher l'image de loin choisit l'endroit où l'on zoome.
  canevas.addEventListener('click', e => {
    if (+curseur.value >= 25) return;
    const boite = canevas.getBoundingClientRect();
    const vers = (coin, part) => Math.min(N - 2, Math.max(1, Math.floor(coin + part * cadre.vus)));
    cible.x = vers(cadre.gauche, (e.clientX - boite.left) / boite.width);
    cible.y = vers(cadre.haut, (e.clientY - boite.top) / boite.height);
    allerA(76);
  });
  new ResizeObserver(dessiner).observe(canevas);
  document.fonts.load('600 20px "Instrument Sans"').then(dessiner);
})();
