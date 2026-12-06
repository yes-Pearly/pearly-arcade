# Intégration des jeux — 12 novembre 2026

Les jeux sont repris depuis leurs dépôts existants. Sources et commits exacts dans SOURCES.json. Les licences et README upstream sont conservés dans chaque dossier.

- Mario World 1-1 : adaptation amateur sous MIT pour le code original, mention Nintendo dans le README conservée. Mise à l’échelle du canvas et taille des commandes tactiles ajustées. Aucun asset Nintendo extrait n’est ajouté.
- Geometry Dash fan : fichiers upstream conservés ; il ne s’agit pas du jeu officiel RobTop.
- Captain Callisto : sources assemblées dans l’ordre du build upstream ; buffers de shadow/bloom réduits à 1024/256. Ajout d’une couche de commandes tactiles, sans réécriture du gameplay. Tous les fichiers sources upstream src/ sont disponibles.
- Subway Runner fan : adaptation étudiante MIT ; styles du viewport et commandes tactiles ajoutés, rejets de lecture audio automatique gérés.
- Hextris, GPL-3.0-or-later : scripts publicitaires, analytics, chargement distant de a.js et envoi du score supprimés dans index.html, js/initialization.js et js/main.js. Partage social et badges d’apps masqués dans la copie. Modifications datées dans les fichiers concernés. Sources complètes de cette copie publiées dans ce dépôt, sous la licence d’origine.
- Tower Building : viewport stable 360 × 640 mis à l’échelle par le lecteur pour conserver la partie lors d’une rotation ; script Google Analytics retiré, reste du moteur upstream conservé, y compris son bundle et ses sources.
- Tous les jeux : politique CSP locale ajoutée, interdisant le chargement de scripts ou médias externes. Les liens des crédits restent accessibles à la demande.

Les nouveaux fichiers de portail et touch-controls.js sont sous licence MIT. Chaque jeu conserve sa licence propre : aucune relicence du code tiers.


## Mise à jour du catalogue iPad — 12 novembre 2026

- Retrait de tous les fichiers de l’adaptation étudiante Subway Runner et de son entrée catalogue.
- 24 jeux existants du dépôt MIT mashukui/web-games (commit dans SOURCES.json) : index.html et i18n.js conservés, politique CSP locale ajoutée, liens de promotion de pied de page remplacés par le crédit auteur MIT. La barre de langue et de son reste active ; les moteurs ne sont pas réécrits.
- Captures réelles prises dans chaque jeu puis redimensionnées/compressées en JPEG pour le catalogue. Aucune image de jeu générée.
- Tower Building : suppression du lancement automatique de la musique avant toute interaction ; le bouton de départ garde le lancement du son.
- Quatre courts-métrages Blender diffusés intégralement depuis Internet Archive avec le générique ; aucun changement vidéo. Visuels issus des images des projets officiels Blender Studio, redimensionnés en JPEG. Attribution, licence et sources dans films.json et credits.html. Elephants Dream : CC BY 2.5 ; autres films : CC BY 3.0.


## Expérience de jeu — 13 novembre 2026

- Tous les 31 jeux locaux : chargement de game-kit.js et game-kit.css avant le moteur. Adaptateur de temporisations/horloges/animation et gain audio maître pour pause et son communs. Origine et fenêtre des messages vérifiées. Aucun nouveau script distant dans les jeux locaux.
- mashukui/web-games : interfaces, palettes, tailles tactiles et cadrages repris ; résolution Retina ajoutée à Helix Drop et Bubble Shooter et DPR plafonné à 2 pour les autres moteurs. Matières et contraste de Mini Golf, Basket Shot, Helix Drop, Fruit Slice et Bubble Shooter repris sans changer collisions et règles.
- Geometry Dash : scène logique 960×540, buffer Retina et conversion des coordonnées tactiles ; suppression de la reconstruction des niveaux lors d’une rotation ; simulation fixe à 60 Hz. Traductions de menus et lueur réduite.
- Mario : capture des pointeurs, gestion de lostpointercapture, zone tactile réservée et suppression de la pause involontaire en touchant le terrain pendant une partie.
- Hextris (GPL-3.0-or-later) : détection tactile incluant iPadOS et traduction du départ. Les sources de cette copie modifiée restent publiées sous la licence d’origine.
- Dino : transformation et positionnement en pixels CSS, largeur du terrain et reprise sans double boucle d’animation corrigées.
- 2048 : interface française et nouvel habillage. Toute la géométrie 500px est mise à l’échelle ensemble, positions des tuiles incluses, sans changement des règles ni du stockage.
- Captain Callisto : instructions et police reprises, diagramme clavier retiré sur tablette, entrée directe dans le premier niveau après les instructions du portail. Source du hook conservée dans src/pearly-entry.js.
- Tower : écrans HTML de départ et de résultat repris en français, actions WeChat inadaptées retirées, lancement intégré après le chargement.
- Drive Mad : seule intégration distante, à l’URL fournie par l’utilisateur. Aucun code ou fichier WASM/data du jeu n’est ajouté. Ses commandes internes de pause et de son sont conservées. Capture réelle et attribution Martin Magni/Fancade.


## Commandes et aperçus — 13 novembre 2026

- Couche commune input-profile.js et touch-controls.css : tailles calculées selon le tactile réel et l’espace disponible, réglages mémorisés par le portail et transmis uniquement aux jeux locaux de même origine. Touches masquées au clavier.
- Callisto : joystick à diagonales, actions indépendantes avec capture des pointeurs, relâchement à la pause et zone de jeu réservée. Redimensionnement modifié dans le bundle et src/lib/lib.js ; règles inchangées.
- Mario, Cross Road, Block Drop, Sokoban et Snake : grandes commandes tactiles et espace de jeu ajusté ; aucune modification des règles. Les boutons des jeux de réflexion sont également agrandis.
- Drive Mad : mise à l’échelle de l’iframe pour agrandir ses commandes natives sur tactile ; aucune injection dans son moteur et aucun fichier copié.
- 32 nouvelles captures de parties ou de plateaux, recadrage propre à chaque jeu, grille plus aérée et description visible sous les images.


## Callisto, Cross Road et Hill Climb — 14 novembre 2026

- Callisto : adaptateur de joystick limité à une direction cardinale à la fois, axe dominant avec tolérance de 18 % ; le moteur n’est pas changé. Le bouton visuel suit l’axe retenu.
- Cross Road (mashukui, MIT) : ajout de l’état DYING et d’un rendu de mort cartoon, différent pour voiture/eau. Résultat différé de 1,05 s (0,4 s avec préférence de réduction des animations). Commandes tactiles nommées, grand bouton Avancer, tap pour avancer, glissement et maintien ; relâchement garanti à la pause ou annulation du pointeur. Collisions, cartes, vitesses et scores upstream conservés.
- Hill Climb Racing Lite : iframe distante vers gn-math.github.io/html/157-fix2.html, version web de Fingersoft. Aucun fichier exécutable ou de données du jeu copié. Menus, commandes et sauvegardes natifs ; origine externe distincte de celle du portail, fenêtres et navigation de la page principale non autorisées. Capture réelle de la course.
- Lecteur : textes et crédits des jeux externes pilotés par le catalogue, pour conserver les attributions de chaque auteur.


## Accès aux cours — 1er décembre 2026

- Ajout des modules MIT course-store.js, courses.js et courses.css au portail. Aucun moteur de jeu modifié pour cette fonction.
- Les jeux locaux utilisent leur pause commune. Les iframes distantes sont retirées pendant la lecture du cours puis recréées au retour ; leurs menus et sauvegardes restent ceux de leurs auteurs.
- La permission plein écran des iframes est désactivée pour conserver le bouton Cours ; le plein écran du lecteur reste disponible.
- Les packs et pages de cours restent uniquement dans le stockage local du navigateur ; aucun contenu scolaire privé n’est ajouté au dépôt.


## Cours directement accessibles — 1er décembre 2026

À la demande explicite de l’utilisateur, les fichiers de consultation sont désormais partagés publiquement dans public-courses/. Les copies sont optimisées, leurs métadonnées privées et mentions d’établissement retirées ; la licence MIT du portail ne s’applique pas aux documents. Le lecteur charge le catalogue public en priorité et prépare la première page avant le jeu. Aucun changement de moteur de jeu.

## Explorateur et ressources complètes — 2 décembre 2026

- Fenêtre de fichiers par matière, dossiers, navigation par chemin, recherche, icônes et liste. Les contrôles et les aperçus sont adaptés aux écrans tactiles.
- 173 fichiers : exercices, évaluations, corrigés, documents, vidéos, projets mBlock, liens et activités HTML des trois espaces. Les Word/PowerPoint sont téléchargeables avec copie PDF ; les vidéos sont converties pour Safari iPad, sans réécriture des contenus.
- Les deux activités HTML conservent leurs interactions : typographies distantes retirées, politique réseau restrictive et cadre isolé. Codes de campagnes masqués dans la capture PIX publique.
- Aucun moteur de jeu modifié. Le fichier choisi reste préparé pour le bouton Cours pendant la partie.


## v14 — 2 décembre 2026

Sept jeux originaux ajoutés avec leurs versions et auteurs dans SOURCES.json. PolyTrack : fichiers 0.6.3 conservés, bootstrap de réhébergement prévu par Kodub, adaptation du lecteur/pause/stockage/commandes, indexation désactivée et attribution Kodub/CrazyGames ; aucune modification des règles ou des liens natifs. Autres moteurs : chargeurs HTML locaux et assets distants épinglés, sans les scripts publicitaires des pages miroir. La compatibilité de plateforme est écrite pour le portail et n’affiche aucune annonce ; les récompenses publicitaires sont refusées. Aucune restriction de domaine n’est modifiée. La première build Subway San Francisco, incompatible avec ce domaine, n’est pas livrée ; la distribution Zurich existante est utilisée.

Moto X3M : sons OGG transcodés AAC pour Safari iPad, interception de leurs seules URL M4A. Les fichiers de jeu restent sous les droits de MadPuffers. PolyTrack, Level Devil et Short Life : commandes tactiles complémentaires, même moteur de jeu. Drive Mad : huit mondes contenus dans les données originales (Classic 200, Construction, Cyber, Medieval, Monster Trucks, Science, Space, Winter).

Intégration : namespace stable par jeu pour localStorage et IndexedDB, copies locales et export/import JSON. La pause de consultation des fichiers conserve désormais les iframes des nouveaux jeux ; l’ancienne intégration externe garde sa carte afin de retrouver ses données. Aucune prétention de transfert automatique entre origines ni de sauvegarde de la position exacte en milieu de niveau.


## v15 — démarrage et commandes tablette

Ressources locales de Drive Mad 200, Short Life, Subway Surfers, Moto X3M, Stickman Hook et Level Devil, depuis les mêmes commits que v14. `games/shared/asset-sources.json` conserve les URL et empreintes des fichiers amont. Les gros fichiers Unity sont découpés sans changement de contenu puis réassemblés en Blob dans le navigateur. Les chemins CDN dans les scripts et CSS de Moto/Stickman sont remplacés par leurs équivalents locaux. Les polices Moto gardent uniquement le format WOFF effectivement disponible. Six arrière-plans absents des miroirs Stickman concernent des boutons de partage/classement/récompense : ces fonctions sans service correspondant sont masquées.

Subway utilise un seul framework, celui de `4399.z.js` déjà utilisé dans v14, renommé `UnityModule`. Le chargeur Unity est harmonisé avec ce nom, les erreurs sont transmises au portail et les URL WASM locales sont résolues correctement. L’écran initial de date de naissance est conservé. Aucune saisie ni contournement de cet écran n’a été réalisé pendant les essais. La résolution Retina est plafonnée par le paramètre Module.devicePixelRatio.

Les moteurs signalent la fin réelle de leur initialisation au lecteur avant d’autoriser sa pause ; données, gameplay, niveaux et espaces de sauvegarde sont conservés. Commandes ajoutées autour de Level Devil (validation Espace) et Moto X3M (flèches clavier, affichées uniquement dans l’état gameplay). Short Life conserve son cadrage paysage. Le code de ces adaptateurs reste sous MIT ; les droits des jeux restent ceux de leurs auteurs.


## v16 — suppression des commandes en double

Retrait du chargement de touch-controls.js dans les wrappers Level Devil, Moto X3M et PolyTrack, qui possèdent leurs propres commandes mobiles. L’adaptateur Moto devenu inutile est supprimé. Les fichiers des moteurs et leurs commandes natives restent inchangés. Consignes du catalogue et URL de version du lecteur actualisées.


## v17 — Wordle français/anglais, Duo, Quatro et Octo

Les fichiers game-engine.js et word-manager.js de Word Guess Game (Alperen Erbay, commit 72ee514f9654af8ef3089965574f427ceee19bd9, MIT) sont inclus sans changement dans games/wordle/upstream/. Leurs règles d’évaluation sont réutilisées par des sessions à 1, 2, 4 et 8 grilles. L’adaptateur conserve les grilles résolues et modifie uniquement le budget d’essais, le tirage pratique, la persistance et l’orchestration de plusieurs instances. Le mode quotidien upstream n’est pas utilisé.

Nouvelle interface bilingue, claviers natifs au jeu (AZERTY/QWERTY), historique, couleurs accessibles, entraînement sans limite d’essais et sauvegardes par langue. Aucune surcouche touch-controls.js. Les sélections lexicales de cinq lettres et leurs transformations sont documentées dans games/wordle/data/sources.json : français Lexique 3.83, anglais ESDB/SCOWL, fréquences anglaises Hermit Dave / OpenSubtitles. Licences des données conservées séparément de la licence MIT du code.

Aucun moteur, document scolaire ou espace de sauvegarde existant n’est modifié. Catalogue de 44 jeux, nouvelles captures authentiques et liens de version actualisés.

## v18 — Dossier Wordle

Regroupement des quatre variantes sous une seule carte et fenêtre de choix. Navigation Modes dans le lecteur. Aucun moteur, dictionnaire ou espace de sauvegarde modifié.

## v21 — Fruit Drop en bêta

Nouveau jeu indépendant. Matter.js 0.20.0 conservé sans modification, avec sa licence MIT. Mécaniques, interface, sauvegarde et onze illustrations SVG écrites pour Pearly Arcade. Aucun asset propriétaire repris. Indications bêta ajoutées aux trois modes Wordle multiples sans réécriture de leurs moteurs.

## Krillion et Minellion — 6 décembre 2026

Deux éditions indépendantes sans publicité : moteur React/TypeScript MIT de Cubes 2048 (ailingqu/krillion-game), banque générale incluse ; banque Minecraft de songshiqiang/krillion-game-public. Questions et noms en anglais. Aucun compte, SDK publicitaire ou appel aux serveurs des jeux originaux. Les scores de rareté sont éditoriaux et fixes ; les réponses sont une liste de référence, non exhaustive. Les parties et statistiques sont séparées de krillion.io et minellion.io.

Ajouts Pearly : iframe et pause réelle, commandes tactiles natives et boutons de 44–60 px, disposition compacte, deux espaces de sauvegarde avec export/import, sauvegarde périodique du temps restant pour reprendre après rechargement, thème de mine et illustration de pioche originaux. Sources modifiables et script de build dans games/krillion. Notices MIT des dépendances et OFL conservées. Aucune texture Minecraft copiée.
