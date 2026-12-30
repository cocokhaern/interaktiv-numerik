# Interaktiv Numerik

Site pédagogique pour adultes curieux, sans bagage technique. L'idée à faire passer : on représente toute information avec des nombres. Le binaire sert cette idée, il n'est pas le sujet. L'octet, l'hexadécimal, l'addition et la soustraction sont dans le parcours ; le reste (multiplication, division, mécanique d'UTF-8) va dans un complément replié.

## Données sensibles

Ce dépôt est public et son historique aussi : ce qui est poussé doit être considéré comme définitivement exposé.

- N'écris jamais d'adresse mail personnelle, de nom complet, de secret, de jeton, d'adresse de serveur ni de chemin local, que ce soit dans le code, les commits, les PR ou les captures.
- Les commits utilisent une adresse `noreply`. Avant chaque push, contrôle les auteurs avec `git log --format='%ae %ce' origin/main..HEAD | sort -u`, et relis le diff.
- Si une donnée sensible est déjà poussée, préviens tout de suite sans la recopier. Un secret doit être révoqué, car réécrire l'historique ne suffit pas.
- Le site ne collecte rien : pas de compte, de mesure d'audience ni de requête réseau.

## Principes directeurs du design

Validés par le mainteneur sur le chapitre de l'image, ils valent pour toutes les pages.

1. **Le téléphone d'abord, au pouce.** Une zone interactive ne capture jamais le défilement vertical, et un doigt qui passe sur un curseur ne le dérègle pas.
2. **Tout voir ensemble.** Le visuel, le geste qui le change et l'explication de l'effet forment un `atelier`. Il tient en entier dans la hauteur visible, sans remonter ni redescendre. Autour : l'introduction avant (`texte`), les compléments après (`suites`). Un bouton qui change le visuel fait partie de l'atelier : place-le dans la scène, ou dans les commandes. Ne le sors vers le `texte` que s'il ne tient pas.
3. **L'ensemble et son détail** se voient en même temps, au besoin côte à côte.
4. **Rien ne saute.** La place du texte le plus long est réservée : le visuel garde sa taille quand le texte change.
5. **Pas de défilement inutile.** Des boutons voisins partagent une seule ligne (`.rang`). S'ils sont trop nombreux, la ligne glisse (`.glissiere`).
6. **Si un atelier ne tient pas,** raccourcis le texte, redispose ou sors un élément. Ne réduis pas les caractères du texte.
7. **Le grand écran enrichit.** À partir de 1000 px, le visuel de l'atelier devient une scène fixe qui remplit la droite de l'écran. Aucune notion n'existe que sur grand écran.
8. **La même trame partout.** `entree` (titre et introduction), des `sous-chapitre`, `logiciels`, `conclusion` (« À retenir »), `plus-loin` (« Pour aller plus loin ») et `porte` (lien vers la suite), avec les mêmes classes.
9. **Un style adulte et net,** entre musée et instrument : angles droits, filets fins, aplats de couleur, aucun arrondi ni ombre douce. Chaque chapitre a son mur, défini par `--mur`, `--texte` et `--scene` selon l'attribut `data-chapitre`, et `--accent`, sa couleur sur le noir de la barre.

## Glossaire de design

Le site est fait de chapitres, chaque chapitre de sous-chapitres, et un sous-chapitre contient un atelier. Un même mot désigne toujours la même chose, dans les textes, le code, les issues et les échanges.

| Mot | Rôle | Repère dans le code |
|---|---|---|
| Parcours | La suite conseillée des chapitres, présentée à l'accueil. | `#parcours` |
| Chapitre | Une page, un thème, annoncé par son titre : nombres, lettres, couleur, image, son, fichier, temps. | `data-chapitre` |
| Mur | La couleur propre à un chapitre. | `--mur` |
| Introduction | Le titre et deux ou trois phrases : ce qu'un ordinateur ne sait pas faire, puis comment des nombres y répondent. | `.entree` |
| Exemple d'ouverture | Un petit tableau qui place deux ou trois exemples face à leurs nombres. | `.codages` |
| Sous-chapitre | Une étape du chapitre, qui explique une seule notion. | `.sous-chapitre` |
| Texte | Ce qu'il faut savoir avant de manipuler. | `.texte` |
| Atelier | L'élément interactif qui explique une notion : un visuel, un geste et l'explication de l'effet, visibles ensemble. | `.atelier` |
| Scène | Le visuel de l'atelier, fixe à droite sur grand écran. | `.scene` |
| Vedette | Le caractère choisi dans une table, affiché en très grand au-dessus d'elle. Sur grand écran seulement. | `.vedette` |
| Fiche | La fiche d'identité du caractère choisi : son nom, ses nombres, son histoire. À côté du grand caractère sur PC, sous les boutons au téléphone. | `.fiche` |
| Essai | Un petit dessin à manipuler dans un complément replié. | `.essai` |
| Commandes | Les gestes de l'atelier et le texte qui explique leur effet. | `.commandes` |
| Phrase clé | La phrase à garder si l'on n'en lit qu'une dans le sous-chapitre. | `.cle` |
| Suites | Un complément court, après l'atelier. | `.suites` |
| Dans vos logiciels | L'idée retrouvée dans une application, sous Windows et macOS. | `.logiciels` |
| À retenir | La conclusion du chapitre, en deux paragraphes au plus. Elle ne parle que de lui : la porte se charge de la suite. | `.conclusion` |
| Pour aller plus loin | Des compléments repliés, inutiles pour comprendre la suite. | `.plus-loin` |
| Porte | Le lien vers la suite, peint comme le mur où il mène. | `.porte` |
| Précédent, Suivant | Sur grand écran, deux flèches qui flottent à gauche du texte, dans la marge `--bord` : elles ne recouvrent rien. Elles mènent d'une étape à l'autre (l'en-tête, puis chaque sous-chapitre) en défilement animé, réduit à un court glissement en fondu si le visiteur a limité les animations. | `.pas` |
| Barre | Le sommaire réduit, un fil d'Ariane toujours noir : « Lettres › Les accents ». La couleur du chapitre y sert d'accent (`--accent`), éclaircie si le mur est trop sombre pour se lire sur du noir. Les lieux y portent leur nom, jamais un numéro seul. En bas sur téléphone, en haut sur PC, où elle nomme aussi tous les chapitres. Son bord porte un segment par sous-chapitre, plein jusqu'à celui qu'on lit. | `.barre` |
| Sommaire | Le plan du site : la barre quand il est réduit, un panneau quand il est ouvert. | `js/sommaire.js` |
| Glossaire | La page finale, qui définit les mots du site par thème, dans l'ordre du parcours. | `glossaire.html` |
| Mot à toucher | Un mot souligné en pointillé, qui ouvre sa définition sur place. | `.mot` |

## Choix techniques

- Une page HTML par chapitre, à la racine. Elle s'ouvre d'un double-clic, hors ligne, et GitHub Pages la sert telle quelle : ni build, ni dépendance.
- Les liens et les ressources sont en chemins relatifs, car le site vit sous `/interaktiv-numerik/`.
- Les scripts sont classiques, chargés avec `defer`. Les modules externes sont bloqués en `file://`. Chaque fichier est enfermé dans une fonction et n'expose au plus qu'un nom (`Commun`, `Images`, `Fuseaux`, `Noms`).
- Ce qui sert à plusieurs pages est dans `css/commun.css`, `css/sommaire.css`, `js/commun.js`, `js/sommaire.js`, `js/glossaire.js` et `js/images.js`. Une page n'a en propre que `css/<page>.css` et `js/<page>.js` (`accueil` pour `index.html`), et au besoin un fichier de données, comme `js/fuseaux.js` ou `js/noms.js`. Pas de duplication ni de code mort.
- Couleurs, espacements et tailles de texte viennent des variables de `css/commun.css`. HTML sémantique, petites fonctions à un seul rôle, noms explicites.
- Le sommaire se construit à partir de la liste `CHAPITRES` de `js/sommaire.js` : ajoute-y tout nouveau chapitre et tout nouveau sous-chapitre. Ajoute aussi le chapitre au parcours d'`index.html`, et mets à jour la `porte` du chapitre précédent.
- Les définitions sont écrites une seule fois, dans `js/glossaire.js`. Un mot expliqué dans un autre chapitre devient un mot à toucher, à sa première apparition seulement : `<button type="button" class="mot" data-mot="octet">`. Un nouveau chapitre complète la liste.
- Chaque sous-chapitre donne deux mesures en CSS : `--commandes`, la hauteur réservée à ses commandes et à leur texte le plus long, et `--ideale`, la hauteur du visuel quand la place ne manque pas.
- Un téléphone peut agrandir tout le texte sans prévenir le CSS : `--echelle` mesure cet agrandissement. Les caractères qui font partie d'un dessin sont divisés par `--echelle`, ceux du texte suivent le choix du lecteur.
- Un dessin se mesure à sa scène, en `cqw` et `cqh`, et non à l'écran. Un canevas en `height:100%` a besoin d'une rangée de hauteur imposée (`grid-template-rows:minmax(0,1fr)`), sinon il grandit à chaque rafraîchissement : contrôle-le en redimensionnant la fenêtre.
- La police (`css/police.css`) occupe des lignes très longues : cherche avec `grep -n` et lis par plages, sans charger ces lignes.
- Aucune bibliothèque graphique pour l'instant. p5.js reste une option, à décider avec le mainteneur.
- Dans chaque atelier, l'état est un nombre ou un tableau de nombres, et `afficher()` redessine tout à partir de lui.
- Le parcours va des nombres aux lettres, à la couleur, à l'image, au son, au fichier BMP, puis au temps. Bit, octet, binaire et hexadécimal s'expliquent une seule fois, dans le chapitre des nombres : les suivants s'en servent sans les redéfinir.
- Une couleur ou un octet s'affiche toujours en décimal, hexadécimal et binaire à la fois, sans bouton pour choisir.
- Chaque chapitre a un encart « Dans vos logiciels » : une application courante sous Windows, et son équivalent sous macOS.
- Une animation lancée par le visiteur peut s'interrompre. Les signaux du chapitre des nombres et le quartz du chapitre du temps tournent en permanence, sans bouton : c'est un choix du mainteneur. Une animation qui tourne seule s'arrête hors de l'écran. Toutes respectent `prefers-reduced-motion`, sauf ces deux-là, dont le mouvement est l'explication : garde-les lents, petits et sous trois éclats par seconde.
- Un son ne démarre que sur un geste du visiteur, à un volume modéré. Il tourne en boucle pendant qu'on le règle, et s'arrête dès qu'on quitte son sous-chapitre. Il est calculé par le navigateur, et le dessin suffit toujours à comprendre sans l'entendre. La voix enregistrée ne quitte pas la page.
- La compression et les formes auront chacun leur chapitre : ailleurs, une phrase suffit.
- Le mainteneur est à l'aise en back-end, moins en front-end : les commentaires, en français, expliquent pourquoi le code est ainsi.

## Pédagogie

Ces règles viennent des relectures du mainteneur.

- **Une idée par sous-chapitre.** Elle est claire, dite en une phrase, et mise en gras. Si un danger ou une limite est en jeu, le lecteur doit comprendre en quoi il est concerné.
- **Chaque chapitre se lit seul.** Sa conclusion ne porte que sur son sujet. Un sous-chapitre peut annoncer le suivant, et deux voisins ne se répètent pas.
- **Montre le phénomène lui-même,** pas un schéma abstrait de son mécanisme : un quartz qui vibre, une vraie table, un vrai fichier.
- **Laisse explorer la vraie étendue.** Un atelier montre la quantité réelle de ce qu'on représente (les 1 937 lignes de la table des fuseaux) si elle reste légère, avec un geste simple et ludique. Quelques exemples choisis servent d'entrée, pas de limite.
- **Aucune commande inutile.** Retire un bouton qui double un curseur, une vitesse ou un réglage qui n'apprend rien. Quand l'idée est dans les étapes, on les parcourt une par une, sans bouton qui saute à la fin. Si une image fixe suffit, garde-la fixe.
- **Un libellé se comprend seul :** « Premier pas sur la Lune », pas « La Lune » ; « Secondes depuis le 1er janvier 1970 à minuit », pas « Secondes depuis 1970 ». Des dates se rangent dans l'ordre du calendrier.
- **Réponds aux questions que le lecteur se pose :** par rapport à quoi, depuis quand, pourquoi, et comment fait-on dans la pratique.
- **Nomme les choses** par leur vrai nom (« tz database »), avec une explication simple à côté.
- Prends des exemples variés, sans rapport avec un drame récent.

## Textes

Le site est en français et vouvoie le visiteur. Un mot technique est expliqué dès sa première apparition. Une simplification est permise si elle reste vraie.

Le ton est celui de quelqu'un qui aime son sujet et l'explique à un ami curieux, dans une langue soignée :

- Des phrases complètes et reliées entre elles (« car », « donc », « mais », « puisque »), plutôt qu'une suite de formules courtes et définitives.
- « On », des exemples concrets, une parenthèse ou une question quand elles aident, et un point d'exclamation de temps en temps.
- Rien de trop oral. « Du coup » est interdit, comme les tournures familières ou datées (« il arrive de drôles de choses », « pas mal de ») et les phrases qui reprennent leur sujet (« l'heure, il ne s'en occupe qu'à la fin », « ce nombre, c'est… »).
- Aucune phrase ne laisse le lecteur dans le doute. Dis exactement ce qui se passe (« on associe un nombre à chaque caractère, dans une table de correspondance »), garde un seul mot par notion, et évite les raccourcis qui se lisent de deux façons.
- En gras (`<strong>`), les notions et les conclusions à retenir : un morceau de phrase, rarement une phrase entière, dans chaque sous-chapitre et dans « À retenir ». Celui qui ne lit que le gras doit saisir l'idée. Les textes qui changent dans un atelier restent sans gras.

Un texte apprend quelque chose au visiteur, ou il disparaît. N'écris ni mode d'emploi (« Touchez une case »), ni légende qui décrit l'écran, ni justification d'un choix de conception, ni titre qui résume ou compte ce que le site contient (« en six chapitres »). Un exercice ou un tableau se comprend par son dessin : si ce n'est pas le cas, corrige le dessin (un nom de rangée, un libellé de bouton, un état choisi au départ).

Une exception, voulue par le mainteneur : une zone réservée qui resterait vide avant le premier geste porte une invitation courte à essayer (« Écrivez un nombre dans la case de votre choix : les trois autres suivent »). Elle laisse sa place à l'explication dès qu'il y a quelque chose à expliquer.

« Ordinateur » désigne ce qui calcule et stocke, « logiciel » ce qui ouvre un fichier. N'écris ni « machine » ni « programme » à leur place. Un ordinateur, un logiciel ou une table ne comprend rien et ne croit rien : il lit, compare, calcule, ou n'a pas de numéro pour un caractère.

## Skills

Utilise ceux qui correspondent au travail, s'ils sont disponibles : `frontend-design` pour un nouvel écran, `ux-copy` pour les textes, `accessibility-review` pour toute interaction nouvelle ou modifiée, `code-review` avant de livrer du code. Une petite correction n'a pas besoin de tous.

## Contrôles avant de livrer

Dans un vrai navigateur, sur chaque page modifiée :

- **Ateliers** : mesure chacun dans tous ses états, pas seulement le premier. Il tient dans la hauteur visible, et le visuel ne change pas de taille. Formats : 360 × 560, 375 × 553, 436 × 848 avec un texte agrandi de 28 %, 1280 × 650 et 1536 × 730 px. Retire la barre du sommaire (`--barre`) : 48 px sur téléphone, 44 px sur PC.
- **Débordements** : aucun défilement horizontal, de 320 à 2560 px de large. Aucun texte coupé, aucun élément qui en recouvre un autre. Vérifie aussi un écran agrandi à 125 % (`deviceScaleFactor` 1,25).
- **Doigt** : un défilement qui commence sur une scène, un curseur ou une rangée de boutons fait bouger la page et laisse l'état intact.
- **Calculs** : les limites (0 et 255), l'annulation, l'interruption des animations.
- **Clavier et lecteur d'écran** : tout s'atteint et s'actionne au clavier, le focus se voit, un outil comme axe ne signale rien.
- **Hors ligne** : aucune erreur en console, aucune requête réseau, tous les liens et toutes les ancres du sommaire existent.

Puis :

- Passe par une branche et une PR. Fusionner dans `main` met le site en ligne : c'est le mainteneur qui le décide.
- Dis ce que tu as vérifié et ce que tu n'as pas pu vérifier.
