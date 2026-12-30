# Interaktiv Numerik

Un petit site interactif pour comprendre comment un ordinateur représente des informations avec des nombres. Il s'adresse aux adultes curieux, sans bagage technique.

Le site propose sept chapitres, à suivre dans l'ordre ou à ouvrir directement :

- **Nombres** : le morse d'un phare sert de première idée. Un fil de cuivre, une fibre optique et un disque dur portent ensuite les mêmes 0 et 1. On voit pourquoi on les groupe par huit, comment un octet s'écrit, comment l'ordinateur additionne et soustrait, puis comment l'hexadécimal compte par seize. La multiplication et la division sont en complément.
- **Lettres** : la table ASCII avec ses commandes, six tables étendues à comparer, puis Unicode, ses trois formats et une cinquantaine d'écritures et de familles de signes à explorer. Le visiteur tape son texte, choisit la table qui l'encode et celle qui le décode, et voit quels octets sont mal interprétés. Il apprend aussi à distinguer relire un fichier et le convertir.
- **Couleur** : un écran vu à la loupe montre ses sous-pixels, qui se mélangent quand on recule. Suivent le dosage de chaque lumière par un octet, la profondeur de couleur, le HDR et un défi.
- **Image** : une file de pixels devient une image dès que l'on trouve sa largeur, avec trois images à reconstituer. On peint ensuite pixel par pixel, puis on applique des filtres en couleur en suivant le calcul.
- **Son** : une membrane pousse l'air et dessine une onde, puis on zoome dans une seconde de son jusqu'à ses mesures. On en retire jusqu'à perdre les harmoniques, on compare 8 et 16 bits, et on suit le son du micro au casque, à travers l'ADC et le DAC. On le retouche ensuite par le calcul (à l'envers, écho, silence), puis on lit les octets d'un vrai WAV avant de le télécharger. Les sons sont calculés par le navigateur, et le visiteur peut y ajouter sa voix, qui ne quitte pas son appareil.
- **Fichier** : les pixels d'un vrai BMP défilent octet par octet pendant que l'image se dessine. Chaque champ de son en-tête est expliqué, et peut être faussé pour voir l'effet.
- **Temps** : un quartz vibre et un diviseur en tire la seconde, puis on voyage dans le temps avec le compteur parti de 1970, jusqu'à sa propre naissance. Une carte du monde montre le même instant dans cinq villes, de jour et de nuit. Suivent l'heure qui existe deux fois en octobre, la vraie table des fuseaux, à parcourir en entier (dont le vendredi sauté par les Samoa en 2011), la norme ISO 8601 morceau par morceau, et le compteur qui déborde en 2038.

Un chapitre se divise en sous-chapitres. Chacun explique une notion, le plus souvent avec un atelier : un élément interactif à manipuler.

Une page **Glossaire** clôt le parcours et définit les mots du site en une phrase. Dans les chapitres, les mots soulignés en pointillé ouvrent leur définition sur place.

Chaque chapitre montre où retrouver la notion dans un logiciel courant, sous Windows et sous macOS.

Chaque chapitre a sa page : `nombres.html`, `lettres.html`, `couleur.html`, `image.html`, `son.html`, `fichier.html` et `temps.html`. Les anciennes adresses, comme `index.html#couleur`, y mènent toujours.

## Utilisation

Télécharge le dossier entier, puis ouvre `index.html` dans un navigateur récent. Le site fonctionne hors ligne, sans build ni dépendance.

## Organisation

- Une page HTML par chapitre, avec son style `css/<chapitre>.css` et son script `js/<chapitre>.js`.
- `css/commun.css` et `js/commun.js` portent la mise en page et les outils partagés, `css/sommaire.css` et `js/sommaire.js` le sommaire, `js/images.js` les dessins, `js/glossaire.js` les définitions.
- `CLAUDE.md` décrit les principes du design et les contrôles à faire avant de livrer.

## Mise en ligne avec GitHub Pages

Dans **Settings > Pages**, choisis **Deploy from a branch**, puis `main` et `/ (root)`.

## Sources et licences

La police [Instrument Sans](https://github.com/Instrument/instrument-sans) est incluse sous licence SIL Open Font License 1.1 : voir `licences/InstrumentSans-OFL.txt`. Un signe de [Noto Sans Cuneiform](https://github.com/notofonts/cuneiform) l'accompagne sous la même licence : voir `licences/NotoSansCuneiform-OFL.txt`.

La carte du chapitre du temps est tracée d'après [Natural Earth](https://www.naturalearthdata.com/), et sa table des fuseaux vient de la [tz database](https://github.com/eggert/tz), version 2026f. Toutes deux sont dans le domaine public.
