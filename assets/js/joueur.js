/* Promenade à pied : caméra à hauteur d'yeux qui suit le relief.
   Ordinateur : souris pour regarder (PointerLockControls), ZQSD / WASD / flèches pour marcher.
   Écran tactile : commandes « avancer, reculer, tourner » envoyées par les boutons (voir main.js).
   Ici : uniquement la logique (commandes, déplacement, collisions). L'interface est dans main.js. */
var Joueur = (function () {
  var HAUTEUR_YEUX = 1.6;     // mètres au-dessus du sol
  var RAYON = 0.35;           // « épaisseur » du marcheur pour les collisions
  var VITESSE = 4;            // mètres par seconde
  var VITESSE_ROTATION = 1.8; // radians par seconde (boutons « tourner »)

  var camera = null;
  var canvas = null;
  var regard = null;          // PointerLockControls
  var actif = false;

  // Commandes en cours (vrai tant que la touche ou le bouton est enfoncé)
  var commandes = { avancer: false, reculer: false, gauche: false, droite: false, tournerGauche: false, tournerDroite: false };

  // Touches du clavier → commande. e.key en minuscules : couvre ZQSD (AZERTY), WASD (QWERTY) et les flèches.
  var TOUCHES = {
    z: 'avancer', w: 'avancer', arrowup: 'avancer',
    s: 'reculer', arrowdown: 'reculer',
    q: 'gauche', a: 'gauche', arrowleft: 'gauche',
    d: 'droite', arrowright: 'droite'
  };

  function toutRelacher() {
    for (var k in commandes) commandes[k] = false;
  }

  function surTouche(e, appuye) {
    if (!actif || e.ctrlKey || e.metaKey || e.altKey) return;
    var cmd = TOUCHES[(e.key || '').toLowerCase()];
    if (!cmd) return;
    commandes[cmd] = appuye;
    e.preventDefault();
  }

  function initialiser(cam, element) {
    camera = cam;
    canvas = element;
    // Si l'extension de regard à la souris manque, la marche au clavier et aux boutons fonctionne quand même.
    try {
      regard = new PointerLockControls(camera, element);
      regard.minPolarAngle = 0.2;            // on ne se tord pas le cou à la verticale
      regard.maxPolarAngle = Math.PI - 0.2;
    } catch (e) {
      regard = null;
    }
    document.addEventListener('keydown', function (e) { surTouche(e, true); });
    document.addEventListener('keyup', function (e) { surTouche(e, false); });
    window.addEventListener('blur', toutRelacher);
  }

  // Place le marcheur sur la plage, à hauteur d'yeux, tourné vers l'intérieur de l'île.
  function entrer() {
    var depart = Monde.pointDeDepart();
    camera.rotation.order = 'YXZ';          // lacet (y) puis tangage (x), comme PointerLockControls
    camera.rotation.set(-0.05, depart.cap, 0);
    camera.position.set(depart.x, Monde.hauteurSol(depart.x, depart.z) + HAUTEUR_YEUX, depart.z);
    toutRelacher();
    actif = true;
  }

  function sortir() {
    actif = false;
    toutRelacher();
    if (regard && regard.isLocked) regard.unlock();
  }

  // Verrouille la souris (doit être appelé pendant un clic). Sans effet si le navigateur refuse.
  function verrouiller() {
    if (!actif || !regard || regard.isLocked) return;
    try {
      var p = canvas.requestPointerLock();
      if (p && p.catch) p.catch(function () {});
    } catch (e) { /* verrouillage indisponible : on garde le clavier */ }
  }

  function commander(nom, appuye) {
    if (nom in commandes) commandes[nom] = !!appuye;
  }

  // Appelée à chaque image. Aucune création d'objet ici.
  function mettreAJour(delta) {
    if (!actif) return;
    var tour = (commandes.tournerGauche ? 1 : 0) - (commandes.tournerDroite ? 1 : 0);
    if (tour) camera.rotation.y += tour * VITESSE_ROTATION * delta;

    var x = camera.position.x, z = camera.position.z;
    var av = (commandes.avancer ? 1 : 0) - (commandes.reculer ? 1 : 0);
    var lat = (commandes.droite ? 1 : 0) - (commandes.gauche ? 1 : 0);
    if (av || lat) {
      var cap = camera.rotation.y;
      var sin = Math.sin(cap), cos = Math.cos(cap);
      var pas = VITESSE * delta / Math.sqrt(av * av + lat * lat); // même vitesse en diagonale
      var dx = (-sin * av + cos * lat) * pas;
      var dz = (-cos * av - sin * lat) * pas;
      // Si le pas est bloqué, on essaie de glisser le long de l'obstacle (un axe à la fois).
      if (Monde.peutMarcher(x + dx, z + dz, RAYON)) { x += dx; z += dz; }
      else if (Monde.peutMarcher(x + dx, z, RAYON)) { x += dx; }
      else if (Monde.peutMarcher(x, z + dz, RAYON)) { z += dz; }
      camera.position.x = x;
      camera.position.z = z;
    }
    camera.position.y = Monde.hauteurSol(x, z) + HAUTEUR_YEUX; // on suit le relief
  }

  return {
    initialiser: initialiser,
    entrer: entrer,
    sortir: sortir,
    verrouiller: verrouiller,
    commander: commander,
    mettreAJour: mettreAJour,
    estVerrouille: function () { return !!(regard && regard.isLocked); },
    surVerrouillage: function (fn) { if (regard) regard.addEventListener('lock', fn); },
    surLiberation: function (fn) { if (regard) regard.addEventListener('unlock', fn); }
  };
})();
