# Interaktiv Numerik

Un petit site interactif pour comprendre comment un ordinateur représente des informations avec des nombres. Il s'adresse aux adultes curieux, sans bagage technique.

La première version propose cinq ateliers :

- **Nombres** : un phare, un fil de cuivre et une fibre optique envoient des 0 et des 1. On voit ensuite pourquoi on les groupe par huit, comment un octet s'écrit en décimal, binaire et hexadécimal, et comment la machine additionne et soustrait. La multiplication et la division sont en complément.
- **Lettres** : la table ASCII, six tables étendues à comparer, puis UTF-8. Le visiteur tape son texte, choisit la table qui l'encode et celle qui le décode, et voit quels octets sont mal interprétés. Il apprend aussi à distinguer relire un fichier et le convertir.
- **Couleur** : trois lumières se superposent, chacune dosée par un octet. Suivent la profondeur de couleur, du 24 bits au HDR, et un défi à trois niveaux.
- **Image** : des pixels bout à bout forment une image dès que l'on connaît sa largeur. On la crée au pinceau ou avec un capteur photo, puis on la retouche par le calcul.
- **Fichier** : un vrai BMP défile octet par octet pendant que l'image se dessine. Chaque champ de son en-tête est expliqué, et peut être faussé pour voir l'effet.

Chaque atelier montre où retrouver la notion dans un logiciel courant, sous Windows et sous macOS.

Chaque atelier a son adresse : `#nombres`, `#lettres`, `#couleur`, `#image` et `#fichier`.

## Utilisation

Ouvre `index.html` dans un navigateur récent. Le fichier contient tout (HTML, CSS, JavaScript et police) : il fonctionne hors ligne, sans build ni dépendance.

## Mise en ligne avec GitHub Pages

Dans **Settings > Pages**, choisis **Deploy from a branch**, puis `main` et `/ (root)`.

## Licence de la police

La police [Instrument Sans](https://github.com/Instrument/instrument-sans) est incluse sous licence SIL Open Font License 1.1 : voir `licences/InstrumentSans-OFL.txt`.
