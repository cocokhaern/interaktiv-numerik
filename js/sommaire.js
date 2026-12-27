/* Le sommaire général, le même sur toutes les pages. Il se construit à partir de la liste
   ci-dessous : pour ajouter un atelier ou un chapitre, on ne modifie qu'elle.

   Le panneau ouvert est un <dialog> affiché avec showModal(). Le navigateur fournit alors ce
   qu'il faudrait sinon écrire à la main : la touche Échap, le focus gardé dans le panneau puis
   rendu au bouton, et le reste de la page rendu inerte. */
(() => {
  const { creer } = Commun;

  /* Chaque chapitre : [ancre dans la page, titre court]. Tous les ateliers finissent de la même façon. */
  const FIN = [['logiciels', 'Dans vos logiciels'], ['a-retenir', 'À retenir'], ['plus-loin', 'Pour aller plus loin']];
  const ATELIERS = [
    { cle: 'accueil', nom: 'Accueil', page: 'index.html', chapitres: [
      ['accueil', 'Dans une image'], ['parcours', 'Les ateliers'], ['suite', 'Et tout le reste\u00a0?']] },
    { cle: 'nombres', nom: 'Nombres', page: 'nombres.html', chapitres: [
      ['phare', 'Le phare et le morse'], ['supports', 'Le même 0 et le même 1'], ['paquets', 'Des paquets de huit'],
      ['octet', 'Un nombre de 0 à 255'], ['operations', 'Additionner et soustraire'], ['seize', 'Compter par seize'],
      ['moities', 'Un octet, deux signes'], ...FIN] },
    { cle: 'lettres', nom: 'Lettres', page: 'lettres.html', chapitres: [
      ['ascii', 'La table ASCII'], ['accents', 'Les accents'], ['unicode', 'Unicode et UTF-8'],
      ['tables', 'Encoder, décoder'], ['relire', 'Relire ou convertir'], ...FIN] },
    { cle: 'couleur', nom: 'Couleur', page: 'couleur.html', chapitres: [
      ['loupe', 'Un écran à la loupe'], ['lumieres', 'Additionner des lumières'], ['doser', 'Doser chaque lumière'],
      ['profondeur', 'La profondeur de couleur'], ['hdr', 'Le HDR'], ['defi', 'Retrouvez cette couleur'], ...FIN] },
    { cle: 'image', nom: 'Image', page: 'image.html', chapitres: [
      ['largeur', 'Des pixels bout à bout'], ['creer', 'Créer une image'], ['retoucher', 'Retoucher, c’est calculer'], ...FIN] },
    { cle: 'fichier', nom: 'Fichier', page: 'fichier.html', chapitres: [
      ['lecture', 'Les octets défilent'], ['entete', 'Le mode d’emploi du fichier'], ...FIN] },
    { cle: 'glossaire', nom: 'Glossaire', page: 'glossaire.html', chapitres: [
      ['mots-nombres', 'Les nombres'], ['mots-lettres', 'Les lettres'], ['mots-couleur', 'La couleur'], ['mots-image', 'L’image'],
      ['mots-fichier', 'Le fichier']] },
  ];
  const courant = ATELIERS.find(a => a.cle === document.body.dataset.atelier);
  const numero = ATELIERS.indexOf(courant);

  const dessin = contenu => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${contenu}</svg>`;
  const PLAN = dessin('<path d="M3 5h4M3 12h4M3 19h4M10 5h11M10 12h11M10 19h11"/>');
  const CROIX = dessin('<path d="M4 4l16 16M20 4L4 20"/>');
  const PLUS = dessin('<path d="M2 12h20"/><path class="vertical" d="M12 2v20"/>');
  const DAMIER = dessin('<path fill="currentColor" stroke="none" d="M3 3h9v9H3zM12 12h9v9h-9z"/><path d="M3 3h18v18H3z"/>');
  const LIVRE = dessin('<path d="M12 6v14M12 6C9 4 6 4 3 4v14c3 0 6 0 9 2 3-2 6-2 9-2V4c-3 0-6 0-9 2z"/>');
  const SIGNES = { accueil: DAMIER, glossaire: LIVRE }; // ces deux pages ne sont pas des ateliers : un dessin remplace leur numéro

  /* La case colorée d'un atelier. data-atelier lui donne la couleur de son mur (voir commun.css). */
  function caseNumero(atelier) {
    const c = creer('span', { className: 'numero', innerHTML: SIGNES[atelier.cle] ?? ATELIERS.indexOf(atelier) });
    c.dataset.atelier = atelier.cle;
    c.setAttribute('aria-hidden', 'true');
    return c;
  }
  function creerReperes() {
    const r = creer('span', { className: 'reperes', innerHTML: '<i></i>'.repeat(courant.chapitres.length) });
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
      a.setAttribute('aria-label', SIGNES[atelier.cle] ? atelier.nom : `${ATELIERS.indexOf(atelier)} ${atelier.nom}`);
      colonne.append(a);
      if (atelier === courant) colonne.append(creerReperes());
    }
    return { colonne, bouton };
  }

  /* ---------- Ouvert ---------- */
  function creerEntree(atelier) {
    const ligne = creer('div', { className: 'ligne' }, lien(atelier, caseNumero(atelier), atelier.nom));
    const entree = creer('li', {}, ligne);

    const chapitres = creer('ul', { className: 'chapitres', id: `plan-${atelier.cle}`, hidden: atelier !== courant },
      ...atelier.chapitres.map(([ancre, titre]) =>
        creer('li', {}, creer('a', { href: `${atelier === courant ? '' : atelier.page}#${ancre}`, textContent: titre }))));
    const bouton = creer('button', { type: 'button', className: 'deplier', innerHTML: PLUS });
    bouton.setAttribute('aria-label', `Chapitres de l’atelier ${atelier.nom}`);
    bouton.setAttribute('aria-controls', chapitres.id);
    bouton.setAttribute('aria-expanded', String(!chapitres.hidden));
    bouton.addEventListener('click', () => {
      chapitres.hidden = !chapitres.hidden;
      bouton.setAttribute('aria-expanded', String(!chapitres.hidden));
    });
    ligne.append(bouton);
    entree.append(chapitres);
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

  /* ---------- Repérer le chapitre qu'on lit ---------- */
  function suivreLecture(surChapitre) {
    const sections = courant.chapitres.map(([ancre]) => document.getElementById(ancre));
    let derniere;
    function reperer() {
      const enBas = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      // Le chapitre lu est le dernier dont le haut a dépassé une ligne placée au quart de l'écran.
      // Les plus courts, en bas de page, ne peuvent pas monter jusque-là : on les compte à la fin.
      const k = enBas ? sections.length - 1
        : sections.findLastIndex(s => s.getBoundingClientRect().top <= innerHeight * 0.25);
      if (k !== derniere) surChapitre(derniere = k);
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

  const liensChapitres = [...panneau.querySelectorAll(`#plan-${courant.cle} a`)];
  function montrerChapitre(k) {
    titre.textContent = courant.chapitres[k]?.[1] ?? courant.nom;
    barre.setAttribute('aria-label', `${SIGNES[courant.cle] ? '' : `${numero} `}${titre.textContent}, ouvrir le sommaire`);
    document.querySelectorAll('.reperes').forEach(r => [...r.children].forEach((c, i) => c.classList.toggle('ici', i === k)));
    liensChapitres.forEach((a, i) => i === k ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
  }
  for (const b of [barre, bouton]) {
    b.setAttribute('aria-haspopup', 'dialog');
    b.addEventListener('click', () => panneau.showModal());
  }
  suivreLecture(montrerChapitre);
})();
