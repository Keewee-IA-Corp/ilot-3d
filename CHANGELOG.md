# Journal des modifications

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
