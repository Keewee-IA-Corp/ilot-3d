# Ilot 3D

Projet I3L, créé par le système multi-agents (DeveloppeurIA).

Une petite île low-poly au milieu de l'océan, à explorer en 3D dans le navigateur : plage de sable, herbe, petite colline, palmiers, rochers et cabane en bois, sous un ciel clair avec une brume à l'horizon et un soleil qui projette des ombres. La mer est animée de légères vagues, et trois moutons se promènent seuls sur l'île.

## Ouvrir le projet

Ouvrez `index.html` dans un navigateur récent (double-clic suffit, aucun serveur nécessaire).

**Une connexion internet est nécessaire** : la bibliothèque 3D Three.js (version 0.170.0) est chargée depuis le CDN jsDelivr. Sans connexion, un message l'indique.

## Pages

- `index.html` : la scène 3D de l'île, en vue d'ensemble ou à pied.

## Comment explorer

- Sans rien toucher, la caméra tourne lentement autour de l'île.
- **Souris** : cliquer-glisser pour tourner autour de l'île, molette pour zoomer.
- **Écran tactile** : glisser un doigt pour tourner, pincer pour zoomer.
- La caméra reste toujours au-dessus de l'eau ; la rotation automatique reprend après quelques secondes sans geste.
- Trois moutons se promènent seuls sur l'herbe et le sable sec, s'arrêtent pour brouter, puis repartent. Ils ne vont jamais dans l'eau.
- Le bouton « Comment explorer » (en haut à droite) affiche ces explications ; son contenu s'adapte au mode (vue d'ensemble ou à pied).

### Se promener à pied

- Le grand bouton « Se promener sur l'île », en bas au centre de l'écran (ou le bouton « Se promener » en haut à droite), vous dépose sur la plage, à hauteur d'yeux, face à l'intérieur de l'île. Le bouton devient « Vue d'ensemble » pour revenir.
- **Ordinateur** : cliquez dans la scène pour commencer, puis bougez la souris pour regarder autour. Marchez avec **ZQSD**, **WASD** ou les **flèches**, sautez avec la **barre Espace**. **Échap** ramène à la vue d'ensemble.
- **Écran tactile** : touchez le bouton « Mode tactile » (en haut, disponible en vue d'ensemble comme à pied) : des boutons apparaissent en bas de l'écran (à maintenir appuyés) pour avancer, reculer et tourner à gauche ou à droite, avec au centre un bouton « Sauter ». Depuis la vue d'ensemble, il vous dépose aussi sur la plage. Touchez de nouveau « Mode tactile » pour masquer ces boutons. Le mode tactile est coupé à chaque ouverture de la page.
- On suit le relief, la cabane et les rochers (ainsi que les troncs de palmiers) barrent la route, et l'on ne peut pas aller dans l'eau au-delà de la plage.
- **Saut** : environ 1 m de haut, on retombe sous l'effet de la gravité puis on reprend la marche sur le relief. Pas de double saut : il faut avoir atterri pour ressauter. En l'air, les obstacles et le bord de la plage bloquent toujours.

## Organisation du code

- `assets/js/scene.js` : moteur de rendu, caméra, ciel, brume, soleil et ombres, boucle d'animation.
- `assets/js/monde.js` : construction de l'île (relief, mer animée, palmiers, rochers, cabane), entièrement en code ; zones où l'on peut marcher (`peutMarcher`) et point de départ de la promenade.
- `assets/js/joueur.js` : la promenade à pied (commandes clavier, souris et tactiles, déplacement, saut, collisions, suivi du relief).
- `assets/js/moutons.js` : les trois moutons (modèle construit en code, promenade autonome : ils choisissent un point proche, y marchent, broutent, puis repartent, sans jamais entrer dans l'eau ni traverser les obstacles).
- `assets/js/main.js` : contrôles de la caméra, passage d'un mode à l'autre et interface.
- `assets/css/style.css` : mise en page plein écran et interface par-dessus la 3D.
