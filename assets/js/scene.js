/* Mise en place technique de la 3D : renderer, caméra, ciel, brume, soleil, redimensionnement, boucle.
   Script classique : THREE est global (rangé dans window par l'amorce de index.html). */
var Scene3D = (function () {
  var canvas = document.getElementById('scene');

  // WebGL indisponible : message de secours et arrêt.
  var gl = null;
  try { gl = canvas.getContext('webgl2') || canvas.getContext('webgl'); } catch (e) { gl = null; }
  if (!gl) {
    var err = document.getElementById('erreur');
    err.textContent = 'Votre navigateur ou votre appareil ne permet pas d\'afficher la 3D (WebGL indisponible).';
    err.hidden = false;
    return null;
  }

  var CIEL_HAUT = '#6fbbe8';
  var CIEL_HORIZON = '#d8eef8';

  var renderer = new THREE.WebGLRenderer({ canvas: canvas, context: gl, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  var scene = new THREE.Scene();

  // Ciel clair : dégradé dessiné dans un canvas (aucune image téléchargée).
  var toile = document.createElement('canvas');
  toile.width = 2;
  toile.height = 256;
  var ctx = toile.getContext('2d');
  var degrade = ctx.createLinearGradient(0, 0, 0, 256);
  degrade.addColorStop(0, CIEL_HAUT);
  degrade.addColorStop(0.75, CIEL_HORIZON);
  degrade.addColorStop(1, CIEL_HORIZON);
  ctx.fillStyle = degrade;
  ctx.fillRect(0, 0, 2, 256);
  var texCiel = new THREE.CanvasTexture(toile);
  texCiel.colorSpace = THREE.SRGBColorSpace;
  scene.background = texCiel;

  // Brume à l'horizon : même teinte que le bas du ciel, elle cache le bord de la mer.
  scene.fog = new THREE.Fog(CIEL_HORIZON, 55, 175);

  var camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 500);
  camera.position.set(32, 18, 32);

  // Lumière d'ambiance ciel/mer + soleil qui projette les ombres (une seule lumière à ombres).
  scene.add(new THREE.HemisphereLight(0xeaf6ff, 0x3f7f9a, 1.1));
  var soleil = new THREE.DirectionalLight(0xfff0d0, 2.4);
  soleil.position.set(25, 35, 15);
  soleil.castShadow = true;
  soleil.shadow.mapSize.set(1024, 1024);
  var zone = 28; // demi-taille de l'île couverte par les ombres
  soleil.shadow.camera.left = -zone;
  soleil.shadow.camera.right = zone;
  soleil.shadow.camera.top = zone;
  soleil.shadow.camera.bottom = -zone;
  soleil.shadow.camera.near = 1;
  soleil.shadow.camera.far = 100;
  soleil.shadow.bias = -0.0005;
  scene.add(soleil);

  // Disque du soleil visible dans le ciel, dans la direction de la lumière.
  var disque = new THREE.Mesh(
    new THREE.SphereGeometry(9, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xfff6c8, fog: false })
  );
  disque.position.copy(soleil.position).normalize().multiplyScalar(300);
  scene.add(disque);

  // Redimensionnement : caméra et renderer suivent la fenêtre.
  window.addEventListener('resize', function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Boucle d'animation : chaque fonction enregistrée reçoit delta (secondes écoulées) et le temps total.
  var clock = new THREE.Clock();
  var miseAJour = [];
  var enPause = false;
  function boucle() {
    var delta = Math.min(clock.getDelta(), 0.1); // évite un saut après un onglet resté caché
    if (!enPause && !document.hidden) {
      for (var i = 0; i < miseAJour.length; i++) miseAJour[i](delta, clock.elapsedTime);
      renderer.render(scene, camera);
    }
    requestAnimationFrame(boucle);
  }

  var reduireMouvements = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return {
    renderer: renderer,
    scene: scene,
    camera: camera,
    soleil: soleil,
    reduireMouvements: reduireMouvements,
    chaqueImage: function (fn) { miseAJour.push(fn); },
    pause: function (oui) { enPause = !!oui; },
    demarrer: function () { requestAnimationFrame(boucle); }
  };
})();
