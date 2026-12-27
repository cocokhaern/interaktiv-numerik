# Interaktiv Numerik

Site pédagogique pour adultes curieux, sans bagage technique. L'idée à faire passer : on représente toute information avec des nombres. Le binaire sert cette idée, il n'est pas le sujet. L'octet, l'hexadécimal, l'addition et la soustraction sont dans le parcours ; le reste (multiplication, division, mécanique d'UTF-8) va dans un complément replié.

## Données sensibles

Ce dépôt est public et son historique aussi : ce qui est poussé doit être considéré comme définitivement exposé.

- N'écris jamais d'adresse mail personnelle, de nom complet, de secret, de jeton, d'adresse de serveur ni de chemin local, que ce soit dans le code, les commits, les PR ou les captures.
- Les commits utilisent une adresse `noreply`. Avant chaque push, contrôle les auteurs avec `git log --format='%ae %ce' origin/main..HEAD | sort -u`, et relis le diff.
- Si une donnée sensible est déjà poussée, préviens tout de suite sans la recopier. Un secret doit être révoqué, car réécrire l'historique ne suffit pas.
- Le site ne collecte rien : pas de compte, de mesure d'audience ni de requête réseau.

## Choix techniques

- Une page HTML par atelier, à la racine. Elle s'ouvre d'un double-clic, hors ligne, et GitHub Pages la sert telle quelle : ni build, ni dépendance. La migration est en cours : `image.html` suit la nouvelle structure, les autres ateliers sont encore dans `index.html`.
- Les liens et les ressources sont en chemins relatifs, car le site vit sous `/interaktiv-numerik/`.
- Les scripts sont classiques, chargés avec `defer`. Les modules externes sont bloqués en `file://`. Chaque fichier est enfermé dans une fonction et n'expose au plus qu'un nom (`Commun`, `Images`).
- Ce qui sert à plusieurs pages est dans `css/commun.css`, `css/sommaire.css`, `js/commun.js` et `js/sommaire.js`. Un atelier n'a en propre que `css/<atelier>.css` et `js/<atelier>.js`. Pas de duplication ni de code mort.
- Couleurs, espacements et tailles de texte viennent des variables de `css/commun.css`. HTML sémantique, petites fonctions à un seul rôle, noms explicites.
- Le sommaire se construit à partir de la liste `ATELIERS` de `js/sommaire.js` : ajoute-y tout nouvel atelier et toute nouvelle partie.
- Conçois d'abord pour le téléphone, au pouce : une zone interactive ne capture jamais le défilement vertical. À partir de 1000 px, l'atelier devient une scène qui remplit la droite de l'écran. Aucune notion n'existe que sur grand écran.
- **Tout voir ensemble.** Le visuel, le geste qui le change et l'explication de l'effet forment le `noyau` d'une partie. Il tient en entier dans la hauteur visible, sans remonter ni redescendre, dès 360 × 560 px sur téléphone (hauteur restante une fois les barres du navigateur déduites) et 1280 × 650 px sur PC. Autour : l'introduction et le choix d'un exemple avant (`texte`), les compléments après (`suites`). Si le noyau ne tient pas, raccourcis le texte ou sors-en un élément ; ne rapetisse pas les caractères.
- Chaque partie réserve la hauteur de ses commandes avec `--commandes`, calculée sur le texte le plus long : le visuel ne change pas de taille quand le texte change. Mesure tous les états, pas seulement le premier.
- Des boutons voisins partagent une seule ligne (`.rang`) : chaque rangée gagnée est du défilement en moins.
- Un téléphone peut agrandir tout le texte sans prévenir le CSS : `--echelle` mesure cet agrandissement. Teste aussi avec un texte agrandi de 30 %.
- La police (`css/police.css`, et le début d'`index.html`) occupe une seule ligne très longue : cherche avec `grep -n` et lis par plages, sans charger cette ligne.
- Aucune bibliothèque graphique pour l'instant. p5.js reste une option, à décider avec le mainteneur.
- Dans chaque atelier, l'état est un nombre ou un tableau de nombres, et `afficher()` redessine tout à partir de lui.
- Chaque atelier a son propre mur de couleur, défini par `--mur`, `--texte` et `--scene` selon l'attribut `data-atelier`.
- Chaque atelier suit la même trame, avec les mêmes classes : `entree` (titre et introduction), des `partie`, `logiciels`, `conclusion` (« À retenir »), `plus-loin` (« Pour aller plus loin ») et `porte` (lien vers le suivant).
- Le style est adulte et net, entre musée et instrument : angles droits, filets fins, aplats de couleur, aucun arrondi ni ombre douce.
- Le parcours va des nombres aux lettres, à la couleur, à l'image, puis au fichier BMP. Bit, octet, binaire et hexadécimal s'expliquent une seule fois, dans l'atelier des nombres : les suivants s'en servent sans les redéfinir.
- Une couleur ou un octet s'affiche toujours en décimal, hexadécimal et binaire à la fois, sans bouton pour choisir.
- Chaque atelier a un encart « Dans vos logiciels » : une application courante sous Windows, et son équivalent sous macOS.
- Une animation lancée par le visiteur peut s'interrompre. Les signaux de l'atelier des nombres tournent en permanence, sans bouton : c'est un choix du mainteneur. Une animation qui tourne seule s'arrête hors de l'écran. Toutes respectent `prefers-reduced-motion`, sauf ces signaux, dont le mouvement est l'explication : garde-les lents, petits et sous trois éclats par seconde.
- Préfère une interaction qui fait comprendre une idée (retrouver la largeur d'une image) à un réglage pour le réglage. Si une image fixe suffit, garde-la fixe.
- La compression, le son et les formes auront chacun leur atelier : ailleurs, une phrase suffit.
- Le mainteneur est à l'aise en back-end, moins en front-end : les commentaires, en français, expliquent pourquoi le code est ainsi.

## Textes

Le site est en français et vouvoie le visiteur. Les phrases sont courtes et concrètes, et un mot technique est expliqué dès sa première apparition. Une simplification est permise si elle reste vraie.

Un texte apprend quelque chose au visiteur, ou il disparaît. N'écris ni mode d'emploi (« Touchez une case »), ni légende qui décrit l'écran, ni justification d'un choix de conception. Un exercice ou un tableau se comprend par son dessin : si ce n'est pas le cas, corrige le dessin (un nom de rangée, un libellé de bouton, un état choisi au départ).

## Skills

Utilise ceux qui correspondent au travail, s'ils sont disponibles : `frontend-design` pour un nouvel écran, `ux-copy` pour les textes, `accessibility-review` pour toute interaction nouvelle ou modifiée, `code-review` avant de livrer du code. Une petite correction n'a pas besoin de tous.

## Avant de livrer

- Essaie la page dans un vrai navigateur à 360 px et 1280 px de large : aucune erreur en console, aucun débordement horizontal, aucune requête réseau.
- Vérifie les calculs aux limites (0 et 255), l'usage au clavier et l'annulation.
- Passe par une branche et une PR. Fusionner dans `main` met le site en ligne : c'est le mainteneur qui le décide.
- Dis ce que tu as vérifié et ce que tu n'as pas pu vérifier.
