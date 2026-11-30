/* Point d'entrée : assemble la scène, l'île, les contrôles et l'interface. Chargé en dernier.
   Deux modes : « ensemble » (caméra en orbite autour de l'île) et « marche » (à pied, voir joueur.js). */
(function () {
  if (!Scene3D) return; // WebGL indisponible : le message est déjà affiché

  Monde.construire(Scene3D.scene);

  var reduit = Scene3D.reduireMouvements;
  Moutons.creer(Scene3D.scene, reduit);
  var AMPLITUDE_VAGUES = reduit ? 0.12 : 0.35;
  var VITESSE_ROTATION = reduit ? 0.15 : 0.5;   // tour lent (autoRotateSpeed 0.5 ≈ un tour en 2 minutes)
  var REPRISE_APRES = 6;                        // secondes sans geste avant que la rotation reprenne

  var camera = Scene3D.camera;
  var canvas = Scene3D.renderer.domElement;

  // Contrôles « vue d'ensemble » : tourner autour de l'île et zoomer, sans passer sous l'eau.
  var controles = new OrbitControls(camera, canvas);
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

  Joueur.initialiser(camera, canvas);

  var mode = 'ensemble';
  var positionEnsemble = new THREE.Vector3();

  Scene3D.chaqueImage(function (delta, temps) {
    if (mode === 'marche') {
      Joueur.mettreAJour(delta);
    } else {
      if (!enGeste && !controles.autoRotate) {
        calme += delta;
        if (calme >= REPRISE_APRES) controles.autoRotate = true;
      }
      controles.update(delta);
    }
    Monde.animerMer(temps, AMPLITUDE_VAGUES);
    Moutons.mettreAJour(delta); // les moutons se promènent seuls, dans les deux modes
  });

  // --- Interface ---
  var boutonMode = document.getElementById('btn-mode');
  var boutonPromenade = document.getElementById('btn-promenade');
  var bouton = document.getElementById('btn-aide');
  var aide = document.getElementById('aide');
  var aideEnsemble = document.getElementById('aide-ensemble');
  var aideMarche = document.getElementById('aide-marche');
  var pad = document.getElementById('pad');
  var annonce = document.getElementById('annonce');

  var minuterieAnnonce = null;
  function annoncer(texte, duree) {
    clearTimeout(minuterieAnnonce);
    annonce.textContent = texte;
    if (duree) minuterieAnnonce = setTimeout(function () { annonce.textContent = ''; }, duree);
  }

  var hud = document.querySelector('.hud');
  var boutonTactile = document.getElementById('btn-tactile');

  // Mode tactile : coupé au départ (ordinateur comme téléphone), activé uniquement par le bouton « Mode tactile ».
  // Non conservé entre deux visites. L'écran tactile détecté sert seulement à adapter les messages.
  var modeTactile = false;
  var ecranTactile = !!(window.matchMedia && window.matchMedia('(any-pointer: coarse)').matches);

  function fermerAide() {
    aide.hidden = true;
    bouton.setAttribute('aria-expanded', 'false');
  }

  // Le panneau d'aide se place juste sous les boutons du haut, qui peuvent passer sur plusieurs lignes.
  function placerPanneau() {
    document.documentElement.style.setProperty('--bas-hud', Math.ceil(hud.getBoundingClientRect().bottom) + 'px');
  }
  window.addEventListener('resize', placerPanneau);

  function majInterface() {
    var marche = mode === 'marche';
    document.body.classList.toggle('mode-marche', marche);
    document.body.classList.toggle('mode-tactile', modeTactile);
    boutonMode.textContent = marche ? 'Vue d\'ensemble' : 'Se promener';
    boutonTactile.setAttribute('aria-pressed', String(modeTactile));
    boutonPromenade.hidden = marche;
    aideEnsemble.hidden = marche;
    aideMarche.hidden = !marche;
    pad.hidden = !(marche && modeTactile);
    placerPanneau();
  }

  function consigneMarche() {
    if (modeTactile) return 'Vous êtes sur la plage. Maintenez les boutons en bas de l\'écran pour avancer, reculer et tourner ; « Sauter » au centre pour sauter.';
    if (ecranTactile) return 'Vous êtes sur la plage. Touchez « Mode tactile » en haut pour marcher au doigt.';
    return 'Vous êtes sur la plage. Cliquez dans la scène pour regarder avec la souris, puis marchez avec ZQSD, WASD ou les flèches, Espace pour sauter. Échap : vue d\'ensemble.';
  }

  function sePromener() {
    if (mode === 'marche') return;
    positionEnsemble.copy(camera.position);
    controles.enabled = false;
    controles.autoRotate = false;
    mode = 'marche';
    Joueur.entrer();
    majInterface();
    annoncer(consigneMarche(), (modeTactile || ecranTactile) ? 8000 : 0);
  }

  function vueEnsemble() {
    if (mode === 'ensemble') return;
    mode = 'ensemble';
    Joueur.sortir();
    toucherPad.relacherTout();
    camera.position.copy(positionEnsemble);
    controles.enabled = true;
    controles.autoRotate = false;
    calme = 0;
    controles.update();
    majInterface();
    annoncer('Retour à la vue d\'ensemble au-dessus de l\'île.', 5000);
  }

  boutonMode.addEventListener('click', function () {
    if (mode === 'marche') vueEnsemble(); else sePromener();
  });
  // Le grand bouton du bas : le focus passe ensuite au bouton « Vue d'ensemble » (le grand bouton disparaît).
  boutonPromenade.addEventListener('click', function () {
    sePromener();
    boutonMode.focus();
  });

  // Ordinateur : clic dans la scène pour commencer (verrouillage de la souris).
  canvas.addEventListener('click', function (e) {
    if (mode !== 'marche' || e.pointerType === 'touch') return;
    Joueur.verrouiller();
  });
  Joueur.surVerrouillage(function () {
    fermerAide();
    annoncer('Regardez avec la souris, marchez avec ZQSD, WASD ou les flèches, Espace pour sauter. Échap : vue d\'ensemble.', 6000);
  });
  // Échap libère la souris (géré par le navigateur) : on revient alors à la vue d'ensemble.
  Joueur.surLiberation(vueEnsemble);

  // Boutons tactiles : la commande reste active tant que le doigt appuie.
  var toucherPad = (function () {
    var boutons = pad.querySelectorAll('[data-commande]');
    function relacher(b) { Joueur.commander(b.getAttribute('data-commande'), false); b.classList.remove('appuye'); }
    Array.prototype.forEach.call(boutons, function (b) {
      var cmd = b.getAttribute('data-commande');
      b.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        if (b.setPointerCapture) { try { b.setPointerCapture(e.pointerId); } catch (err) { /* sans capture */ } }
        Joueur.commander(cmd, true);
        b.classList.add('appuye');
      });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (type) {
        b.addEventListener(type, function () { relacher(b); });
      });
      b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    });
    return { relacherTout: function () { Array.prototype.forEach.call(boutons, relacher); } };
  })();

  // Bouton « Sauter » : le saut part dès que le doigt touche (comme la barre Espace au clavier).
  // Au clavier (Entrée sur le bouton), l'événement click arrive sans pointerdown : e.detail vaut alors 0.
  var boutonSauter = document.getElementById('btn-sauter');
  boutonSauter.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    Joueur.sauter();
  });
  boutonSauter.addEventListener('click', function (e) {
    if (e.detail === 0) Joueur.sauter();
  });
  boutonSauter.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  // Bouton « Mode tactile » : active ou coupe les boutons de marche à l'écran.
  // Activé depuis la vue d'ensemble, il dépose aussi le visiteur sur la plage (les boutons servent à marcher).
  boutonTactile.addEventListener('click', function () {
    modeTactile = !modeTactile;
    if (!modeTactile) {
      toucherPad.relacherTout();
      majInterface();
      annoncer('Mode tactile désactivé : les boutons de marche sont masqués.', 5000);
    } else if (mode === 'ensemble') {
      sePromener(); // annonce déjà les boutons de marche
    } else {
      majInterface();
      annoncer('Mode tactile activé. ' + consigneMarche().replace('Vous êtes sur la plage. ', ''), 8000);
    }
  });

  // Panneau d'aide « Comment explorer » (son contenu suit le mode en cours)
  bouton.addEventListener('click', function () {
    var ouvert = aide.hidden;
    aide.hidden = !ouvert;
    bouton.setAttribute('aria-expanded', String(ouvert));
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!aide.hidden) {
      fermerAide();
      bouton.focus();
    } else if (mode === 'marche') {
      vueEnsemble(); // à pied sans souris verrouillée (avant le clic, ou au clavier seul)
    }
  });

  majInterface();
  annoncer(ecranTactile
    ? 'Bienvenue sur l\'île ! Glissez pour tourner autour, zoomez, ou touchez « Mode tactile » pour marcher au doigt.'
    : 'Bienvenue sur l\'île ! Glissez pour tourner autour, zoomez, ou touchez « Se promener sur l\'île » pour marcher.', 8000);

  Scene3D.demarrer();
})();
