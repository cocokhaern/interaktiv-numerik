/* Le sommaire général, le même sur toutes les pages. Il se construit à partir de la liste
   ci-dessous : pour ajouter un chapitre ou un sous-chapitre, on ne modifie qu'elle.

   Le panneau ouvert est un <dialog> affiché avec showModal(). Le navigateur fournit alors ce
   qu'il faudrait sinon écrire à la main : la touche Échap, le focus gardé dans le panneau puis
   rendu au bouton, et le reste de la page rendu inerte. */
(() => {
  const { creer, inactif, REDUIT } = Commun;

  /* Chaque sous-chapitre : [ancre dans la page, titre court]. Tous les chapitres finissent de la même façon. */
  const FIN = [['logiciels', 'Dans vos logiciels'], ['a-retenir', 'À retenir'], ['plus-loin', 'Pour aller plus loin']];
  const CHAPITRES = [
    { cle: 'accueil', nom: 'Accueil', page: 'index.html', sousChapitres: [
      ['accueil', 'Dans une image'], ['parcours', 'Les chapitres'], ['suite', 'Et tout le reste\u00a0?']] },
    { cle: 'nombres', nom: 'Nombres', page: 'nombres.html', sousChapitres: [
      ['phare', 'Le phare et le morse'], ['supports', 'Le même 0 et le même 1'], ['paquets', 'Des paquets de huit'],
      ['octet', 'Un nombre de 0 à 255'], ['operations', 'Additionner et soustraire'], ['seize', 'Compter par seize'],
      ['moities', 'Un octet, deux signes'], ...FIN] },
    { cle: 'lettres', nom: 'Lettres', page: 'lettres.html', sousChapitres: [
      ['ascii', 'La table ASCII'], ['accents', 'Les accents'], ['unicode', 'Unicode et UTF-8'],
      ['tables', 'Encoder, décoder'], ['relire', 'Relire ou convertir'], ...FIN] },
    { cle: 'couleur', nom: 'Couleur', page: 'couleur.html', sousChapitres: [
      ['loupe', 'Un écran à la loupe'], ['lumieres', 'Additionner des lumières'], ['doser', 'Doser chaque lumière'],
      ['profondeur', 'La profondeur de couleur'], ['hdr', 'Le HDR'], ['defi', 'Retrouvez cette couleur'], ...FIN] },
    { cle: 'image', nom: 'Image', page: 'image.html', sousChapitres: [
      ['largeur', 'Des pixels bout à bout'], ['creer', 'Créer une image'], ['retoucher', 'Retoucher, c’est calculer'], ...FIN] },
    { cle: 'fichier', nom: 'Fichier', page: 'fichier.html', sousChapitres: [
      ['lecture', 'Les octets défilent'], ['entete', 'Le mode d’emploi du fichier'], ...FIN] },
    { cle: 'glossaire', nom: 'Glossaire', page: 'glossaire.html', sousChapitres: [
      ['mots-nombres', 'Les nombres'], ['mots-lettres', 'Les lettres'], ['mots-couleur', 'La couleur'], ['mots-image', 'L’image'],
      ['mots-fichier', 'Le fichier']] },
  ];
  const courant = CHAPITRES.find(a => a.cle === document.body.dataset.chapitre);
  const numero = CHAPITRES.indexOf(courant);

  const dessin = contenu => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${contenu}</svg>`;
  const PLAN = dessin('<path d="M3 5h4M3 12h4M3 19h4M10 5h11M10 12h11M10 19h11"/>');
  const CROIX = dessin('<path d="M4 4l16 16M20 4L4 20"/>');
  const HAUT = dessin('<path d="M4 16l8-8 8 8"/>');
  const BAS = dessin('<path d="M4 8l8 8 8-8"/>');
  const PLUS = dessin('<path d="M2 12h20"/><path class="vertical" d="M12 2v20"/>');
  const DAMIER = dessin('<path fill="currentColor" stroke="none" d="M3 3h9v9H3zM12 12h9v9h-9z"/><path d="M3 3h18v18H3z"/>');
  const LIVRE = dessin('<path d="M12 6v14M12 6C9 4 6 4 3 4v14c3 0 6 0 9 2 3-2 6-2 9-2V4c-3 0-6 0-9 2z"/>');
  const SIGNES = { accueil: DAMIER, glossaire: LIVRE }; // ces deux pages ne sont pas des chapitres : un dessin remplace leur numéro

  /* La case colorée d'un chapitre. data-chapitre lui donne la couleur de son mur (voir commun.css). */
  function caseNumero(chapitre) {
    const c = creer('span', { className: 'numero', innerHTML: SIGNES[chapitre.cle] ?? CHAPITRES.indexOf(chapitre) });
    c.dataset.chapitre = chapitre.cle;
    c.setAttribute('aria-hidden', 'true');
    return c;
  }
  function creerReperes() {
    const r = creer('span', { className: 'reperes', innerHTML: '<i></i>'.repeat(courant.sousChapitres.length) });
    r.setAttribute('aria-hidden', 'true');
    return r;
  }
  function lien(chapitre, ...contenu) {
    const a = creer('a', { href: chapitre.page }, ...contenu);
    if (chapitre === courant) a.setAttribute('aria-current', 'page');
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
    colonne.setAttribute('aria-label', 'Chapitres');
    for (const chapitre of CHAPITRES) {
      const a = lien(chapitre, caseNumero(chapitre));
      a.title = chapitre.nom;
      a.setAttribute('aria-label', SIGNES[chapitre.cle] ? chapitre.nom : `${CHAPITRES.indexOf(chapitre)} ${chapitre.nom}`);
      colonne.append(a);
      if (chapitre === courant) colonne.append(creerReperes());
    }
    return { colonne, bouton };
  }

  /* ---------- Ouvert ---------- */
  function creerEntree(chapitre) {
    const ligne = creer('div', { className: 'ligne' }, lien(chapitre, caseNumero(chapitre), chapitre.nom));
    const entree = creer('li', {}, ligne);

    const sousChapitres = creer('ul', { className: 'sous-chapitres', id: `plan-${chapitre.cle}`, hidden: chapitre !== courant },
      ...chapitre.sousChapitres.map(([ancre, titre]) =>
        creer('li', {}, creer('a', { href: `${chapitre === courant ? '' : chapitre.page}#${ancre}`, textContent: titre }))));
    const bouton = creer('button', { type: 'button', className: 'deplier', innerHTML: PLUS });
    bouton.setAttribute('aria-label', `Sous-chapitres du chapitre ${chapitre.nom}`);
    bouton.setAttribute('aria-controls', sousChapitres.id);
    bouton.setAttribute('aria-expanded', String(!sousChapitres.hidden));
    bouton.addEventListener('click', () => {
      sousChapitres.hidden = !sousChapitres.hidden;
      bouton.setAttribute('aria-expanded', String(!sousChapitres.hidden));
    });
    ligne.append(bouton);
    entree.append(sousChapitres);
    return entree;
  }
  function creerPanneau() {
    const fermer = creer('button', { type: 'button', innerHTML: CROIX });
    fermer.setAttribute('aria-label', 'Fermer le sommaire');
    const panneau = creer('dialog', { className: 'sommaire' },
      creer('header', {}, creer('h2', { id: 'titre-sommaire', textContent: 'Sommaire' }), fermer),
      creer('nav', {}, creer('ul', {}, ...CHAPITRES.map(creerEntree))));
    panneau.setAttribute('aria-labelledby', 'titre-sommaire');
    panneau.querySelector('nav').setAttribute('aria-labelledby', 'titre-sommaire');
    fermer.addEventListener('click', () => panneau.close());
    // Un clic hors du panneau tombe sur son voile, qui appartient au <dialog> lui-même.
    panneau.addEventListener('click', e => { if (e.target === panneau || e.target.closest('a')) panneau.close(); });
    return panneau;
  }

  /* ---------- Repérer le sous-chapitre qu'on lit ---------- */
  function suivreLecture(surSousChapitre) {
    const sections = courant.sousChapitres.map(([ancre]) => document.getElementById(ancre));
    let derniere;
    function reperer() {
      const enBas = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      // Le sous-chapitre lu est le dernier dont le haut a dépassé une ligne placée au quart de l'écran.
      // Les plus courts, en bas de page, ne peuvent pas monter jusque-là : on les compte à la fin.
      const k = enBas ? sections.length - 1
        : sections.findLastIndex(s => s.getBoundingClientRect().top <= innerHeight * 0.25);
      if (k !== derniere) surSousChapitre(derniere = k);
    }
    addEventListener('scroll', reperer, { passive: true });
    addEventListener('resize', reperer);
    reperer();
  }

  /* ---------- Avancer d'une étape à l'autre ----------
     Une étape est l'en-tête ou un sous-chapitre, calé en haut de l'écran. Si l'un d'eux est plus haut que
     l'écran, on le parcourt d'abord jusqu'au bout : avancer ne fait jamais sauter un texte. */
  function creerPas() {
    const avant = creer('button', { type: 'button', innerHTML: HAUT });
    const apres = creer('button', { type: 'button', innerHTML: BAS });
    const MARGE = 40; // un reste plus petit n'est que du blanc
    let arrivee = null; // pendant le défilement animé, l'endroit où il s'arrêtera

    function etapes() {
      const hautDe = e => e.getBoundingClientRect().top + scrollY;
      const suites = courant.sousChapitres.map(([ancre, nom]) => ({ nom, haut: hautDe(document.getElementById(ancre)) }));
      return suites[0].haut > 1 ? [{ nom: courant.nom, haut: 0 }, ...suites] : suites;
    }
    /* Un long glissement peut donner la nausée. À qui a demandé moins d'animations à son système, on montre
       l'étape suivante par un fondu, sans mouvement. */
    function defiler(top) {
      scrollTo({ top, behavior: REDUIT.matches ? 'auto' : 'smooth' });
      if (REDUIT.matches) document.querySelector('main').animate({ opacity: [0, 1] }, { duration: 350, easing: 'ease-out' });
    }
    /* Les deux destinations possibles depuis la position y, ou null au bout de la page. */
    function destinations(y) {
      const liste = etapes(), fin = document.documentElement.scrollHeight, max = fin - innerHeight;
      const k = Math.max(0, liste.findLastIndex(e => e.haut <= y + 2));
      const ici = liste[k], suivante = liste[k + 1], bas = suivante?.haut ?? fin;
      const reste = bas - (y + innerHeight);
      return {
        avant: y <= 2 ? null : y > ici.haut + 2 ? ici : liste[k - 1],
        apres: y >= max - 2 ? null
          : reste > MARGE || !suivante ? { nom: ici.nom, haut: y + Math.min(reste, innerHeight * 0.85) }
          : suivante,
      };
    }
    function afficher() {
      const d = destinations(arrivee ?? scrollY);
      for (const [b, sens, e] of [[avant, 'Précédent', d.avant], [apres, 'Suivant', d.apres]]) {
        b.title = e ? `${sens}\u00a0: ${e.nom}` : sens;
        b.setAttribute('aria-label', b.title);
        inactif(b, !e);
      }
    }
    function aller(sens) {
      // Un second clic pendant l'animation part de l'arrivée prévue : deux clics avancent de deux étapes.
      const e = destinations(arrivee ?? scrollY)[sens];
      if (!e) return;
      arrivee = Math.max(0, Math.min(Math.round(e.haut), document.documentElement.scrollHeight - innerHeight));
      defiler(arrivee);
      afficher();
    }
    avant.addEventListener('click', () => aller('avant'));
    apres.addEventListener('click', () => aller('apres'));
    // Le visiteur reprend la main, ou le défilement est fini : la position réelle fait foi.
    const oublier = () => { arrivee = null; afficher(); };
    for (const type of ['scrollend', 'wheel', 'touchstart']) addEventListener(type, oublier, { passive: true });
    // Certains navigateurs n'annoncent pas la fin du défilement : on la reconnaît aussi à la position.
    addEventListener('scroll', () => { if (arrivee === null || Math.abs(scrollY - arrivee) < 2) oublier(); }, { passive: true });
    addEventListener('resize', afficher);
    afficher();
    const pas = creer('div', { className: 'pas' }, avant, apres);
    pas.setAttribute('role', 'group');
    pas.setAttribute('aria-label', 'Avancer dans la page');
    return pas;
  }

  const { barre, titre } = creerBarre();
  const { colonne, bouton } = creerColonne();
  const panneau = creerPanneau();
  document.body.prepend(barre, colonne, panneau);
  document.body.prepend(document.querySelector('.evitement')); // reste le premier élément atteint au clavier

  const liensSousChapitres = [...panneau.querySelectorAll(`#plan-${courant.cle} a`)];
  function montrerSousChapitre(k) {
    titre.textContent = courant.sousChapitres[k]?.[1] ?? courant.nom;
    barre.setAttribute('aria-label', `${SIGNES[courant.cle] ? '' : `${numero} `}${titre.textContent}, ouvrir le sommaire`);
    document.querySelectorAll('.reperes').forEach(r => [...r.children].forEach((c, i) => c.classList.toggle('ici', i === k)));
    liensSousChapitres.forEach((a, i) => i === k ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
  }
  for (const b of [barre, bouton]) {
    b.setAttribute('aria-haspopup', 'dialog');
    b.addEventListener('click', () => panneau.showModal());
  }
  suivreLecture(montrerSousChapitre);
  colonne.append(creerPas());
})();
