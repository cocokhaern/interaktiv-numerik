/* Le sommaire général, le même sur toutes les pages. Il se construit à partir de la liste
   ci-dessous : pour ajouter un atelier ou une partie, on ne modifie qu'elle.

   Le panneau ouvert est un <dialog> affiché avec showModal(). Le navigateur fournit alors ce
   qu'il faudrait sinon écrire à la main : la touche Échap, le focus gardé dans le panneau puis
   rendu au bouton, et le reste de la page rendu inerte. */
(() => {
  const { creer } = Commun;

  /* Chaque partie : [ancre dans la page, titre court]. */
  const ATELIERS = [
    { cle: 'accueil', nom: 'Accueil', page: 'index.html', parties: [] },
    // Ces quatre ateliers sont encore dans index.html. Ils auront leur page, comme l'image.
    { cle: 'nombres', nom: 'Nombres', page: 'index.html#nombres', parties: [
      ['nombres-1', 'Le phare et le morse'], ['nombres-2', 'Le même 0 et le même 1'], ['nombres-3', 'Des paquets de huit'],
      ['nombres-4', 'Un nombre de 0 à 255'], ['nombres-5', 'Additionner et soustraire'], ['nombres-6', 'Compter par seize'], ['a-nombres', 'Dans vos logiciels']] },
    { cle: 'lettres', nom: 'Lettres', page: 'index.html#lettres', parties: [
      ['lettres-1', 'La table ASCII'], ['lettres-2', 'Les accents'], ['lettres-3', 'Unicode et UTF-8'],
      ['lettres-4', 'Encoder, décoder'], ['lettres-5', 'Relire ou convertir'], ['a-lettres', 'Dans vos logiciels']] },
    { cle: 'couleur', nom: 'Couleur', page: 'index.html#couleur', parties: [
      ['couleur-1', 'Un écran à la loupe'], ['couleur-2', 'Additionner des lumières'], ['couleur-3', 'Doser chaque lumière'],
      ['couleur-4', 'La profondeur de couleur'], ['couleur-5', 'Le HDR'], ['couleur-6', 'Retrouvez cette couleur'], ['a-couleur', 'Dans vos logiciels']] },
    { cle: 'image', nom: 'Image', page: 'image.html', parties: [
      ['largeur', 'Des pixels bout à bout'], ['creer', 'Créer une image'], ['retoucher', 'Retoucher, c’est calculer'],
      ['logiciels', 'Dans vos logiciels'], ['a-retenir', 'À retenir'], ['plus-loin', 'Pour aller plus loin']] },
    { cle: 'fichier', nom: 'Fichier', page: 'index.html#fichier', parties: [
      ['fichier-1', 'Les octets défilent'], ['fichier-2', 'Le mode d’emploi du fichier'], ['a-fichier', 'Dans vos logiciels']] },
  ];
  const courant = ATELIERS.find(a => a.cle === document.body.dataset.atelier);
  const numero = ATELIERS.indexOf(courant);

  const dessin = contenu => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${contenu}</svg>`;
  const PLAN = dessin('<path d="M3 5h4M3 12h4M3 19h4M10 5h11M10 12h11M10 19h11"/>');
  const CROIX = dessin('<path d="M4 4l16 16M20 4L4 20"/>');
  const PLUS = dessin('<path d="M2 12h20"/><path class="vertical" d="M12 2v20"/>');
  const DAMIER = dessin('<path fill="currentColor" stroke="none" d="M3 3h9v9H3zM12 12h9v9h-9z"/><path d="M3 3h18v18H3z"/>');

  /* La case colorée d'un atelier. data-atelier lui donne la couleur de son mur (voir commun.css). */
  function caseNumero(atelier) {
    const c = creer('span', { className: 'numero', innerHTML: ATELIERS.indexOf(atelier) || DAMIER });
    c.dataset.atelier = atelier.cle;
    c.setAttribute('aria-hidden', 'true');
    return c;
  }
  function creerReperes() {
    const r = creer('span', { className: 'reperes', innerHTML: '<i></i>'.repeat(courant.parties.length) });
    r.setAttribute('aria-hidden', 'true');
    return r;
  }
  function lien(atelier, ...contenu) {
    const a = creer('a', { href: atelier.page }, ...contenu);
    if (atelier === courant) a.setAttribute('aria-current', 'page');
    return a;
  }

  /* ---------- Réduit ---------- */
  function creerBarre() {
    const titre = creer('b');
    const barre = creer('button', { type: 'button', className: 'barre' },
      caseNumero(courant), ' ', creer('span', { className: 'ou' }, titre, creerReperes()));
    barre.insertAdjacentHTML('beforeend', PLAN);
    return { barre, titre };
  }
  function creerColonne() {
    const bouton = creer('button', { type: 'button', innerHTML: PLAN, title: 'Sommaire' });
    bouton.setAttribute('aria-label', 'Sommaire');
    const colonne = creer('nav', { className: 'colonne' }, bouton);
    colonne.setAttribute('aria-label', 'Ateliers');
    for (const atelier of ATELIERS) {
      const a = lien(atelier, caseNumero(atelier));
      a.title = atelier.nom;
      a.setAttribute('aria-label', [ATELIERS.indexOf(atelier) || '', atelier.nom].join(' ').trim());
      colonne.append(a);
      if (atelier === courant) colonne.append(creerReperes());
    }
    return { colonne, bouton };
  }

  /* ---------- Ouvert ---------- */
  function creerEntree(atelier) {
    const ligne = creer('div', { className: 'ligne' }, lien(atelier, caseNumero(atelier), atelier.nom));
    const entree = creer('li', {}, ligne);
    if (!atelier.parties.length) return entree;

    const page = atelier.page.split('#')[0];
    const parties = creer('ul', { className: 'parties', id: `plan-${atelier.cle}`, hidden: atelier !== courant },
      ...atelier.parties.map(([ancre, titre]) =>
        creer('li', {}, creer('a', { href: `${atelier === courant ? '' : page}#${ancre}`, textContent: titre }))));
    const bouton = creer('button', { type: 'button', className: 'deplier', innerHTML: PLUS });
    bouton.setAttribute('aria-label', `Parties de l’atelier ${atelier.nom}`);
    bouton.setAttribute('aria-controls', parties.id);
    bouton.setAttribute('aria-expanded', String(!parties.hidden));
    bouton.addEventListener('click', () => {
      parties.hidden = !parties.hidden;
      bouton.setAttribute('aria-expanded', String(!parties.hidden));
    });
    ligne.append(bouton);
    entree.append(parties);
    return entree;
  }
  function creerPanneau() {
    const fermer = creer('button', { type: 'button', innerHTML: CROIX });
    fermer.setAttribute('aria-label', 'Fermer le sommaire');
    const panneau = creer('dialog', { className: 'sommaire' },
      creer('header', {}, creer('h2', { id: 'titre-sommaire', textContent: 'Sommaire' }), fermer),
      creer('nav', {}, creer('ul', {}, ...ATELIERS.map(creerEntree))));
    panneau.setAttribute('aria-labelledby', 'titre-sommaire');
    panneau.querySelector('nav').setAttribute('aria-labelledby', 'titre-sommaire');
    fermer.addEventListener('click', () => panneau.close());
    // Un clic hors du panneau tombe sur son voile, qui appartient au <dialog> lui-même.
    panneau.addEventListener('click', e => { if (e.target === panneau || e.target.closest('a')) panneau.close(); });
    return panneau;
  }

  /* ---------- Repérer la partie qu'on lit ---------- */
  function suivreLecture(surPartie) {
    const sections = courant.parties.map(([ancre]) => document.getElementById(ancre));
    let derniere;
    function reperer() {
      const enBas = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      // La partie lue est la dernière dont le haut a dépassé une ligne placée au quart de l'écran.
      // Les plus courtes, en bas de page, ne peuvent pas monter jusque-là : on les compte à la fin.
      const k = enBas ? sections.length - 1
        : sections.findLastIndex(s => s.getBoundingClientRect().top <= innerHeight * 0.25);
      if (k !== derniere) surPartie(derniere = k);
    }
    addEventListener('scroll', reperer, { passive: true });
    addEventListener('resize', reperer);
    reperer();
  }

  const { barre, titre } = creerBarre();
  const { colonne, bouton } = creerColonne();
  const panneau = creerPanneau();
  document.body.prepend(barre, colonne, panneau);
  document.body.prepend(document.querySelector('.evitement')); // reste le premier élément atteint au clavier

  const liensParties = [...panneau.querySelectorAll(`#plan-${courant.cle} a`)];
  function montrerPartie(k) {
    titre.textContent = courant.parties[k]?.[1] ?? courant.nom;
    barre.setAttribute('aria-label', `${numero} ${titre.textContent}, ouvrir le sommaire`);
    document.querySelectorAll('.reperes').forEach(r => [...r.children].forEach((c, i) => c.classList.toggle('ici', i === k)));
    liensParties.forEach((a, i) => i === k ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
  }
  for (const b of [barre, bouton]) {
    b.setAttribute('aria-haspopup', 'dialog');
    b.addEventListener('click', () => panneau.showModal());
  }
  suivreLecture(montrerPartie);
})();
