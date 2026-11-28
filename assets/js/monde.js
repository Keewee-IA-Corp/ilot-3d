/* Construction de l'île, entièrement en code (aucun modèle ni texture téléchargé).
   Le niveau de la mer est à y = 0. */
var Monde = (function () {
  // Palette low-poly du projet
  var COULEURS = {
    sable: 0xf0d595, sableMouille: 0xcdb27a, herbe: 0x7cc35e, herbeSombre: 0x5ea24f,
    mer: 0x2f9fd8, fond: 0xbfa877, tronc: 0x9a6b3f, palme: 0x3f9a45, noix: 0x6b4423,
    rocher: 0x8e8c96, bois: 0xb9814a, boisSombre: 0x7a4f2b, toit: 0xc0533a, vitre: 0xa8dcef
  };
  var RAYON_ILE = 20;

  // Un matériau partagé par couleur
  var materiaux = {};
  function mat(nom) {
    if (!materiaux[nom]) materiaux[nom] = new THREE.MeshStandardMaterial({ color: COULEURS[nom], flatShading: true });
    return materiaux[nom];
  }

  function lisse(a, b, t) {
    var x = Math.min(1, Math.max(0, (t - a) / (b - a)));
    return x * x * (3 - 2 * x);
  }

  // Rayon du rivage selon l'angle : une côte irrégulière plutôt qu'un cercle parfait.
  function rayonRivage(angle) {
    return RAYON_ILE + Math.sin(angle * 3) * 1.6 + Math.cos(angle * 5 + 1) * 0.9;
  }

  // Hauteur du sol en (x, z) : sert au relief ET pour poser les objets.
  // Fond marin (-2.5) → plage (≈ 0.6) → plateau d'herbe (≈ 1.5) → colline (≈ 7).
  function hauteurSol(x, z) {
    var r = Math.sqrt(x * x + z * z);
    var t = (rayonRivage(Math.atan2(z, x)) - r) / RAYON_ILE; // 1 au centre, 0 au rivage, négatif en mer
    var plage = lisse(-0.12, 0.08, t);
    var plateau = lisse(0.12, 0.35, t);
    var h = -2.5 + plage * 3.1 + plateau * 0.9;
    h += Math.sin(x * 0.5) * Math.cos(z * 0.4) * 0.25 * plateau;          // petites bosses dans l'herbe
    var dx = x - 4, dz = z + 3;
    h += 5.5 * Math.exp(-(dx * dx + dz * dz) / 30);                        // la petite colline
    return h;
  }

  // Point sur l'île à un angle donné ; t = 0 au rivage, t = 0.15 sur la plage, t > 0.3 dans l'herbe.
  function pointSurIle(angle, t) {
    var r = rayonRivage(angle) - t * RAYON_ILE;
    return [Math.cos(angle) * r, Math.sin(angle) * r];
  }

  function couleurTerrain(h) {
    if (h < -0.2) return COULEURS.sableMouille;
    if (h < 1.05) return COULEURS.sable;
    if (h < 3) return COULEURS.herbe;
    return COULEURS.herbeSombre;
  }

  // Terrain : plan subdivisé déformé, une couleur par facette (style low-poly).
  function creerIle(scene) {
    var taille = 56;
    var geo = new THREE.PlaneGeometry(taille, taille, 56, 56);
    geo.rotateX(-Math.PI / 2);
    var pos = geo.attributes.position;
    for (var i = 0; i < pos.count; i++) pos.setY(i, hauteurSol(pos.getX(i), pos.getZ(i)));
    geo = geo.toNonIndexed();
    pos = geo.attributes.position;
    var couleurs = new Float32Array(pos.count * 3);
    var c = new THREE.Color();
    for (var f = 0; f < pos.count; f += 3) {
      var hMoy = (pos.getY(f) + pos.getY(f + 1) + pos.getY(f + 2)) / 3;
      c.setHex(couleurTerrain(hMoy));
      for (var k = 0; k < 3; k++) {
        couleurs[(f + k) * 3] = c.r;
        couleurs[(f + k) * 3 + 1] = c.g;
        couleurs[(f + k) * 3 + 2] = c.b;
      }
    }
    geo.setAttribute('color', new THREE.BufferAttribute(couleurs, 3));
    geo.computeVertexNormals();
    var ile = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true }));
    ile.receiveShadow = true;
    ile.castShadow = true;
    scene.add(ile);

    // Grand fond marin sous toute la mer, pour ne jamais voir le vide à travers l'eau.
    var fondGeo = new THREE.PlaneGeometry(500, 500, 1, 1);
    fondGeo.rotateX(-Math.PI / 2);
    var fond = new THREE.Mesh(fondGeo, mat('fond'));
    fond.position.y = -2.6;
    scene.add(fond);
  }

  // Mer : plan subdivisé dont les sommets ondulent doucement (voir animerMer).
  var mer = null, merBaseX = null, merBaseZ = null;
  function creerMer(scene) {
    var geo = new THREE.PlaneGeometry(400, 400, 80, 80);
    geo.rotateX(-Math.PI / 2);
    var pos = geo.attributes.position;
    merBaseX = new Float32Array(pos.count);
    merBaseZ = new Float32Array(pos.count);
    for (var i = 0; i < pos.count; i++) { merBaseX[i] = pos.getX(i); merBaseZ[i] = pos.getZ(i); }
    var materiau = new THREE.MeshStandardMaterial({
      color: COULEURS.mer, flatShading: true, transparent: true, opacity: 0.85, roughness: 0.35, metalness: 0.1
    });
    mer = new THREE.Mesh(geo, materiau);
    mer.receiveShadow = true;
    scene.add(mer);
  }

  // Légères vagues : deux sinus croisés. Aucune création d'objet ici (appelé à chaque image).
  // Avec flatShading, les normales sont recalculées par le GPU : inutile de les mettre à jour.
  function animerMer(temps, amplitude) {
    if (!mer) return;
    var pos = mer.geometry.attributes.position;
    for (var i = 0; i < pos.count; i++) {
      var x = merBaseX[i], z = merBaseZ[i];
      pos.setY(i, (Math.sin(x * 0.28 + temps * 1.1) * 0.6 + Math.cos(z * 0.23 + temps * 0.8) * 0.4) * amplitude);
    }
    pos.needsUpdate = true;
  }

  // Palmier : tronc courbé en segments + palmes retombantes + noix de coco.
  var palmierGeos = null;
  function creerPalmier(scene, x, z, rotation, echelle) {
    if (!palmierGeos) {
      var palme = new THREE.BoxGeometry(0.55, 0.06, 2.4);
      palme.translate(0, 0, 1.2);
      palme.rotateX(0.45); // la pointe retombe vers le bas
      palmierGeos = {
        segment: new THREE.CylinderGeometry(0.16, 0.22, 0.62, 6),
        palme: palme,
        noix: new THREE.IcosahedronGeometry(0.17, 0)
      };
    }
    var palmier = new THREE.Group();
    var nb = 6, sommetX = 0, sommetY = 0;
    for (var i = 0; i < nb; i++) {
      var seg = new THREE.Mesh(palmierGeos.segment, mat('tronc'));
      sommetX = i * i * 0.035;
      sommetY = 0.3 + i * 0.56;
      seg.position.set(sommetX, sommetY, 0);
      seg.rotation.z = -i * 0.07;
      seg.castShadow = true;
      palmier.add(seg);
    }
    var tete = new THREE.Group();
    tete.position.set(sommetX + 0.05, sommetY + 0.3, 0);
    for (var p = 0; p < 7; p++) {
      var feuille = new THREE.Mesh(palmierGeos.palme, mat('palme'));
      feuille.rotation.y = p * (Math.PI * 2 / 7);
      feuille.castShadow = true;
      tete.add(feuille);
    }
    for (var n = 0; n < 3; n++) {
      var noix = new THREE.Mesh(palmierGeos.noix, mat('noix'));
      noix.position.set(Math.cos(n * 2.1) * 0.22, -0.2, Math.sin(n * 2.1) * 0.22);
      noix.castShadow = true;
      tete.add(noix);
    }
    palmier.add(tete);
    palmier.position.set(x, hauteurSol(x, z) - 0.1, z);
    palmier.rotation.y = rotation;
    palmier.scale.setScalar(echelle);
    scene.add(palmier);
    obstacles.push([x, z, 0.3 * echelle]);
    return palmier;
  }

  // --- Zones où l'on ne peut pas marcher (promenade à pied) ---
  // Cercles [x, z, rayon] pour les rochers et les troncs de palmiers, boîtes orientées pour les cabanes.
  var obstacles = [];
  var cabanes = [];
  var NIVEAU_MARCHE_MIN = 0.25; // sous cette hauteur de sol, c'est le sable mouillé puis l'eau : interdit

  // Vrai si un marcheur de rayon donné peut se tenir en (x, z) : sur la terre ferme, hors des obstacles.
  function peutMarcher(x, z, rayon) {
    if (hauteurSol(x, z) < NIVEAU_MARCHE_MIN) return false;
    for (var i = 0; i < obstacles.length; i++) {
      var o = obstacles[i];
      var dx = x - o[0], dz = z - o[1], r = o[2] + rayon;
      if (dx * dx + dz * dz < r * r) return false;
    }
    for (var c = 0; c < cabanes.length; c++) {
      var cab = cabanes[c];
      var ex = x - cab.x, ez = z - cab.z;
      // Passage dans le repère de la cabane (rotation inverse autour de y)
      var lx = ex * cab.cos - ez * cab.sin;
      var lz = ex * cab.sin + ez * cab.cos;
      if (Math.abs(lx) < cab.demiX + rayon && Math.abs(lz) < cab.demiZ + rayon) return false;
    }
    return true;
  }

  // Point de départ de la promenade : sur la plage, regard tourné vers le centre de l'île.
  function pointDeDepart() {
    for (var k = 0; k < 24; k++) {
      var a = k * (Math.PI * 2 / 24);
      var pt = pointSurIle(a, 0.12);
      if (peutMarcher(pt[0], pt[1], 0.8)) return { x: pt[0], z: pt[1], cap: Math.atan2(pt[0], pt[1]) };
    }
    return { x: 0, z: 10, cap: 0 };
  }

  // Rochers répétés : un seul InstancedMesh, tailles et rotations variées mais déterministes.
  function creerRochers(scene, liste) {
    var geo = new THREE.DodecahedronGeometry(1, 0);
    var rochers = new THREE.InstancedMesh(geo, mat('rocher'), liste.length);
    rochers.castShadow = true;
    rochers.receiveShadow = true;
    var m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
    var e = new THREE.Euler();
    liste.forEach(function (r, i) {
      var taille = r[2];
      p.set(r[0], hauteurSol(r[0], r[1]) + taille * 0.25, r[1]);
      e.set(i * 0.7, i * 1.3, i * 0.4);
      q.setFromEuler(e);
      s.set(taille * (1 + (i % 3) * 0.2), taille * 0.75, taille);
      m.compose(p, q, s);
      rochers.setMatrixAt(i, m);
      obstacles.push([r[0], r[1], Math.max(s.x, s.z)]);
    });
    scene.add(rochers);
  }

  // Petite cabane en bois : plancher, murs, toit à deux pans, porte, fenêtre.
  function creerCabane(scene, x, z, rotation) {
    var cabane = new THREE.Group();
    var plancher = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.8, 3.6), mat('boisSombre'));
    plancher.position.y = 0;
    var murs = new THREE.Mesh(new THREE.BoxGeometry(4, 2.4, 3.2), mat('bois'));
    murs.position.y = 1.6;
    // Prisme triangulaire (cylindre à 3 côtés) couché le long de x, pointe vers le haut.
    var toitGeo = new THREE.CylinderGeometry(2.1, 2.1, 4.6, 3);
    toitGeo.rotateZ(Math.PI / 2);
    toitGeo.rotateX(-Math.PI / 2);
    var toit = new THREE.Mesh(toitGeo, mat('toit'));
    toit.scale.y = 0.6;
    toit.position.y = 2.8 + 2.1 * 0.5 * 0.6;
    var porte = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.6, 0.1), mat('boisSombre'));
    porte.position.set(-0.8, 1.2, 1.62);
    var fenetre = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.1), mat('vitre'));
    fenetre.position.set(0.9, 1.7, 1.62);
    [plancher, murs, toit, porte, fenetre].forEach(function (o) {
      o.castShadow = true;
      o.receiveShadow = true;
      cabane.add(o);
    });
    cabane.position.set(x, hauteurSol(x, z), z);
    cabane.rotation.y = rotation || 0;
    scene.add(cabane);
    // Emprise au sol : le plancher (4.4 × 3.6) plus un peu de marge pour le débord du toit.
    cabanes.push({ x: x, z: z, cos: Math.cos(cabane.rotation.y), sin: Math.sin(cabane.rotation.y), demiX: 2.35, demiZ: 1.95 });
    return cabane;
  }

  function construire(scene) {
    creerIle(scene);
    creerMer(scene);

    // Quelques palmiers sur la plage, tournés vers la mer.
    var anglesPalmiers = [0.3, 1.2, 1.9, 3.4, 4.3, 5.2];
    anglesPalmiers.forEach(function (a, i) {
      var pt = pointSurIle(a, 0.17 + (i % 2) * 0.05);
      creerPalmier(scene, pt[0], pt[1], -a, 0.9 + (i % 3) * 0.12);
    });

    // Rochers : au bord de l'eau, sur la plage et au pied de la colline. [x, z, taille]
    var rochers = [];
    [0.8, 2.6, 3.0, 4.8, 5.8].forEach(function (a, i) {
      var pt = pointSurIle(a, -0.01 + (i % 2) * 0.04);
      rochers.push([pt[0], pt[1], 0.9 + (i % 3) * 0.35]);
    });
    rochers.push([9, -1, 0.8], [7.5, -7, 1.1], [1, -8, 0.7], [-2, 2, 0.5]);
    creerRochers(scene, rochers);

    // La cabane, sur l'herbe, porte tournée vers le large.
    creerCabane(scene, -7, 5, -0.6);
  }

  return {
    construire: construire, animerMer: animerMer, hauteurSol: hauteurSol,
    peutMarcher: peutMarcher, pointDeDepart: pointDeDepart, COULEURS: COULEURS
  };
})();
