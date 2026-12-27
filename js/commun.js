/* Fonctions partagées par les ateliers.

   Les pages s'ouvrent aussi d'un double-clic (file://), où les navigateurs refusent les modules
   JavaScript externes. On charge donc des scripts classiques, dans l'ordre, avec « defer ». Leurs
   variables seraient communes à toute la page : chaque fichier est enfermé dans une fonction
   appelée aussitôt, et n'expose qu'un seul nom. Un atelier y prend ce qu'il lui faut :
     const { $, toile } = Commun;                                                              */
const Commun = (() => {
  const $ = id => document.getElementById(id);
  const REDUIT = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Nombres et couleurs ---------- */
  const borner = v => Math.min(255, Math.max(0, v));
  const bits = (n, taille = 8) => n.toString(2).padStart(taille, '0');
  const hexa = n => n.toString(16).toUpperCase().padStart(2, '0');
  const rgb = c => `rgb(${c.join(' ')})`;
  const codeHexa = c => '#' + c.map(hexa).join('');
  const couleurEnLettres = c => [['Décimal', c.join(', ')], ['Hexadécimal', codeHexa(c)], ['Binaire', c.map(n => bits(n)).join(' ')]];

  /* Noir ou blanc : la couleur de texte la plus lisible sur un fond donné,
     selon la luminance relative définie par les règles d'accessibilité WCAG. */
  function encreSur([r, v, b]) {
    const lin = c => (c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    return 0.2126 * lin(r) + 0.7152 * lin(v) + 0.0722 * lin(b) > 0.179 ? '#000' : '#fff';
  }
  /* Peint une case et y écrit les trois nombres de sa couleur, l'un sous l'autre. */
  function chiffrer(element, c) {
    element.style.background = rgb(c);
    element.style.color = encreSur(c);
    element.innerHTML = c.map(v => `<span>${v}</span>`).join(' ');
  }

  /* ---------- Éléments de page ---------- */
  function creer(balise, proprietes = {}, ...enfants) {
    const e = Object.assign(document.createElement(balise), proprietes);
    e.append(...enfants);
    return e;
  }
  /* Remplit une liste <dl class="codes"> : [[titre, valeur], ...]. */
  function remplirCodes(dl, lignes) {
    dl.replaceChildren(...lignes.flatMap(([titre, valeur]) =>
      [creer('dt', { textContent: titre }), creer('dd', { textContent: valeur })]));
  }

  /* Un bouton inactif reste atteignable au clavier : avec « disabled », le focus
     serait perdu au moment où le bouton qu'on vient d'actionner se désactive. */
  const inactif = (bouton, oui) => bouton.setAttribute('aria-disabled', String(oui));
  document.addEventListener('click', e => {
    if (e.target.closest('[aria-disabled=true]')) e.stopImmediatePropagation();
  }, true); // phase de capture : passe avant les écouteurs des boutons

  /* Un curseur prend la valeur touchée dès que le doigt se pose, même quand le geste devient un
     défilement. Le navigateur signale ce cas par « pointercancel » : on remet alors la valeur de
     départ, pour qu'on puisse traverser un curseur au pouce sans le dérégler. */
  let avantAppui = null;
  document.addEventListener('pointerdown', e => {
    avantAppui = e.target.matches('input[type=range]') ? e.target.value : null;
  }, true);
  document.addEventListener('pointercancel', e => {
    if (avantAppui === null || e.target.value === avantAppui) return;
    e.target.value = avantAppui;
    e.target.dispatchEvent(new Event('input', { bubbles: true }));
  });

  /* ---------- Taille du texte ----------
     Certains téléphones agrandissent tout le texte d'une page, sans changer les autres mesures ni
     prévenir le CSS. On le découvre en mesurant une ligne qui devrait faire 100 pixels de haut.
     Le CSS s'en sert pour réserver la bonne place aux textes (voir --echelle dans commun.css). */
  function mesurerTexte() {
    const temoin = creer('div', { textContent: '0' });
    temoin.style.cssText = 'position:absolute;visibility:hidden;font-size:100px;line-height:1';
    document.body.append(temoin);
    document.documentElement.style.setProperty('--echelle', temoin.offsetHeight / 100);
    temoin.remove();
  }
  mesurerTexte();

  /* ---------- Cadrer le noyau ----------
     Le noyau d'une partie tient à l'écran (voir commun.css), mais le lecteur a pu s'arrêter alors
     qu'il dépasse en haut ou en bas. Dès qu'il agit, on fait glisser la page juste assez pour que
     l'effet et son explication soient visibles. Si tout l'est déjà, rien ne bouge. */
  function cadrer(partie) {
    const noyau = partie.querySelector('.noyau');
    // Sur grand écran le noyau n'a plus de boîte : la scène est fixe, seules les commandes défilent.
    const cible = noyau.getClientRects().length ? noyau : noyau.querySelector('.commandes');
    if (cible.offsetHeight <= innerHeight) cible.scrollIntoView({ block: 'nearest', behavior: REDUIT.matches ? 'auto' : 'smooth' });
  }
  // « change » : un curseur n'est cadré qu'une fois relâché, pour ne pas bouger sous le doigt.
  // On cherche dans le trajet de l'événement et non à partir de sa cible : la case touchée a déjà
  // été redessinée, et le nombre sur lequel le doigt s'est posé n'est plus dans la page.
  for (const [type, declencheur] of [['click', '.noyau, button'], ['change', 'input']]) {
    document.addEventListener(type, e => {
      const trajet = e.composedPath().filter(n => n instanceof Element);
      const partie = trajet.find(n => n.matches('.partie'));
      if (partie && trajet.some(n => n.matches(declencheur))) cadrer(partie);
    });
  }

  /* ---------- Grille de pixels ----------
     Un bouton par pixel. Une seule case est atteignable avec Tab, et les flèches font le reste :
     sans cela, il faudrait des centaines de pressions pour traverser une image.
     « choisir » reçoit le numéro de la case touchée ou atteinte. */
  const lieu = (i, largeur) => `ligne ${Math.floor(i / largeur) + 1}, colonne ${i % largeur + 1}`;
  function creerGrille(hote, largeur, hauteur, { surClic, surFleche }) {
    const cases = [];
    let choisie = 0;
    for (let y = 0; y < hauteur; y++) {
      const ligne = creer('div');
      ligne.setAttribute('role', 'row');
      for (let x = 0; x < largeur; x++) {
        const i = y * largeur + x, b = creer('button', { type: 'button', tabIndex: -1 });
        b.setAttribute('role', 'gridcell');
        b.addEventListener('click', () => surClic(i));
        ligne.append(b);
        cases.push(b);
      }
      hote.append(ligne);
    }
    hote.addEventListener('keydown', e => {
      const x = choisie % largeur, y = Math.floor(choisie / largeur);
      const [possible, pas] = {
        ArrowLeft: [x > 0, -1], ArrowRight: [x < largeur - 1, 1],
        ArrowUp: [y > 0, -largeur], ArrowDown: [y < hauteur - 1, largeur],
      }[e.key] ?? [];
      if (!pas) return;
      e.preventDefault(); // sinon la flèche ferait aussi défiler la page
      if (!possible) return;
      surFleche(choisie + pas);
      cases[choisie].focus();
    });
    function marquer(i) {
      cases[choisie].tabIndex = -1;
      cases[choisie].setAttribute('aria-selected', 'false');
      choisie = i;
      cases[i].tabIndex = 0;
      cases[i].setAttribute('aria-selected', 'true');
    }
    return { cases, marquer };
  }

  /* ---------- Canevas ----------
     Un <canvas> est une simple surface de pixels : on la redessine entièrement à
     chaque image. « toile » règle sa taille réelle, pour rester nette sur les
     écrans haute densité, et renvoie des dimensions en pixels CSS. */
  function toile(canevas) {
    const l = canevas.clientWidth, h = canevas.clientHeight, d = devicePixelRatio;
    if (canevas.width !== Math.round(l * d) || canevas.height !== Math.round(h * d)) {
      canevas.width = Math.round(l * d);
      canevas.height = Math.round(h * d);
    }
    const g = canevas.getContext('2d');
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, l, h);
    return { g, l, h };
  }
  /* Dessine le pixel de colonne x et de ligne y, chaque côté mesurant « c ». Les bords
     sont arrondis au point d'écran, qui n'est pas l'unité du dessin quand l'affichage est
     agrandi (à 125 %, par exemple) : sinon, de fines fentes claires apparaissent. */
  function carre(g, x, y, c) {
    const d = g.getTransform().a, caler = v => Math.round(v * d) / d;
    const gauche = caler(x * c), haut = caler(y * c);
    g.fillRect(gauche, haut, caler((x + 1) * c) - gauche, caler((y + 1) * c) - haut);
  }

  /* Fait passer une valeur de 0 à 1 en « duree » millisecondes. Renvoie une
     fonction qui interrompt le mouvement. Sans animation souhaitée, on saute à la fin. */
  function transition(duree, etape) {
    let id = 0;
    const debut = performance.now();
    const pas = maintenant => {
      // Sans durée, on va droit au but : diviser par zéro donnerait NaN.
      const p = REDUIT.matches || !duree ? 1 : Math.min(1, Math.max(0, (maintenant - debut) / duree));
      etape(p);
      if (p < 1) id = requestAnimationFrame(pas);
    };
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id);
  }

  /* Enchaîne des gestes, comme le ferait une personne : [{ duree, faire }, ...]. Un même bouton
     lance la démonstration et l'arrête. Renvoie la fonction d'arrêt, à appeler dès que le
     visiteur reprend la main. */
  function demonstration(bouton, preparer, surArret = () => {}) {
    const libelle = bouton.textContent;
    let minuterie = 0;
    function arreter() {
      if (!minuterie) return;
      clearTimeout(minuterie);
      minuterie = 0;
      bouton.textContent = libelle;
      surArret();
    }
    bouton.addEventListener('click', () => {
      if (minuterie) return arreter();
      const gestes = preparer();
      bouton.textContent = 'Arrêter';
      const suivant = () => {
        const geste = gestes.shift();
        if (!geste) return arreter();
        minuterie = setTimeout(suivant, geste.duree);
        geste.faire();
      };
      suivant();
    });
    return arreter;
  }

  return { $, borner, rgb, codeHexa, couleurEnLettres, chiffrer, creer, remplirCodes, inactif, lieu, creerGrille, toile, carre, transition, demonstration };
})();
