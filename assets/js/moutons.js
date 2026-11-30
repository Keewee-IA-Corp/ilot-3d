/* Les trois moutons de l'île : construits en code, ils se promènent seuls.
   Chaque mouton choisit un point proche sur la terre ferme, s'y rend en marchant, broute un moment, puis repart.
   Ils restent sur l'herbe ou le sable sec : jamais dans l'eau, ni dans les rochers, les palmiers ou la cabane. */
var Moutons = (function () {
  var COULEURS = { laine: 0xf4f1ea, tete: 0x3b3330, pattes: 0x2e2724 };

  var NOMBRE = 3;
  var RAYON = 0.7;               // emprise au sol d'un mouton (pour les collisions)
  var NIVEAU_MIN = 0.5;          // hauteur de sol minimale : plus haut que la limite du promeneur, pour rester sur le sable sec
  var VITESSE = 0.9;             // mètres par seconde
  var VITESSE_ROTATION = 2.2;    // radians par seconde
  var ECART_MIN = 1.6;           // distance minimale entre deux moutons
  var PAUSE_MIN = 2, PAUSE_MAX = 6; // secondes passées à brouter entre deux promenades

  // Départs proposés (vérifiés au lancement ; si l'un est occupé, on cherche une place libre à côté).
  var DEPARTS = [[2, 8], [-4, -6], [10, 4]];

  var moutons = [];
  var geos = null, mats = null;
  var animer = true;

  function preparerRessources() {
    var patte = new THREE.CylinderGeometry(0.07, 0.06, 0.5, 5);
    patte.translate(0, -0.25, 0); // pivot en haut de la patte, pour la faire balancer
    var corps = new THREE.IcosahedronGeometry(0.55, 1);
    corps.scale(1, 0.82, 1.3);
    geos = {
      corps: corps,
      toupet: new THREE.IcosahedronGeometry(0.2, 0),
      tete: new THREE.BoxGeometry(0.3, 0.34, 0.44),
      oreille: new THREE.BoxGeometry(0.2, 0.05, 0.09),
      patte: patte
    };
    mats = {
      laine: new THREE.MeshStandardMaterial({ color: COULEURS.laine, flatShading: true }),
      tete: new THREE.MeshStandardMaterial({ color: COULEURS.tete, flatShading: true }),
      pattes: new THREE.MeshStandardMaterial({ color: COULEURS.pattes, flatShading: true })
    };
  }

  function maille(geo, materiau) {
    var m = new THREE.Mesh(geo, materiau);
    m.castShadow = true;
    return m;
  }

  // Un mouton : corps laineux, tête sombre avec toupet et oreilles, quatre pattes. Il regarde vers +z.
  function creerModele() {
    var groupe = new THREE.Group();

    var corps = maille(geos.corps, mats.laine);
    corps.position.y = 0.78;
    groupe.add(corps);

    var cou = new THREE.Group(); // pivot de la tête : on l'abaisse pour brouter
    cou.position.set(0, 0.95, 0.62);
    var tete = maille(geos.tete, mats.tete);
    tete.position.set(0, 0, 0.2);
    var toupet = maille(geos.toupet, mats.laine);
    toupet.position.set(0, 0.17, 0.08);
    var oreilleG = maille(geos.oreille, mats.tete);
    oreilleG.position.set(0.2, 0.07, 0.05);
    oreilleG.rotation.z = -0.4;
    var oreilleD = maille(geos.oreille, mats.tete);
    oreilleD.position.set(-0.2, 0.07, 0.05);
    oreilleD.rotation.z = 0.4;
    cou.add(tete, toupet, oreilleG, oreilleD);
    groupe.add(cou);

    var pattes = [];
    [[0.28, 0.42], [-0.28, 0.42], [0.28, -0.42], [-0.28, -0.42]].forEach(function (p) {
      var patte = maille(geos.patte, mats.pattes);
      patte.position.set(p[0], 0.52, p[1]);
      groupe.add(patte);
      pattes.push(patte);
    });

    return { groupe: groupe, corps: corps, cou: cou, pattes: pattes };
  }

  // Vrai si un mouton peut se tenir en (x, z) : terre ferme bien au-dessus de l'eau, hors des obstacles,
  // et pas trop près d'un autre mouton (sauf lui-même).
  function placeLibre(x, z, lui) {
    if (Monde.hauteurSol(x, z) < NIVEAU_MIN) return false;
    if (!Monde.peutMarcher(x, z, RAYON)) return false;
    for (var i = 0; i < moutons.length; i++) {
      var autre = moutons[i];
      if (autre === lui) continue;
      var dx = x - autre.x, dz = z - autre.z;
      if (dx * dx + dz * dz < ECART_MIN * ECART_MIN) return false;
    }
    return true;
  }

  function hasard(min, max) { return min + Math.random() * (max - min); }

  // Choisit une destination à quelques mètres, sur une place libre. Faux si rien trouvé (on réessaiera).
  function choisirDestination(m) {
    for (var essai = 0; essai < 20; essai++) {
      var a = Math.random() * Math.PI * 2;
      var d = hasard(3, 9);
      var x = m.x + Math.cos(a) * d, z = m.z + Math.sin(a) * d;
      if (placeLibre(x, z, m)) {
        m.cibleX = x;
        m.cibleZ = z;
        m.etat = 'marche';
        return true;
      }
    }
    return false;
  }

  function brouter(m) {
    m.etat = 'broute';
    m.attente = hasard(PAUSE_MIN, PAUSE_MAX);
  }

  // Écart d'angle ramené entre -π et π
  function ecartAngle(a, b) {
    var d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function creer(scene, reduireMouvements) {
    animer = !reduireMouvements;
    preparerRessources();
    for (var i = 0; i < NOMBRE; i++) {
      var depart = DEPARTS[i % DEPARTS.length];
      var x = depart[0], z = depart[1];
      // Si le point prévu n'est pas libre, on cherche autour en spirale.
      for (var k = 0; k < 60 && !placeLibre(x, z, null); k++) {
        var a = k * 2.4, r = 1 + k * 0.25;
        x = depart[0] + Math.cos(a) * r;
        z = depart[1] + Math.sin(a) * r;
      }
      var modele = creerModele();
      var m = {
        modele: modele, x: x, z: z,
        cap: hasard(0, Math.PI * 2),
        cibleX: x, cibleZ: z,
        etat: 'broute', attente: hasard(0.5, 2.5), // départs décalés pour qu'ils ne bougent pas tous ensemble
        pas: hasard(0, Math.PI * 2)
      };
      modele.groupe.position.set(x, Monde.hauteurSol(x, z), z);
      modele.groupe.rotation.y = m.cap;
      scene.add(modele.groupe);
      moutons.push(m);
    }
  }

  // Appelée à chaque image. Aucune création d'objet ici.
  function mettreAJour(delta) {
    for (var i = 0; i < moutons.length; i++) {
      var m = moutons[i];
      var mod = m.modele;
      var enMarche = false;

      if (m.etat === 'broute') {
        m.attente -= delta;
        if (m.attente <= 0 && !choisirDestination(m)) brouter(m);
      } else {
        var dx = m.cibleX - m.x, dz = m.cibleZ - m.z;
        var dist = Math.sqrt(dx * dx + dz * dz);
        if (dist < 0.3) {
          brouter(m);
        } else {
          // Se tourner vers la destination, puis avancer quand on lui fait à peu près face.
          var voulu = Math.atan2(dx, dz);
          var ecart = ecartAngle(voulu, m.cap);
          var tour = VITESSE_ROTATION * delta;
          m.cap += Math.max(-tour, Math.min(tour, ecart));
          if (Math.abs(ecart) < 0.8) {
            var avance = Math.min(VITESSE * delta, dist);
            var nx = m.x + Math.sin(m.cap) * avance;
            var nz = m.z + Math.cos(m.cap) * avance;
            if (placeLibre(nx, nz, m)) {
              m.x = nx;
              m.z = nz;
              enMarche = true;
            } else {
              // Bord de la plage, obstacle ou autre mouton devant : on s'arrête et on choisira ailleurs.
              brouter(m);
              m.attente = hasard(0.5, 1.5);
            }
          }
        }
      }

      mod.groupe.position.set(m.x, Monde.hauteurSol(m.x, m.z), m.z);
      mod.groupe.rotation.y = m.cap;

      // Petite animation : pattes qui balancent en marchant, tête baissée pour brouter.
      if (animer) {
        if (enMarche) m.pas += delta * 9;
        var balancement = enMarche ? Math.sin(m.pas) * 0.45 : 0;
        mod.pattes[0].rotation.x = balancement;
        mod.pattes[3].rotation.x = balancement;
        mod.pattes[1].rotation.x = -balancement;
        mod.pattes[2].rotation.x = -balancement;
        mod.corps.position.y = 0.78 + (enMarche ? Math.abs(Math.sin(m.pas)) * 0.04 : 0);
      }
      var teteVoulue = m.etat === 'broute' ? 0.75 : 0;
      mod.cou.rotation.x += (teteVoulue - mod.cou.rotation.x) * Math.min(1, delta * 3);
    }
  }

  return { creer: creer, mettreAJour: mettreAJour, NOMBRE: NOMBRE };
})();
