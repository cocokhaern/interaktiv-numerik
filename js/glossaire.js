/* Le glossaire. Chaque définition n'est écrite qu'ici, et sert à deux endroits :
   - la page glossaire.html, qui les montre toutes, rangées dans l'ordre du parcours ;
   - les mots soulignés des chapitres, <button class="mot" data-mot="octet">, qui ouvrent la leur sur place.
   Pour ajouter un mot, on complète cette liste. Sa clé sert aussi d'ancre dans la page. */
(() => {
  const { $, creer } = Commun;

  const GLOSSAIRE = {
    nombres: {
      bit: ['Bit', 'La plus petite information possible\u00a0: un choix entre deux états, notés 0 et 1.'],
      octet: ['Octet', 'Un paquet de huit bits. Il a 256 états possibles, donc il peut noter un nombre de 0 à 255. En anglais, byte.'],
      decimal: ['Décimal', 'Notre écriture habituelle des nombres, avec dix signes, de 0 à 9.'],
      binaire: ['Binaire', 'L’écriture des nombres avec deux signes, 0 et 1.'],
      hexadecimal: ['Hexadécimal', 'L’écriture des nombres avec seize signes, de 0 à 9 puis de A à F. Deux signes suffisent pour un octet.'],
      megaoctet: ['Mégaoctet (Mo)', 'Un million d’octets. À ne pas confondre avec le mégabit, un million de bits, qui sert à mesurer les débits.'],
    },
    lettres: {
      caractere: ['Caractère', 'Un signe d’un texte\u00a0: lettre, chiffre, ponctuation, emoji, et même l’espace.'],
      table: ['Table de caractères', 'Une table de correspondance, qui associe un nombre à chaque caractère.'],
      ascii: ['ASCII', 'La table de départ, publiée en 1963. Elle compte 128 numéros et ignore les accents.'],
      ansi: ['ANSI', 'Le surnom que Windows donne à ses anciennes tables, une par région du monde. Windows-1252 est celle de l’Europe de l’Ouest.'],
      unicode: ['Unicode', 'La table commune à presque toutes les écritures du monde, emojis compris.'],
      utf8: ['UTF-8', 'La façon la plus courante d’écrire les numéros d’Unicode, avec un à quatre octets par caractère.'],
      encoder: ['Encoder', 'Transformer une information en nombres. Pour un texte, passer des caractères aux octets.'],
      decoder: ['Décoder', 'Faire le chemin inverse. Avec une autre table que celle d’origine, on obtient du charabia.'],
    },
    couleur: {
      pixel: ['Pixel', 'Un point d’une image. Sa couleur est notée par trois nombres\u00a0: rouge, vert et bleu.'],
      additive: ['Synthèse additive', 'Le mélange de lumières colorées. Plus on en ajoute, plus le résultat est clair.'],
      profondeur: ['Profondeur de couleur', 'Le nombre de bits donnés à chaque pixel, ou à chacune de ses lumières. Plus il est grand, plus les nuances sont fines.'],
      echantillonnage: ['Échantillonnage', 'Le découpage d’une chose continue, comme une image ou un son, en petits éléments que l’on note chacun par un nombre.'],
      hdr: ['HDR', 'Une image dont les nombres distinguent aussi les lumières très fortes, comme le soleil et une feuille de papier.'],
      nit: ['Nit', 'La mesure de la luminosité d’un écran. Un nit est la lumière d’une bougie répartie sur un mètre carré.'],
      transparence: ['Transparence', 'Un quatrième nombre par pixel, appelé alpha, qui dit à quel point on voit ce qui se trouve derrière.'],
      cmjn: ['CMJN', 'Cyan, magenta, jaune et noir\u00a0: les quatre encres de l’imprimerie. En anglais, CMYK.'],
      espace: ['Espace de couleur', 'Ce qui fixe la teinte exacte du rouge, du vert et du bleu de base. Le plus courant est sRGB.'],
    },
    image: {
      bitmap: ['Bitmap', 'Une image notée pixel par pixel, ligne après ligne.'],
      definition: ['Définition', 'Le nombre de pixels d’une image, en largeur et en hauteur. On dit aussi ses dimensions.'],
      filtre: ['Filtre', 'Un calcul appliqué à tous les pixels d’une image, par exemple pour l’éclaircir.'],
    },
    son: {
      onde: ['Onde acoustique', 'Une vibration de l’air qui se transmet de proche en proche. C’est ce que notre oreille perçoit comme un son.'],
      frequence: ['Fréquence', 'Le nombre de vibrations par seconde, compté en hertz (Hz). Plus elle est élevée, plus le son est aigu.'],
      intensite: ['Intensité', 'L’ampleur des vibrations d’un son. Plus elles sont amples, plus le son est fort.'],
      harmonique: ['Harmonique', 'Une vibration plus rapide, qui accompagne la note principale d’un son. Ce sont les harmoniques qui distinguent une cloche d’une flûte jouant la même note.'],
      mesure: ['Mesure d’un son', 'La position de la membrane d’un micro à un instant précis, notée par un nombre. On dit aussi échantillon.'],
      rythme: ['Fréquence d’échantillonnage', 'Le nombre de mesures prises en une seconde. Un CD en compte 44\u00a0100.'],
      faussenote: ['Repliement', 'La fausse note qui apparaît quand un son est mesuré moins de deux fois par vibration. En anglais, aliasing.'],
      profondeurson: ['Profondeur du son', 'Le nombre de bits donnés à chaque mesure\u00a0: 16 sur un CD, souvent 24 en studio. On dit aussi résolution.'],
      ecretage: ['Écrêtage', 'La saturation d’un son trop fort\u00a0: ses mesures dépassent le plus grand nombre possible, et ses sommets sont coupés. En anglais, clipping.'],
      wav: ['WAV', 'Un format de son simple, qui range en général les mesures telles quelles.'],
      analogique: ['Analogique', 'Qui varie de façon continue, sans marches, comme une vibration ou un courant électrique. Le contraire de numérique.'],
      adc: ['ADC', 'Le convertisseur analogique-numérique\u00a0: il mesure un courant électrique et en fait des nombres. En français, on écrit aussi CAN.'],
      dac: ['DAC', 'Le convertisseur numérique-analogique\u00a0: il refait un courant électrique à partir de nombres. En français, on écrit aussi CNA.'],
      midi: ['MIDI', 'Une norme qui note les gestes d’un musicien, touche par touche, au lieu du son lui-même.'],
    },
    fichier: {
      fichier: ['Fichier', 'Une suite d’octets qui porte un nom et que l’ordinateur garde, même éteint.'],
      format: ['Format', 'L’accord qui dit ce que signifie chaque octet d’un fichier. BMP, PNG et PDF sont des formats.'],
      entete: ['En-tête', 'Les premiers octets d’un fichier\u00a0: un mode d’emploi pour lire tous les autres.'],
      extension: ['Extension', 'Les quelques lettres après le point, dans le nom d’un fichier. Elles annoncent un format, mais ne le garantissent pas.'],
      signature: ['Signature', 'Quelques octets, au début d’un fichier, qui permettent de reconnaître son format.'],
      bmp: ['BMP', 'Un format d’image simple, qui range en général les pixels tels quels.'],
      compression: ['Compression', 'Une façon d’écrire la même information avec moins d’octets, parfois en perdant des détails.'],
    },
    temps: {
      absolu: ['Temps absolu', 'Un instant, le même partout dans le monde. Un ordinateur le note avec un seul nombre.'],
      relatif: ['Temps relatif', 'La façon d’écrire un instant à un endroit donné\u00a0: la date et l’heure d’une montre.'],
      utc: ['UTC', 'Le temps universel, l’heure de référence du monde entier. Chaque pays lui ajoute ou lui retire son décalage.'],
      horodatage: ['Horodatage', 'Le nombre qui désigne un instant, le plus souvent en secondes depuis le 1er janvier 1970. On dit aussi temps epoch, ou timestamp en anglais.'],
      fuseau: ['Fuseau horaire', 'Une zone où tout le monde affiche la même heure, avec les mêmes changements d’heure. Il porte un nom, comme Europe/Paris. En anglais, timezone.'],
      tz: ['tz database', 'La table qui garde les changements d’heure de chaque région du monde. Des bénévoles la mettent à jour plusieurs fois par an.'],
      iso8601: ['ISO 8601', 'La norme qui écrit les dates du plus grand au plus petit\u00a0: année, mois, jour, puis l’heure.'],
      debordement: ['Débordement', 'Ce qui arrive quand un nombre devient trop grand pour la place qu’on lui a réservée.'],
    },
  };

  /* ---------- La page : chaque thème remplit la liste qui l'attend ---------- */
  function remplirPage() {
    for (const [theme, mots] of Object.entries(GLOSSAIRE)) {
      $(`mots-${theme}`).querySelector('dl').append(...Object.entries(mots).map(([cle, [mot, sens]]) =>
        creer('div', { id: cle }, creer('dt', { textContent: mot }), creer('dd', { textContent: sens }))));
    }
    // Le navigateur a cherché l'ancre de l'adresse avant que les mots n'existent : on y va maintenant.
    if (location.hash) $(location.hash.slice(1))?.scrollIntoView();
  }

  /* ---------- Les chapitres : une définition s'ouvre sans quitter la lecture ----------
     L'attribut « popover » confie au navigateur la touche Échap, la fermeture quand on touche
     ailleurs, et l'affichage par-dessus tout le reste. */
  function brancherMots() {
    const DEFINITIONS = Object.assign({}, ...Object.values(GLOSSAIRE));
    const titre = creer('strong'), sens = creer('p');
    const lien = creer('a', { className: 'renvoi', textContent: 'Tout le glossaire' });
    const fermer = creer('button', { type: 'button', textContent: '×' });
    fermer.setAttribute('aria-label', 'Fermer la définition');
    const bulle = creer('div', { className: 'definition', popover: 'auto' }, titre, fermer, sens, lien);
    fermer.addEventListener('click', () => bulle.hidePopover());
    // Sur grand écran, la bulle s'ouvre sous le mot : on s'assure qu'elle ne dépasse pas en bas.
    bulle.addEventListener('toggle', e => { if (e.newState === 'open') bulle.scrollIntoView({ block: 'nearest' }); });
    document.body.append(bulle);

    for (const mot of document.querySelectorAll('.mot')) {
      const cle = mot.dataset.mot;
      // « show » et non « toggle » : passer d'un mot à un autre change la définition sans la fermer.
      mot.popoverTargetElement = bulle;
      mot.popoverTargetAction = 'show';
      mot.addEventListener('click', () => {
        [titre.textContent, sens.textContent] = DEFINITIONS[cle];
        lien.href = `glossaire.html#${cle}`;
        const place = mot.getBoundingClientRect();
        bulle.style.setProperty('--x', `${place.left + scrollX}px`);
        bulle.style.setProperty('--y', `${place.bottom + scrollY}px`);
        mot.after(bulle); // juste après le mot : le clavier et le lecteur d'écran y arrivent aussitôt
      });
    }
  }

  if (document.body.dataset.chapitre === 'glossaire') remplirPage(); else brancherMots();
})();
