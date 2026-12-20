# Pearly Arcade

Une création de [PearlyStudio](https://overdrive-arcade.gionoarwani.chatgpt.site/pearly-studio).

**[Jouer sur le nouveau site de Pearly Arcade](https://sites.google.com/view/pearly-arcade/jeux)**

Google Sites affiche le catalogue de jeux en pleine page. Le [site d’origine sur GitHub Pages](https://yes-pearly.github.io/pearly-arcade/) reste accessible et héberge le catalogue. Selon ton navigateur, tes favoris et tes sauvegardes peuvent être séparés entre les deux sites.

44 jeux dans le catalogue : 31 jeux libres déjà présents, sept chargeurs de jeux originaux, l’ancien Drive Mad et Hill Climb Racing Lite intégrés depuis des hébergements externes, un dossier Wordle bilingue regroupant quatre modes, Fruit Drop en bêta, plus 4 courts-métrages libres diffusés depuis Internet Archive. Aucune publicité ajoutée par le portail.

## Catalogue et iPad

- 24 jeux MIT de [mashukui/web-games](https://github.com/mashukui/web-games) : mini-golf, basket, Cross Road, Helix Drop, Fruit Slice, Star Defender, Bubble Shooter, Snake, Block Drop, Breakout, Paddle Duel, Ant Flap, Ant Jump, Water Sort, Gem Match, Air Hockey, bowling, tirs au but, Puissance 4, bataille navale, Sokoban, Sudoku, Mahjong Link et Nonogram.
- Les 7 jeux déjà présents : Mario World 1-1 (amateur), Geometry Dash (fan), Captain Callisto, Hextris, Tower Building, 2048 et Dino.
- 40 captures réelles, cadrées sur l’action ou le plateau ; images plus grandes, description sous chaque titre et grille de 3 colonnes sur iPad paysage / 2 en portrait. Recherche, catégories et favoris locaux.
- Détection du tactile, du clavier et de la taille disponible. Touches de déplacement de 92 px sur tablette, boutons d’action de 106 px, joystick à quatre directions exclusives et doigts indépendants. Les dispositions téléphone réservent une zone sous le jeu ou utilisent les côtés en paysage.
- Aide → Commandes adaptées : disposition automatique ou manuelle et choix « Très grandes », mémorisés sur l’appareil. Les commandes natives de Drive Mad sont agrandies par la mise à l’échelle du lecteur distant.
- Lecteur adapté aux écrans tactiles. Agrandir dispose d’un repli CSS pour iOS. Le moteur de Tower conserve son viewport lors d’une rotation.
- Jeux existants intégrés avec les adaptations documentées dans CHANGES-THIRD-PARTY.md, sans réécriture de leurs règles.
- Manifest pour l’ajout à l’écran d’accueil. Connexion nécessaire au chargement.

Les adaptations Mario et Geometry Dash sont clairement signalées et ne sont pas les versions officielles. L’ancien Subway Runner étudiant reste retiré ; le catalogue propose désormais le vrai moteur Unity de Subway Surfers.


## Expérience de jeu — 13 novembre 2026

- Nouveau lecteur plein écran utile : pause réelle, son mémorisé, aide, reprise et confirmation avant de recommencer.
- Suspension conjointe de l’animation, des temporisations, de l’horloge de jeu et de l’audio pour les 31 jeux locaux ; aucune reprise automatique au retour d’un onglet caché.
- Interfaces des jeux harmonisées, scores plus lisibles, commandes plus grandes, plateaux et terrains agrandis en portrait et en paysage.
- Geometry Dash : simulation à 60 Hz indépendamment du taux de rafraîchissement, rendu Retina, scène stable pendant une rotation.
- Hextris : détection iPadOS tactile ; Dino : cadrage centré et mise à l’échelle corrigée ; Mario : capture des pointeurs et zone de commandes réservée ; 2048 : interface française et géométrie des tuiles conservée.
- Callisto et Tower : lancement direct après les instructions du portail. Callisto conserve son moteur 3D et Tower son viewport stable.
- Mini Golf, Basket Shot, Helix Drop, Bubble Shooter et Fruit Slice : contraste, matières ou résolution repris. Les autres jeux bénéficient du lecteur, des interfaces et du cadrage communs ; leurs moteurs et leurs règles restent ceux de leurs auteurs.
- Les captures sont prises dans les jeux, sans images générées pour leur faire passer une apparence différente.

### Drive Mad

Intégration de [la version fournie](https://ducky443747.github.io/games/DriveMad/) dans une iframe. Jeu de Martin Magni / Fancade : aucun fichier du runtime ou des données n’est recopié dans ce dépôt, aucune licence MIT n’est attribuée à ce jeu. Le portail interdit à cette iframe d’ouvrir des fenêtres ou de naviguer dans la page principale. Le premier niveau et le passage au suivant ont été testés sans publicité affichée.

Drive Mad conserve son menu de pause et ses réglages audio. Le lecteur ne prétend pas contrôler un moteur situé sur une autre origine. Connexion à son hébergeur nécessaire ; sa disponibilité et son contenu restent sous le contrôle de cet hébergeur.

### Commandes et Cross Road — 14 novembre 2026

- Captain Callisto : le joystick choisit une seule direction avant/arrière/gauche/droite, avec une petite tolérance entre les axes pour éviter les changements involontaires. Le clavier conserve son fonctionnement.
- Cross Road : bouton Avancer large, commandes nommées, tap sur le terrain pour avancer, glissement directionnel et maintien avec répétition après 320 ms. Le maintien est annulé à la pause, à la perte du pointeur et au changement de disposition.
- Cross Road : animations distinctes pour choc routier (écrasement cartoon, rebond, rotation et étoiles) et eau (immersion, éclaboussures et ondes). Le résultat apparaît après l’animation ; la préférence de réduction des animations est respectée.
- Hill Climb Racing Lite (Fingersoft) : version web chargée dans une iframe depuis https://gn-math.github.io/html/157-fix2.html. Pédales, pause, son et sauvegardes natifs. Aucun moteur/data recopié dans le dépôt, aucune attribution de licence MIT à ce jeu. Le lancement et un trajet ont été testés sans publicité affichée ; l’hébergeur externe peut changer son contenu.

### Vérifications

Les 31 jeux locaux ont été lancés dans l’aperçu aux dimensions iPad (1024×768 et 768×1024), puis les cadrages problématiques ont été repris. Pause/reprise, commandes tactiles représentatives et le vrai Drive Mad sont vérifiés dans le navigateur. Ces contrôles ne remplacent pas un essai sur un iPad physique.

`node tests/controls.cjs` vérifie les profils tablette/téléphone/clavier, les quatre directions exclusives et le relâchement indépendant des doigts.

`node tests/cross-road.cjs` vérifie les deux animations de mort avant l’écran de résultat, la nouvelle partie, le tap pour avancer et l’arrêt du maintien à la pause.

`node tests/runtime.cjs` vérifie la suspension et la reprise des horloges/temporisations, ainsi que le nombre de pas de la boucle réelle de Geometry Dash à 60 et 120 Hz.

## Fichiers des matières et bouton Cours

- 173 fichiers des trois espaces de travail : 16 en physique-chimie, 11 en mathématiques et 146 en technologie. Le catalogue et les fichiers publics sont dans `public-courses/`, sans compte ni importation.
- Au catalogue, Cours ouvre une fenêtre de fichiers : les trois matières sont des dossiers, puis chaque dossier s’ouvre dans la même fenêtre. Chemin de navigation, retour au parent, recherche et vues en icônes ou en liste. Les noms et l’ordre des dossiers sont conservés, y compris les niveaux et le projet robotique en technologie.
- Les 512 pages de documents et d’images ont des aperçus réels. Les 18 vidéos sont proposées en MP4 H.264/AAC avec lecture intégrée sur iPad ; le petit fichier AVI conserve aussi son original. Les 8 projets mBlock sont téléchargeables, les 2 liens web ouvrables à la demande et les 2 activités HTML fonctionnent dans un cadre isolé. Les fichiers Word et PowerPoint conservent une source téléchargeable et une copie PDF de lecture.
- Sans fichier prédéfini, le choix est proposé avant une partie. La première page ou l’affiche de la vidéo est décodée avant le jeu. Le choix reste mémorisé par appareil ; le bouton Cours affiche le fichier préparé et met le jeu local en pause. Les jeux externes sont arrêtés pendant la lecture et relancés au retour.
- Aucun identifiant de connexion ÉcoleDirecte n’est inclus. Les codes d’accès présents dans la capture des campagnes PIX sont masqués dans la copie publique. La licence MIT du portail ne s’applique pas aux documents et ressources pédagogiques.
- Les anciens packs locaux restent pris en charge comme solution de repli.

Vérification : `node tests/courses.cjs` couvre les packs et le catalogue ; `node tests/course-files.cjs` vérifie les 173 fichiers, les formats, les chemins et les liens. Navigation, choix avant le jeu, vidéos, activité interactive et adaptation iPad/téléphone vérifiés dans le navigateur.

## Cinéma

Big Buck Bunny (10 min), Sintel (15 min), Elephants Dream (11 min) et Tears of Steel (12 min). Films intégraux avec génériques, lecture native en ligne, sans publicité ajoutée. Les langues sont indiquées dans le catalogue. Les vidéos restent hébergées par Internet Archive et peuvent être indisponibles si ce service ne répond pas ou est inaccessible sur le réseau utilisé. Un lien vers la copie autorisée est proposé en cas d’échec.

Blender Foundation et les auteurs conservent leurs droits. Elephants Dream est sous CC BY 2.5 ; les trois autres sous CC BY 3.0. Les sources officielles, copies et attributions figurent dans films.json et credits.html. Les images proviennent des projets officiels Blender Studio ; les films ne sont pas modifiés.

## Droits et provenance

Chaque jeu conserve sa licence dans games/. SOURCES.json enregistre les dépôts et commits. Le portail et touch-controls.js sont sous MIT. Hextris et les sources de cette copie restent sous GPL-3.0-or-later. Les captures des jeux sont soumises aux droits de leurs auteurs respectifs.

Le site ne garantit pas l’accès sur les appareils ou réseaux gérés d’un établissement.

## Développement et publication

GitHub Pages : Settings → Pages → Deploy from a branch → main → / (root).

`python3 -m http.server 8080`

Aucun build ni paquet nécessaire. Les jeux et les flux vidéo sont chargés à la demande.


## Mise à jour du 2 décembre 2026 — jeux et sauvegardes (v14)

- PolyTrack 0.6.3 (Kodub), Drive Mad 200 niveaux classiques et huit mondes, Subway Surfers Zurich, Moto X3M (25 pistes), Stickman Hook, Level Devil et Short Life. Les moteurs et règles restent ceux des auteurs.
- PolyTrack est réhébergé selon les conditions non commerciales de Kodub, sans publicité, avec attribution et lien vers la version officielle CrazyGames. Avis et liens intégrés conservés. Le serveur de classement peut refuser les connexions depuis ce domaine ; circuits et records locaux restent utilisables.
- Les six autres jeux ont un chargeur local et des ressources distantes épinglées à une révision publique. Pas de SDK publicitaire ; une compatibilité locale termine les pauses commerciales sans afficher d’annonce et refuse les récompenses publicitaires. La licence MIT du portail ne s’applique pas à leurs moteurs ou assets propriétaires.
- Les nouvelles parties sont stockées sur la même origine que le portail, avec un espace localStorage/IndexedDB par jeu. Cela évite de dépendre d’un stockage tiers en iframe sur Safari. Les anciennes parties du fournisseur externe ne peuvent pas être lues automatiquement ; sa carte est conservée.
- Ouvrir les fichiers met les nouveaux jeux en pause sans détruire leur iframe. Export/import JSON limité au jeu sélectionné, copie automatique et copie précédente. Aucune sauvegarde de compte ou serveur. La position exacte en cours de niveau dépend du moteur ; niveaux validés, records et déblocages sont les données durables visées.
- Sons Moto X3M convertis d’OGG vers AAC pour iPad, sans modification sonore ; chargeur intercepte uniquement ses URL M4A manquantes. Contrôles supplémentaires de grande taille pour PolyTrack, Level Devil et Short Life, multidoigts et réinitialisation à la pause.
- Captures réelles des sept jeux. Les 173 fichiers scolaires et leur organisation restent inchangés.


## Correction du chargement sur tablette (v15)

- Le bouton de fermeture du lecteur de fichiers s’appelle désormais « Retour ».
- Short Life, Subway Surfers, Drive Mad 200, Moto X3M, Stickman Hook et Level Devil chargent leurs ressources depuis ce dépôt : les CDN externes ne sont plus nécessaires à leur démarrage. Deux téléchargements Unity simultanés au maximum, assemblage des fichiers découpés et progression visible.
- Le lecteur attend le vrai démarrage des moteurs Unity et Fancade avant d’activer la pause. Un échec produit une explication et un bouton Réessayer ; l’iframe arrêtée libère ses ressources. Les versions HTML en cache restent prises en charge. La résolution Unity est limitée à 1,5× pour réduire la charge graphique sur les tablettes Retina.
- Level Devil dispose de Valider (Espace), pour entrer dans les niveaux sans clavier. Moto X3M dispose de grandes pédales et touches d’équilibre ; elles apparaissent en course et laissent les menus accessibles. Barre du lecteur corrigée à 768 px ; Short Life conserve une fenêtre de jeu en paysage en mode portrait.
- Contrôle de démarrage des 40 entrées dans Chromium : 31 jeux historiques, 7 ajouts, Hill Climb et l’ancien Drive Mad externe. Short Life, Drive Mad, Moto X3M, Level Devil et Stickman Hook vérifiés en partie. Subway atteint son écran natif de date de naissance, sans information saisie pour le test. Le classement en ligne de PolyTrack peut rester indisponible sur ce domaine.
- Tests : `node tests/game-ready.cjs`, `node tests/unity-loader.cjs`, `node tests/controls.cjs`, `node tests/runtime.cjs`, `node tests/course-files.cjs`. Les dimensions iPad sont vérifiées dans le navigateur ; aucun essai sur iPad physique n’est revendiqué.

Les espaces de sauvegarde existants sont conservés. Les deux anciennes intégrations externes restent dépendantes de leur hébergeur.


## Commandes mobiles sans doublons (v16)

Sur Level Devil, Moto X3M et PolyTrack, le portail ne crée plus de pavé de commandes supplémentaire. Leurs commandes tactiles intégrées restent seules disponibles. PolyTrack les active au premier contact tactile ; Moto X3M reconnaît aussi les iPad utilisant un agent utilisateur Mac. Les jeux sans boutons mobiles intégrés conservent leurs adaptateurs, notamment le joystick cardinal de Callisto et les touches de Short Life. Les moteurs et sauvegardes ne sont pas modifiés.


## Wordle bilingue et variantes (v17)

Quatre modes réunis dans une seule carte Wordle : Solo (1 mot / 6 essais), Duo (2 mots / 7 essais), Quatro (4 mots / 9 essais) et Octo (8 mots / 13 essais). Chacun possède une version française et une version anglaise, accessibles par FR / EN. Chaque proposition est appliquée à toutes les grilles non résolues. Le clavier suit la grille sélectionnée ; les numéros permettent de naviguer entre les grilles sur tablette et téléphone.

Aucune limite quotidienne : chaque nouvelle partie tire des réponses aléatoires dans un sac mélangé, sans répétition avant épuisement, avec des mots distincts entre les grilles. Le mode Entraînement retire aussi la limite d’essais. La partie classique conserve les règles habituelles.

Dictionnaires hébergés dans le dépôt : 5 036 propositions françaises (2 324 réponses courantes) et 7 247 propositions anglaises (3 000 réponses courantes). Les accents sont neutralisés, Œ = OE et Æ = AE. Validation avant de compter un essai, traitement exact des lettres répétées, clavier AZERTY / QWERTY et clavier physique.

Les parties françaises et anglaises sont sauvegardées séparément par variante, y compris les lettres non encore validées. Statistiques séparées par langue et par mode classique/entraînement. Les espaces de stockage du portail et son export/import sont utilisés. Changer de langue reprend sa partie ; ouvrir Cours suspend le jeu sans la remplacer.

Moteur MIT d’Alperen Erbay conservé dans `games/wordle/upstream/`. Interface et adaptateurs MIT propres au portail. Lexique 3.83 (français), ESDB/SCOWL (anglais), fréquences Hermit Dave / OpenSubtitles 2018 : attributions, révisions et licences dans `games/wordle/ABOUT.html` et `games/wordle/data/sources.json`. Le script `games/wordle/data/build.py` reproduit les sélections depuis les sources épinglées.

Vérifications : `node tests/wordle.cjs` couvre les doublons, les deux dictionnaires, les quatre nombres de grilles, le tirage sans répétition, les budgets d’essais, l’entraînement et la restauration. Les captures du catalogue sont prises dans les jeux. Les essais navigateur aux dimensions tablette et téléphone ne remplacent pas un test sur iPad physique.

## Dossier Wordle (v18)

Une seule carte Wordle ouvre une fenêtre de dossier avec Solo, Duo, Quatro et Octo. Les autres cartes Wordle sont masquées du catalogue ; la recherche et les anciens favoris retrouvent le dossier. Le bouton Modes dans le lecteur retourne au choix des quatre variantes. Les liens directs, sauvegardes et statistiques de chaque mode restent compatibles.

## Fruit Drop et indications bêta (v21)

Jeu de fusion indépendant avec illustrations SVG originales et physique Matter.js 0.20.0 (MIT), entièrement local et sans publicité. Onze tailles de fruits, fusions en chaîne, prochain fruit, cinq poussées par direction et sauvegarde des positions. Ce jeu ne reprend pas les textures ou le code de Watermelon Drop. Les règles ne prétendent pas reproduire exactement une version propriétaire.

Fruit Drop, Wordle Duo, Quatro et Octo portent un avertissement visible : bêta, pas encore assez testé. Les contrôles automatisés et essais navigateur restent limités ; aucun test sur iPad physique.

### Krillion & Minellion — éditions indépendantes

Deux adaptations locales, sans publicité, du format à réponses rares. Moteur MIT de Cubes 2048 ; banque générale et banque Minecraft indépendantes des services originaux. Questions en anglais, 7 manches de 25 secondes, défi quotidien, entraînement illimité et sauvegardes distinctes avec export/import. Rareté fixe, sans statistiques en temps réel. Sources et reproduction du build : `games/krillion/ABOUT.html`.
