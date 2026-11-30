# Journal des modifications

## I3L-20261130-152634 — Ajouter trois moutons qui se promènent seuls sur l'île

- Nouveau fichier `assets/js/moutons.js` : trois moutons low-poly construits en code (corps laineux, tête sombre avec toupet et oreilles, quatre pattes), qui projettent leur ombre.
- Promenade autonome : chaque mouton choisit un point à quelques mètres, se tourne vers lui, y marche (vitesse basée sur le temps écoulé), broute quelques secondes tête baissée, puis repart. Les départs sont décalés pour qu'ils ne bougent pas tous en même temps.
- Les moutons suivent le relief et restent sur la terre ferme : chaque pas est vérifié avant d'être fait ; au bord de la plage (sable sec, nettement au-dessus de l'eau), devant un rocher, un palmier, la cabane ou un autre mouton, ils s'arrêtent et choisissent une autre direction.
- Ils se promènent en vue d'ensemble comme à pied. Avec `prefers-reduced-motion`, ils se déplacent toujours mais sans balancement des pattes.
- Description de la scène (`aria-label`), panneau « Comment explorer » et README mis à jour. Scripts passés en version `?v=5`.

## I3L-20261130-145631 — Faire sauter le promeneur

- À pied, la barre Espace fait sauter le promeneur : impulsion vers le haut puis retombée sous l'effet de la gravité (environ 1 m de haut, un peu plus d'une demi-seconde en l'air), calculée avec le temps écoulé.
- Animation de saut : montée et descente de la caméra, puis légère flexion des genoux à l'atterrissage (supprimée si l'on demande moins d'animations, `prefers-reduced-motion`).
- Pas de double saut : tant que le promeneur est en l'air, Espace et le bouton « Sauter » sont sans effet ; la répétition automatique de la touche maintenue est ignorée.
- À l'atterrissage, la marche reprend normalement et la caméra suit de nouveau le relief.
- En l'air, les mêmes collisions qu'à pied s'appliquent : on ne traverse ni la cabane, ni les rochers, ni les troncs de palmiers, et l'on ne peut pas sauter dans l'eau au-delà de la plage.
- Mode tactile : nouveau bouton rond « Sauter » au centre de la croix de marche (déclenche le saut dès le contact du doigt, ou avec Entrée au clavier).
- Panneau « Comment explorer », messages d'accueil de la promenade et README mis à jour. Feuille de style et scripts passés en version `?v=4`.

## I3L-20261130-145041 — Ajouter un bouton d'activation du mode tactile

- Nouveau bouton « Mode tactile » en haut de l'écran, visible en vue d'ensemble comme à pied, avec son état indiqué par `aria-pressed` (couleurs inversées quand il est activé).
- Le mode tactile est coupé au démarrage (ordinateur comme téléphone) et n'est plus activé automatiquement au premier contact du doigt : seul ce bouton affiche les boutons de marche (avancer, reculer, tourner). Le réglage n'est pas conservé entre deux visites.
- Activé depuis la vue d'ensemble, il dépose le visiteur sur la plage avec les boutons de marche ; activé à pied, il les affiche ; un nouvel appui les masque (et relâche toute commande en cours). Chaque changement est annoncé dans la zone `aria-live`.
- Messages d'accueil et panneau « Comment explorer » mis à jour ; sur écran tactile, ils invitent à toucher « Mode tactile ».
- Le panneau d'aide se place sous les boutons du haut quelle que soit la largeur d'écran (hauteur mesurée), boutons du haut un peu plus étroits sous 430 px.
- Feuille de style et scripts passés en version `?v=3`.

## I3L-20261128-232514-2 — Se promener à pied sur l'île (correction)

- Retour de validation « aucun bouton Se promener » : ajout d'un grand bouton bien visible « Se promener sur l'île », en bas au centre de l'écran en vue d'ensemble (il disparaît à pied et revient au retour). Le petit bouton « Se promener / Vue d'ensemble » du haut reste disponible.
- Le message d'accueil et le panneau « Comment explorer » indiquent ce bouton.
- Feuille de style et scripts chargés avec un numéro de version (`?v=2`) pour que le navigateur ne garde pas une ancienne version en cache, qui pouvait rendre le bouton inactif.
- `joueur.js` : si l'extension de regard à la souris ne se charge pas, la marche au clavier et aux boutons tactiles fonctionne quand même.

## I3L-20261128-232514-2 — Se promener à pied sur l'île

- Nouveau bouton « Se promener » (devient « Vue d'ensemble ») : le visiteur est déposé sur la plage, à 1,60 m au-dessus du sol, tourné vers l'intérieur de l'île.
- Nouveau fichier `assets/js/joueur.js` : marche à la première personne avec `PointerLockControls` (importé dans l'amorce) ; clic dans la scène pour commencer, souris pour regarder, ZQSD / WASD / flèches pour marcher (vitesse basée sur le temps écoulé), Échap pour revenir à la vue d'ensemble.
- Écran tactile : croix de boutons en bas de l'écran (avancer, reculer, tourner à gauche, tourner à droite), à maintenir appuyés.
- `monde.js` : la caméra suit le relief ; collisions avec la cabane (boîte orientée), les rochers et les troncs de palmiers (cercles) ; interdiction de marcher sous le niveau de la plage sèche (pas d'entrée dans l'eau). Glissement le long des obstacles.
- Panneau « Comment explorer » : contenu différent selon le mode, avec les commandes de la marche quand on est à pied.
- La position de la caméra en vue d'ensemble est retrouvée au retour.

## I3L-20261128-232514 — Afficher la scène de l'île en vue d'ensemble

- Création de la page `index.html` avec la scène 3D plein écran (Three.js 0.170.0 depuis jsDelivr) et les messages de secours (WebGL indisponible, pas d'internet).
- Île low-poly générée en code : plage de sable sur le bord, herbe au centre, petite colline, côte irrégulière, une couleur par facette.
- Mer bleue animée de légères vagues, fond marin sous l'eau.
- Décor : six palmiers, des rochers (InstancedMesh) et une petite cabane en bois.
- Ciel clair en dégradé, brume à l'horizon, soleil visible qui projette des ombres.
- Caméra en orbite : rotation automatique lente, glisser pour tourner, molette / pincement pour zoomer, limites pour ne jamais passer sous l'eau ; la rotation reprend après 6 secondes sans geste.
- Panneau « Comment explorer » dépliable (bouton avec `aria-expanded`, fermeture avec Échap).
- Prise en compte de `prefers-reduced-motion` (rotation et vagues ralenties).
- README : description, ouverture, commandes, organisation du code.
