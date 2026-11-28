/* Point d'entrée : assemble la scène, l'île, les contrôles et l'interface. Chargé en dernier. */
(function () {
  if (!Scene3D) return; // WebGL indisponible : le message est déjà affiché

  Monde.construire(Scene3D.scene);

  var reduit = Scene3D.reduireMouvements;
  var AMPLITUDE_VAGUES = reduit ? 0.12 : 0.35;
  var VITESSE_ROTATION = reduit ? 0.15 : 0.5;   // tour lent (autoRotateSpeed 0.5 ≈ un tour en 2 minutes)
  var REPRISE_APRES = 6;                        // secondes sans geste avant que la rotation reprenne

  // Contrôles « vue d'ensemble » : tourner autour de l'île et zoomer, sans passer sous l'eau.
  var controles = new OrbitControls(Scene3D.camera, Scene3D.renderer.domElement);
  controles.target.set(0, 1.5, 0);
  controles.enableDamping = true;
  controles.enablePan = false;            // la cible reste au centre de l'île, au-dessus de l'eau
  controles.minDistance = 12;
  controles.maxDistance = 75;
  controles.minPolarAngle = Math.PI * 0.12;
  controles.maxPolarAngle = Math.PI * 0.44; // la caméra reste au-dessus de l'horizon : jamais sous l'eau
  controles.autoRotate = true;
  controles.autoRotateSpeed = VITESSE_ROTATION;

  // Pendant un geste, la rotation automatique s'arrête ; elle reprend après quelques secondes de calme.
  var enGeste = false;
  var calme = 0;
  controles.addEventListener('start', function () {
    enGeste = true;
    controles.autoRotate = false;
  });
  controles.addEventListener('end', function () {
    enGeste = false;
    calme = 0;
  });

  Scene3D.chaqueImage(function (delta, temps) {
    if (!enGeste && !controles.autoRotate) {
      calme += delta;
      if (calme >= REPRISE_APRES) controles.autoRotate = true;
    }
    controles.update(delta);
    Monde.animerMer(temps, AMPLITUDE_VAGUES);
  });

  // Panneau d'aide « Comment explorer »
  var bouton = document.getElementById('btn-aide');
  var aide = document.getElementById('aide');
  bouton.addEventListener('click', function () {
    var ouvert = aide.hidden;
    aide.hidden = !ouvert;
    bouton.setAttribute('aria-expanded', String(ouvert));
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !aide.hidden) {
      aide.hidden = true;
      bouton.setAttribute('aria-expanded', 'false');
      bouton.focus();
    }
  });

  var annonce = document.getElementById('annonce');
  annonce.textContent = 'Bienvenue sur l\'île ! Glissez pour tourner autour, pincez ou utilisez la molette pour zoomer.';
  setTimeout(function () { annonce.textContent = ''; }, 8000);

  Scene3D.demarrer();
})();
