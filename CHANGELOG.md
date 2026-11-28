# Journal des modifications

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
