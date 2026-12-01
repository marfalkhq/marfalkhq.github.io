/* ============================================================
   MARFALK — Cairo Drive  (prototype 0.2)
   A small 3D open-world playground for the browser.
   Everything here is generated in code: no external assets.
   ============================================================ */
(function () {
  'use strict';

  var THREE = window.THREE;
  var errBox = document.getElementById('loadErr');
  if (!THREE) {
    if (errBox) errBox.textContent = 'محرك الجرافيكس مش اتحمّل. جرّب تحديث الصفحة.';
    return;
  }

  /* ---------------- helpers ---------------- */
  var clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var damp = function (a, b, l, dt) { return lerp(a, b, 1 - Math.exp(-l * dt)); };
  var rand = function (a, b) { return a + Math.random() * (b - a); };
  var randInt = function (a, b) { return Math.floor(a + Math.random() * (b - a + 1)); };
  var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var TAU = Math.PI * 2;

  var IS_TOUCH = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;

  /* ---------------- world constants ---------------- */
  var CITY = 200, HALF = 100;
  var ROADS = [-80, -40, 0, 40, 80];
  var ROAD_W = 12;
  var EYE = 1.7;

  /* ---------------- renderer / scene ---------------- */
  var canvas = document.getElementById('c');
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: !IS_TOUCH, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, IS_TOUCH ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  if (renderer.outputEncoding !== undefined) renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.shadowMap.enabled = !IS_TOUCH;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe9c89b);
  scene.fog = new THREE.Fog(0xe9c89b, 95, 275);

  var camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.3, 700);
  camera.position.set(0, 8, 14);

  /* sky dome */
  (function sky() {
    var geo = new THREE.SphereGeometry(420, 24, 12);
    var mat = new THREE.ShaderMaterial({
      uniforms: {
        cTop: { value: new THREE.Color(0x27507e) },
        cMid: { value: new THREE.Color(0xe9c89b) },
        cBot: { value: new THREE.Color(0xf7dfb6) }
      },
      vertexShader: 'varying vec3 vW; void main(){ vec4 wp = modelMatrix * vec4(position,1.0); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }',
      fragmentShader: 'uniform vec3 cTop; uniform vec3 cMid; uniform vec3 cBot; varying vec3 vW;' +
        'void main(){ float h = normalize(vW).y; float t = clamp(h*1.35+0.06, 0.0, 1.0);' +
        'vec3 c = mix(cBot, cMid, smoothstep(0.0,0.34,t)); c = mix(c, cTop, smoothstep(0.30,0.95,t));' +
        'gl_FragColor = vec4(c,1.0); }',
      side: THREE.BackSide, depthWrite: false
    });
    var m = new THREE.Mesh(geo, mat);
    m.frustumCulled = false;
    scene.add(m);
  })();

  /* low sun disc */
  (function sunDisc() {
    var S = 128, cv = document.createElement('canvas');
    cv.width = cv.height = S;
    var g = cv.getContext('2d');
    var grad = g.createRadialGradient(S / 2, S / 2, 4, S / 2, S / 2, S / 2);
    grad.addColorStop(0, 'rgba(255,244,214,1)');
    grad.addColorStop(0.35, 'rgba(255,226,164,0.95)');
    grad.addColorStop(1, 'rgba(255,214,140,0)');
    g.fillStyle = grad; g.fillRect(0, 0, S, S);
    var tex = new THREE.CanvasTexture(cv);
    var spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false }));
    spr.scale.set(150, 150, 1);
    spr.position.set(230, 150, 150);
    scene.add(spr);
  })();

  /* lights */
  var hemi = new THREE.HemisphereLight(0xffe6c0, 0x8a6b4a, 0.95);
  scene.add(hemi);
  var sun = new THREE.DirectionalLight(0xffe0b0, 1.55);
  sun.position.set(70, 110, 45);
  sun.castShadow = !IS_TOUCH;
  if (sun.castShadow) {
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    var sc = sun.shadow.camera;
    sc.left = -70; sc.right = 70; sc.top = 70; sc.bottom = -70; sc.near = 10; sc.far = 320;
    sun.shadow.bias = -0.0006;
  }
  scene.add(sun);
  scene.add(sun.target);
  var fill = new THREE.DirectionalLight(0x88a8d8, 0.35);
  fill.position.set(-60, 40, -70);
  scene.add(fill);

  /* ---------------- procedural textures ---------------- */
  function makeGroundTexture() {
    var S = 2048;
    var cv = document.createElement('canvas');
    cv.width = cv.height = S;
    var g = cv.getContext('2d');
    var px = S / CITY;
    var w2p = function (v) { return (v + HALF) * px; };

    // sand base
    g.fillStyle = '#cdae86';
    g.fillRect(0, 0, S, S);
    for (var i = 0; i < 2600; i++) {
      g.fillStyle = 'rgba(' + randInt(160, 225) + ',' + randInt(140, 195) + ',' + randInt(100, 155) + ',0.10)';
      g.fillRect(Math.random() * S, Math.random() * S, rand(8, 52), rand(8, 52));
    }

    // city blocks (paving)
    g.fillStyle = '#b9a084';
    var blocks = [-60, -20, 20, 60];
    for (var bi = 0; bi < blocks.length; bi++) {
      for (var bj = 0; bj < blocks.length; bj++) {
        var cx = blocks[bi], cz = blocks[bj];
        var half = (ROAD_W / 2) + 1.2;
        g.fillRect(w2p(cx - 20 + half), w2p(cz - 20 + half), (40 - half * 2) * px, (40 - half * 2) * px);
      }
    }
    // pavement speckle
    for (var k = 0; k < 4000; k++) {
      g.fillStyle = 'rgba(255,255,255,0.035)';
      g.fillRect(Math.random() * S, Math.random() * S, 3, 3);
    }

    // roads
    g.fillStyle = '#3b3a40';
    for (var r = 0; r < ROADS.length; r++) {
      var c = w2p(ROADS[r]);
      var wpx = ROAD_W * px;
      g.fillRect(c - wpx / 2, 0, wpx, S);   // vertical road
      g.fillRect(0, c - wpx / 2, S, wpx);   // horizontal road
    }
    // road grain
    for (var m = 0; m < 7000; m++) {
      g.fillStyle = 'rgba(255,255,255,0.03)';
      g.fillRect(Math.random() * S, Math.random() * S, 2, 2);
    }
    // sidewalks / kerbs
    g.strokeStyle = '#d9c6a8';
    g.lineWidth = 3;
    for (var r2 = 0; r2 < ROADS.length; r2++) {
      var cc = w2p(ROADS[r2]);
      var wp = ROAD_W * px;
      g.beginPath(); g.moveTo(cc - wp / 2 - 1, 0); g.lineTo(cc - wp / 2 - 1, S); g.stroke();
      g.beginPath(); g.moveTo(cc + wp / 2 + 1, 0); g.lineTo(cc + wp / 2 + 1, S); g.stroke();
      g.beginPath(); g.moveTo(0, cc - wp / 2 - 1); g.lineTo(S, cc - wp / 2 - 1); g.stroke();
      g.beginPath(); g.moveTo(0, cc + wp / 2 + 1); g.lineTo(S, cc + wp / 2 + 1); g.stroke();
    }
    // lane dashes
    g.strokeStyle = 'rgba(240,224,180,0.85)';
    g.lineWidth = 3;
    g.setLineDash([26, 22]);
    for (var r3 = 0; r3 < ROADS.length; r3++) {
      var d = w2p(ROADS[r3]);
      g.beginPath(); g.moveTo(d, 0); g.lineTo(d, S); g.stroke();
      g.beginPath(); g.moveTo(0, d); g.lineTo(S, d); g.stroke();
    }
    g.setLineDash([]);

    var tex = new THREE.CanvasTexture(cv);
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    if (THREE.sRGBEncoding !== undefined) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeWindowTexture(variant) {
    var S = 256, cv = document.createElement('canvas');
    cv.width = cv.height = S;
    var g = cv.getContext('2d');
    var base = ['#efe0c6', '#e6d3b4', '#dcc7a4', '#f2e6d0', '#d9c09a', '#e9d9bd'][variant % 6];
    g.fillStyle = base; g.fillRect(0, 0, S, S);
    // subtle facade band per floor
    for (var s = 0; s < S; s += 64) {
      g.fillStyle = 'rgba(0,0,0,0.045)';
      g.fillRect(0, s, S, 2);
      g.fillStyle = 'rgba(255,255,255,0.10)';
      g.fillRect(0, s + 2, S, 1);
    }

    var cols = 6, rows = 6, ww = S / cols, wh = S / rows;
    for (var y = 0; y < rows; y++) {
      for (var x = 0; x < cols; x++) {
        var px = x * ww, py = y * wh;
        var pad = 4;
        var lit = Math.random() < 0.16;
        // window frame
        g.fillStyle = 'rgba(120,96,70,0.55)';
        g.fillRect(px + pad - 1, py + pad - 1, ww - pad * 2 + 2, wh - pad * 2 + 2);
        g.fillStyle = lit ? 'rgba(255,213,138,0.95)' : (Math.random() < 0.5 ? 'rgba(48,58,72,0.9)' : 'rgba(72,86,102,0.85)');
        g.fillRect(px + pad, py + pad, ww - pad * 2, wh - pad * 2);
        // shutter half
        if (Math.random() < 0.35) {
          g.fillStyle = 'rgba(150,120,88,0.75)';
          g.fillRect(px + pad, py + pad, (ww - pad * 2) * 0.45, wh - pad * 2);
        }
        // balcony rail
        g.fillStyle = 'rgba(90,72,54,0.35)';
        g.fillRect(px, py + wh - 3, ww, 3);
      }
    }
    var t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (THREE.sRGBEncoding !== undefined) t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    return t;
  }

  function makeSignTexture(title, sub, bg, fg) {
    var W = 512, H = 256, cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    g.fillStyle = bg || '#161318'; g.fillRect(0, 0, W, H);
    g.strokeStyle = fg || '#f0c27b'; g.lineWidth = 8; g.strokeRect(10, 10, W - 20, H - 20);
    g.fillStyle = fg || '#f0c27b';
    g.textAlign = 'center';
    g.font = 'bold 58px "Segoe UI", Tahoma, sans-serif';
    g.fillText(title, W / 2, 118);
    g.font = '34px "Segoe UI", Tahoma, sans-serif';
    g.fillStyle = 'rgba(247,239,226,0.82)';
    g.fillText(sub, W / 2, 178);
    var t = new THREE.CanvasTexture(cv);
    if (THREE.sRGBEncoding !== undefined) t.encoding = THREE.sRGBEncoding;
    return t;
  }

  /* ---------------- ground ---------------- */
  var groundTex = makeGroundTexture();
  var ground = new THREE.Mesh(
    new THREE.PlaneGeometry(CITY, CITY),
    new THREE.MeshLambertMaterial({ map: groundTex })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = !IS_TOUCH;
  scene.add(ground);

  // outer desert apron
  var apron = new THREE.Mesh(
    new THREE.PlaneGeometry(900, 900),
    new THREE.MeshLambertMaterial({ color: 0xc9a97f })
  );
  apron.rotation.x = -Math.PI / 2;
  apron.position.y = -0.05;
  scene.add(apron);

  // the Nile on the south edge
  (function nile() {
    var water = new THREE.Mesh(
      new THREE.PlaneGeometry(620, 130),
      new THREE.MeshLambertMaterial({ color: 0x2e6f86, transparent: true, opacity: 0.94 })
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, 0.06, -HALF - 78);
    scene.add(water);

    // corniche strip
    var walk = new THREE.Mesh(
      new THREE.BoxGeometry(CITY + 40, 0.5, 16),
      new THREE.MeshLambertMaterial({ color: 0xd8c5a5 })
    );
    walk.position.set(0, 0.2, -HALF - 6);
    walk.receiveShadow = !IS_TOUCH;
    scene.add(walk);

    // railing posts
    var railMat = new THREE.MeshLambertMaterial({ color: 0x8d7a5f });
    for (var i = -10; i <= 10; i++) {
      var post = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.1, 0.5), railMat);
      post.position.set(i * 9, 0.75, -HALF - 13);
      scene.add(post);
    }

    // feluccas
    for (var f = 0; f < 3; f++) {
      var boat = new THREE.Group();
      var hull = new THREE.Mesh(new THREE.BoxGeometry(7, 1.1, 2.4), new THREE.MeshLambertMaterial({ color: 0x8a5a34 }));
      hull.position.y = 0.3;
      var sail = new THREE.Mesh(new THREE.ConeGeometry(2.2, 6, 4), new THREE.MeshLambertMaterial({ color: 0xf3ead6 }));
      sail.position.set(0.6, 3.6, 0);
      sail.rotation.y = Math.PI / 4;
      boat.add(hull); boat.add(sail);
      boat.position.set(rand(-120, 120), 0.1, -HALF - rand(50, 105));
      boat.rotation.y = rand(0, TAU);
      scene.add(boat);
    }
  })();

  /* ---------------- world content ---------------- */
  var colliders = [];   // {minX,maxX,minZ,maxZ}
  var winTex = [0, 1, 2, 3, 4, 5].map(makeWindowTexture);
  var facadeColors = [0xf0dcc0, 0xe4c9a4, 0xd6b992, 0xece3d4, 0xc96f4a, 0x4f8a8b, 0xead3b2, 0xcbb18c, 0xa87a4f, 0xf3e2c8, 0x8a9aa5, 0xc9a882];
  var facadeMats = facadeColors.map(function (c, i) {
    return new THREE.MeshLambertMaterial({ color: c, map: winTex[i % winTex.length] });
  });
  var roofMat = new THREE.MeshLambertMaterial({ color: 0xb9a184 });

  var awningColors = [0xc4453f, 0x2f8f83, 0xd99a3a, 0x3f6fa8, 0x9a4f8a, 0x5c8f3f];

  function addAwning(x, y, z, w, d, toward) {
    var mat = new THREE.MeshLambertMaterial({ color: pick(awningColors) });
    var geo = toward === 'x' ? new THREE.BoxGeometry(1.6, 0.18, d * 0.9) : new THREE.BoxGeometry(w * 0.9, 0.18, 1.6);
    var a = new THREE.Mesh(geo, mat);
    a.position.set(x, y, z);
    a.rotation.z = toward === 'x' ? 0 : 0;
    a.castShadow = !IS_TOUCH;
    scene.add(a);
  }

  /* Egyptian street-level shop signs */
  var SHOPS = [
    ['كشري التحرير', 'أكل مصري أصيل', '#7a1f1f', '#ffd9a1'],
    ['قهوة البلد', 'شاي · قهوة · معسل', '#21402f', '#f0e0c0'],
    ['صيدلية الشفاء', '', '#1f5f4f', '#d0f0e0'],
    ['سوبر ماركت النور', '', '#1f3f6f', '#cfe0ff'],
    ['عصير قصب', 'طازة كل يوم', '#3f6f1f', '#e0ffd0'],
    ['موبايل ستور', 'شرائح · اكسسوار', '#3f1f5f', '#e8d0ff'],
    ['فرن بلدي', 'عيش ساخن', '#6f4f1f', '#ffe8c0'],
    ['فول وطعمية', 'الفطار الشرعي', '#5f3f1f', '#ffe0b0'],
    ['حلواني العمدة', 'حلويات شرقية', '#5f1f3f', '#ffd0e0'],
    ['كوافير النجوم', '', '#1f3f5f', '#d0e8ff'],
    ['مغسلة', 'غسيل وكوي', '#2f5f5f', '#d0f0f0'],
    ['اتيليه أزياء', '', '#5f2f2f', '#ffd8d0']
  ];
  function addShopSign(x, z, w, d, bcx, bcz) {
    var s = pick(SHOPS);
    var tex = makeSignTexture(s[0], s[1], s[2], s[3]);
    var sign = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.5), new THREE.MeshLambertMaterial({ map: tex }));
    var dx = x - bcx, dz = z - bcz;
    if (Math.abs(dx) > Math.abs(dz)) {
      var sx = dx > 0 ? 1 : -1;
      sign.position.set(x + sx * (w / 2 + 0.12), 5.4, z);
      sign.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    } else {
      var sz = dz > 0 ? 1 : -1;
      sign.position.set(x, 5.4, z + sz * (d / 2 + 0.12));
      sign.rotation.y = sz > 0 ? 0 : Math.PI;
    }
    scene.add(sign);
  }

  function addBuilding(x, z, w, d, h, matIndex, bcx, bcz) {
    var geo = new THREE.BoxGeometry(w, h, d);
    // scale UVs so windows tile at a constant world size
    var uv = geo.attributes.uv;
    for (var i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * Math.max(1, Math.round(w / 2.8)), uv.getY(i) * Math.max(1, Math.round(h / 2.8)));
    }
    uv.needsUpdate = true;
    var mesh = new THREE.Mesh(geo, facadeMats[matIndex % facadeMats.length]);
    mesh.position.set(x, h / 2, z);
    mesh.castShadow = !IS_TOUCH;
    mesh.receiveShadow = !IS_TOUCH;
    scene.add(mesh);

    // roof slab
    var roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.6, d + 0.5), roofMat);
    roof.position.set(x, h + 0.3, z);
    scene.add(roof);

    // roof clutter (water tank / ac box)
    if (Math.random() < 0.6) {
      var box = new THREE.Mesh(new THREE.BoxGeometry(rand(1, 2.2), rand(0.8, 1.6), rand(1, 2)),
        new THREE.MeshLambertMaterial({ color: 0x9aa0a6 }));
      box.position.set(x + rand(-w / 3, w / 3), h + 1.1, z + rand(-d / 3, d / 3));
      scene.add(box);
    }
    // satellite dish (very Cairo)
    if (Math.random() < 0.45) {
      var dpx = x + rand(-w / 3, w / 3), dpz = z + rand(-d / 3, d / 3);
      var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.0, 6), roofMat);
      pole.position.set(dpx, h + 1.0, dpz); scene.add(pole);
      var dish = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8, 0, TAU, 0, Math.PI / 3),
        new THREE.MeshLambertMaterial({ color: 0xd0d4d8, side: THREE.DoubleSide }));
      dish.rotation.x = Math.PI * 0.75; dish.rotation.z = rand(0, TAU);
      dish.position.set(dpx, h + 1.55, dpz); scene.add(dish);
    }
    // unfinished top floor with exposed rebar (classic Egyptian skyline)
    if (Math.random() < 0.22 && h > 9 && h < 30) {
      var uh = rand(1.4, 2.2);
      var ub = new THREE.Mesh(new THREE.BoxGeometry(w * 0.85, uh, d * 0.85),
        new THREE.MeshLambertMaterial({ color: 0xb0583a }));
      ub.position.set(x, h + 0.6 + uh / 2, z); scene.add(ub);
      for (var rb = 0; rb < 4; rb++) {
        var rebar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, rand(0.7, 1.2), 5),
          new THREE.MeshLambertMaterial({ color: 0x5a4a3a }));
        rebar.position.set(x + (rb % 2 ? 1 : -1) * w * 0.32, h + 0.6 + uh + 0.45, z + (rb < 2 ? 1 : -1) * d * 0.32);
        scene.add(rebar);
      }
    }
    colliders.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });

    // street-level awnings on the side facing the block edge
    if (h < 30) {
      var dx = x - bcx, dz = z - bcz;
      if (Math.abs(dx) > Math.abs(dz)) {
        var sx = dx > 0 ? 1 : -1;
        addAwning(x + sx * (w / 2 + 0.9), 2.7, z, w, d, 'x');
        if (Math.random() < 0.5) addAwning(x + sx * (w / 2 + 0.9), 4.1, z + rand(-d / 4, d / 4), w, d * 0.5, 'x');
      } else {
        var sz = dz > 0 ? 1 : -1;
        addAwning(x, 2.7, z + sz * (d / 2 + 0.9), w, d, 'z');
        if (Math.random() < 0.5) addAwning(x + rand(-w / 4, w / 4), 4.1, z + sz * (d / 2 + 0.9), w * 0.5, d, 'z');
      }
      if (Math.random() < 0.62) addShopSign(x, z, w, d, bcx, bcz);
    }
    return mesh;
  }

  var BLOCKS = [-60, -20, 20, 60];
  var reserved = { '60,-60': 'mosque', '-60,60': 'tower', '20,20': 'plaza' };

  BLOCKS.forEach(function (bx) {
    BLOCKS.forEach(function (bz) {
      var key = bx + ',' + bz;
      if (reserved[key]) return;
      var lots = [[-7, -7], [7, -7], [-7, 7], [7, 7]];
      lots.forEach(function (l) {
        if (Math.random() < 0.14) return; // gap / courtyard
        var w = rand(8, 11.5), d = rand(8, 11.5), h = rand(7, 26);
        if (Math.random() < 0.16) h = rand(26, 40);
        addBuilding(bx + l[0] + rand(-0.8, 0.8), bz + l[1] + rand(-0.8, 0.8), w, d, h, randInt(0, 7), bx, bz);
      });
    });
  });

  /* mosque */
  (function mosque() {
    var g = new THREE.Group();
    var stone = new THREE.MeshLambertMaterial({ color: 0xf0e4cc });
    var base = new THREE.Mesh(new THREE.BoxGeometry(20, 9, 20), stone);
    base.position.y = 4.5; base.castShadow = !IS_TOUCH; g.add(base);
    var dome = new THREE.Mesh(new THREE.SphereGeometry(7, 20, 12, 0, TAU, 0, Math.PI / 2),
      new THREE.MeshLambertMaterial({ color: 0xd9b45c }));
    dome.position.y = 9; dome.castShadow = !IS_TOUCH; g.add(dome);
    for (var i = 0; i < 2; i++) {
      var min = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.7, 26, 12), stone);
      min.position.set(i ? 9 : -9, 13, 9);
      g.add(min);
      var cap = new THREE.Mesh(new THREE.ConeGeometry(2, 4, 12), new THREE.MeshLambertMaterial({ color: 0xd9b45c }));
      cap.position.set(i ? 9 : -9, 28, 9);
      g.add(cap);
    }
    g.position.set(60, 0, -60);
    scene.add(g);
    colliders.push({ minX: 48, maxX: 72, minZ: -72, maxZ: -48 });
  })();

  /* cairo-ish tower */
  (function tower() {
    var g = new THREE.Group();
    var body = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 5.2, 44, 16),
      new THREE.MeshLambertMaterial({ color: 0xe7d6b8 }));
    body.position.y = 22; body.castShadow = !IS_TOUCH; g.add(body);
    var deck = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 3, 16),
      new THREE.MeshLambertMaterial({ color: 0xd8b978 }));
    deck.position.y = 42; g.add(deck);
    var top = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 3, 12, 12),
      new THREE.MeshLambertMaterial({ color: 0xe7d6b8 }));
    top.position.y = 50; g.add(top);
    var mast = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 14, 6),
      new THREE.MeshLambertMaterial({ color: 0x9a9a9a }));
    mast.position.y = 62; g.add(mast);
    g.position.set(-60, 0, 60);
    scene.add(g);
    colliders.push({ minX: -68, maxX: -52, minZ: 52, maxZ: 68 });
  })();

  /* small plaza with fountains */
  (function plaza() {
    var ring = new THREE.Mesh(new THREE.TorusGeometry(7, 0.6, 8, 32),
      new THREE.MeshLambertMaterial({ color: 0xd8c5a5 }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(20, 0.4, 20); scene.add(ring);
    var water = new THREE.Mesh(new THREE.CircleGeometry(6.4, 24),
      new THREE.MeshLambertMaterial({ color: 0x4a90a4 }));
    water.rotation.x = -Math.PI / 2; water.position.set(20, 0.35, 20); scene.add(water);
    var jet = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.9, 4, 10, 1, true),
      new THREE.MeshLambertMaterial({ color: 0xbfe3ef, transparent: true, opacity: 0.6 }));
    jet.position.set(20, 2.2, 20); scene.add(jet);
    colliders.push({ minX: 13, maxX: 27, minZ: 13, maxZ: 27 });
  })();

  /* billboards */
  (function billboards() {
    var specs = [
      { t: 'MARFALK', s: 'ألعاب · مواقع · تطبيقات', x: -20, z: -95, ry: 0 },
      { t: 'قاهرة درايف', s: 'نموذج تجريبي', x: 45, z: -20, ry: Math.PI / 2 },
      { t: 'MARFALK', s: 'ذكاء اصطناعي وأتمتة', x: -95, z: 20, ry: -Math.PI / 2 }
    ];
    specs.forEach(function (s) {
      var g = new THREE.Group();
      var mat = new THREE.MeshLambertMaterial({ map: makeSignTexture(s.t, s.s) });
      var front = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), mat);
      front.position.set(0, 9, 0.06);
      g.add(front);
      var back = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), mat);
      back.position.set(0, 9, -0.06);
      back.rotation.y = Math.PI;
      g.add(back);
      var slab = new THREE.Mesh(new THREE.BoxGeometry(16.4, 8.4, 0.12),
        new THREE.MeshLambertMaterial({ color: 0x2a2530 }));
      slab.position.y = 9;
      g.add(slab);
      var legMat = new THREE.MeshLambertMaterial({ color: 0x55505a });
      [-6, 6].forEach(function (lx) {
        var leg = new THREE.Mesh(new THREE.BoxGeometry(0.6, 9, 0.6), legMat);
        leg.position.set(lx, 4.5, 0); g.add(leg);
      });
      g.position.set(s.x, 0, s.z);
      g.rotation.y = s.ry;
      scene.add(g);
    });
  })();

  /* palms + street props */
  (function palms() {
    var trunkMat = new THREE.MeshLambertMaterial({ color: 0x8a6b45 });
    var leafMat = new THREE.MeshLambertMaterial({ color: 0x3f7d43, side: THREE.DoubleSide });
    var leafMat2 = new THREE.MeshLambertMaterial({ color: 0x4c9450, side: THREE.DoubleSide });
    var trunkGeo = new THREE.CylinderGeometry(0.22, 0.42, 7.5, 7);
    var frondGeo = new THREE.ConeGeometry(0.55, 3.4, 4);
    frondGeo.translate(0, 1.5, 0);

    function makePalm() {
      var g = new THREE.Group();
      var tr = new THREE.Mesh(trunkGeo, trunkMat);
      tr.position.y = 3.75;
      tr.rotation.z = rand(-0.05, 0.05);
      tr.castShadow = !IS_TOUCH;
      g.add(tr);
      var head = new THREE.Group();
      head.position.y = 7.5;
      var n = 7;
      for (var i = 0; i < n; i++) {
        var f = new THREE.Mesh(frondGeo, i % 2 ? leafMat : leafMat2);
        var ang = (i / n) * TAU;
        f.rotation.set(0, ang, 1.15);
        f.scale.set(1, 1, 0.28);
        head.add(f);
      }
      var center = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), leafMat);
      center.position.y = 0.2;
      head.add(center);
      head.rotation.y = rand(0, TAU);
      g.add(head);
      return g;
    }

    for (var i = 0; i < ROADS.length; i++) {
      for (var j = -85; j <= 85; j += 21) {
        if (Math.random() < 0.42) continue;
        var side = Math.random() < 0.5 ? -1 : 1;
        var along = ROADS[i] + side * (ROAD_W / 2 + 2.6);
        var g = makePalm();
        if (Math.random() < 0.5) g.position.set(along, 0, j);
        else g.position.set(j, 0, along);
        scene.add(g);
      }
    }

    // palms along the corniche
    for (var k = -90; k <= 90; k += 15) {
      var cp = makePalm();
      cp.position.set(k, 0.45, -HALF - 6);
      scene.add(cp);
    }
  })();

  /* ---------------- actors ---------------- */
  function makeCar(color) {
    var g = new THREE.Group();
    var bodyMat = new THREE.MeshLambertMaterial({ color: color });
    var body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.75, 4.1), bodyMat);
    body.position.y = 0.72; body.castShadow = !IS_TOUCH; g.add(body);
    var cabin = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.68, 2),
      new THREE.MeshLambertMaterial({ color: 0x2b3440 }));
    cabin.position.set(0, 1.35, -0.1); g.add(cabin);
    var wheelMat = new THREE.MeshLambertMaterial({ color: 0x1a1a1c });
    var wg = new THREE.CylinderGeometry(0.36, 0.36, 0.3, 10);
    [[-0.95, 1.3], [0.95, 1.3], [-0.95, -1.3], [0.95, -1.3]].forEach(function (p) {
      var w = new THREE.Mesh(wg, wheelMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(p[0], 0.36, p[1]);
      g.add(w);
    });
    return g;
  }

  function makeMicrobus() {
    var g = new THREE.Group();
    var body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.5, 4.6), new THREE.MeshLambertMaterial({ color: 0xf0ece2 }));
    body.position.y = 1.15; body.castShadow = !IS_TOUCH; g.add(body);
    var band = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.55, 3.4), new THREE.MeshLambertMaterial({ color: 0x2a3542 }));
    band.position.set(0, 1.45, -0.2); g.add(band);
    var stripe = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.16, 4.62), new THREE.MeshLambertMaterial({ color: 0x3a6ea5 }));
    stripe.position.y = 0.85; g.add(stripe);
    var wg = new THREE.CylinderGeometry(0.34, 0.34, 0.3, 10);
    var wm = new THREE.MeshLambertMaterial({ color: 0x24262b });
    [[-0.85, 1.5], [0.85, 1.5], [-0.85, -1.5], [0.85, -1.5]].forEach(function (p) {
      var wl = new THREE.Mesh(wg, wm); wl.rotation.z = Math.PI / 2; wl.position.set(p[0], 0.34, p[1]); g.add(wl);
    });
    return g;
  }

  function makeTukTuk() {
    var g = new THREE.Group();
    var bodyMat = new THREE.MeshLambertMaterial({ color: 0x2fb3a3 });
    var dark = new THREE.MeshLambertMaterial({ color: 0x1f2b2e });
    var trim = new THREE.MeshLambertMaterial({ color: 0xf0c27b });

    var body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.0, 2.9), bodyMat);
    body.position.y = 0.95; body.castShadow = !IS_TOUCH; g.add(body);

    var cabin = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.0, 1.5), bodyMat);
    cabin.position.set(0, 1.85, 0.35); g.add(cabin);

    var roof = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.16, 2.2), dark);
    roof.position.set(0, 2.42, -0.35); g.add(roof);
    // canopy posts
    [-0.7, 0.7].forEach(function (px) {
      var post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.05, 6), dark);
      post.position.set(px, 1.95, -1.3); g.add(post);
    });

    var wind = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.75, 0.08),
      new THREE.MeshLambertMaterial({ color: 0x9fd6e0, transparent: true, opacity: 0.65 }));
    wind.position.set(0, 1.9, 0.42); g.add(wind);

    // back seat / cargo
    var cargo = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.6, 1.0), dark);
    cargo.position.set(0, 1.55, -1.25); g.add(cargo);

    // stripe
    var stripe = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.14, 2.9), trim);
    stripe.position.y = 1.28; g.add(stripe);

    // driver (visible while driving)
    var driver = new THREE.Group();
    var dTorso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.5, 4, 8), new THREE.MeshLambertMaterial({ color: 0x2c3550 }));
    dTorso.position.y = 1.75; driver.add(dTorso);
    var dHead = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshLambertMaterial({ color: 0xc98d63 }));
    dHead.position.y = 2.18; driver.add(dHead);
    driver.position.set(0, 0, 0.35);
    g.add(driver);

    var wheelMat = new THREE.MeshLambertMaterial({ color: 0x17171a });
    var wheels = [];
    var wg = new THREE.CylinderGeometry(0.42, 0.42, 0.26, 12);
    [[0, 1.15], [-0.78, -1.0], [0.78, -1.0]].forEach(function (p) {
      var w = new THREE.Mesh(wg, wheelMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(p[0], 0.42, p[1]);
      g.add(w); wheels.push(w);
    });

    var lightMat = new THREE.MeshLambertMaterial({ color: 0xfff2c0, emissive: 0x554400 });
    [-0.45, 0.45].forEach(function (lx) {
      var l = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), lightMat);
      l.position.set(lx, 1.1, 1.48); g.add(l);
    });
    // taillight
    var tail = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), new THREE.MeshLambertMaterial({ color: 0xff5040, emissive: 0x551108 }));
    tail.position.set(0, 1.05, -1.48); g.add(tail);

    g.userData.wheels = wheels;
    g.userData.driver = driver;
    return g;
  }

  function makeWalker(spec) {
    spec = spec || {};
    var g = new THREE.Group();
    var skinTones = [0xc98d63, 0xa06a42, 0x8a5432, 0xe0aa7e, 0x7a4c2a];
    var shirtColors = [0xd94f4f, 0x3a6ea5, 0x4d8b63, 0xd9a441, 0x8a5fa0, 0xe8e0d0, 0x2f8f83, 0xc96f4a, 0x37414f, 0xc44f6f];
    var pantsColors = [0x2c3550, 0x3d3a33, 0x4a5568, 0x20242c, 0x6b5c48];
    var galabeyaColors = [0xe8e0d0, 0xb8c4cc, 0x7a8ba0, 0xd9cba8, 0x8b9a8b, 0xcfc4b0];
    var hijabColors = [0x2f2f33, 0x6b4f8a, 0x8a2f3f, 0x2f5f6b, 0xa06a8a, 0xd9cba8];
    var abayaColors = [0x5f4f6f, 0x4f3f4f, 0x3f4f5f, 0x6f3f4f, 0x2f2f33];
    var capColors = [0x26313f, 0xe8e0d0, 0x6b3030, 0x2f4f3f];
    var hairCol = pick([0x1c1410, 0x2c2018, 0x3c2c1c, 0x101010]);

    var kind = spec.kind || pick(['casual', 'casual', 'casual', 'galabeya', 'galabeya', 'hijab']);
    var clothCol = spec.cloth || pick(kind === 'galabeya' ? galabeyaColors : (kind === 'hijab' ? abayaColors : shirtColors));
    var skin = new THREE.MeshLambertMaterial({ color: spec.skin || pick(skinTones) });
    var cloth = new THREE.MeshLambertMaterial({ color: clothCol });

    var legGeo = new THREE.BoxGeometry(0.2, 0.8, 0.2);
    var armGeo = new THREE.BoxGeometry(0.14, 0.6, 0.14);
    var l1, l2;

    if (kind === 'casual') {
      var torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.62, 4, 8), cloth);
      torso.position.y = 1.18; torso.castShadow = !IS_TOUCH; g.add(torso);
      var pants = new THREE.MeshLambertMaterial({ color: spec.pants || pick(pantsColors) });
      l1 = new THREE.Mesh(legGeo, pants); l1.position.set(-0.13, 0.4, 0); g.add(l1);
      l2 = new THREE.Mesh(legGeo, pants); l2.position.set(0.13, 0.4, 0); g.add(l2);
    } else {
      // galabeya / abaya: long robe hides the legs
      var robe = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.44, 1.42, 10), cloth);
      robe.position.y = 0.83; robe.castShadow = !IS_TOUCH; g.add(robe);
      var chest = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.4, 4, 8), cloth);
      chest.position.y = 1.42; g.add(chest);
      l1 = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.01), cloth); l1.position.set(-0.13, 0.4, 0); g.add(l1);
      l2 = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.01), cloth); l2.position.set(0.13, 0.4, 0); g.add(l2);
    }

    // head
    var head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), skin);
    head.position.y = 1.8; head.castShadow = !IS_TOUCH; g.add(head);

    var hat = spec.hat;
    if (!hat) {
      if (kind === 'hijab') hat = 'hijab';
      else if (kind === 'galabeya') hat = pick(['taqiyah', 'hair', 'hair', 'cap']);
      else hat = pick(['hair', 'hair', 'cap']);
    }
    if (hat === 'hijab') {
      var hjMat = new THREE.MeshLambertMaterial({ color: pick(hijabColors) });
      var hj = new THREE.Mesh(new THREE.SphereGeometry(0.31, 12, 10, 0, TAU, 0, Math.PI * 0.72), hjMat);
      hj.position.y = 1.83; hj.scale.set(1, 1.12, 1); g.add(hj);
      var shoulders = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.37, 0.32, 10), hjMat);
      shoulders.position.y = 1.55; g.add(shoulders);
    } else if (hat === 'taqiyah') {
      var hair2 = new THREE.Mesh(new THREE.SphereGeometry(0.265, 12, 8, 0, TAU, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: hairCol }));
      hair2.position.y = 1.8; hair2.scale.set(1, 0.55, 1); g.add(hair2);
      var tq = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8, 0, TAU, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xf0ece2 }));
      tq.position.y = 1.89; g.add(tq);
    } else if (hat === 'cap') {
      var cap = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8, 0, TAU, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: spec.capColor || pick(capColors) }));
      cap.position.y = 1.85; g.add(cap);
    } else {
      var hair = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 8, 0, TAU, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: hairCol }));
      hair.position.y = 1.82; hair.scale.set(1, 0.7, 1); g.add(hair);
    }

    // arms + hands
    var a1 = new THREE.Mesh(armGeo, cloth); a1.position.set(-0.31, 1.2, 0); a1.rotation.z = 0.14; g.add(a1);
    var a2 = new THREE.Mesh(armGeo, cloth); a2.position.set(0.31, 1.2, 0); a2.rotation.z = -0.14; g.add(a2);
    var h1 = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), skin); h1.position.set(-0.36, 0.9, 0); g.add(h1);
    var h2 = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), skin); h2.position.set(0.36, 0.9, 0); g.add(h2);

    g.scale.setScalar(spec.scale || rand(0.88, 1.06));
    g.userData.limbs = { l1: l1, l2: l2, a1: a1, a2: a2 };
    return g;
  }

  /* ---------------- traffic + pedestrians ---------------- */
  var traffic = [];
  (function buildTraffic() {
    var colors = [0xd94f4f, 0x3a6ea5, 0xe8e0d0, 0x2f2f33, 0xd9a441, 0x4d8b63];
    function addVehicle(mesh, speedLo, speedHi) {
      var axis = Math.random() < 0.5 ? 'x' : 'z';
      var line = pick(ROADS) + (Math.random() < 0.5 ? -2.6 : 2.6);
      var dir = Math.random() < 0.5 ? 1 : -1;
      var t = { mesh: mesh, axis: axis, line: line, dir: dir, speed: rand(speedLo, speedHi), pos: rand(-HALF, HALF) };
      if (axis === 'x') { mesh.position.set(t.pos, 0, line); mesh.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2; }
      else { mesh.position.set(line, 0, t.pos); mesh.rotation.y = dir > 0 ? 0 : Math.PI; }
      scene.add(mesh);
      traffic.push(t);
    }
    for (var i = 0; i < 10; i++) addVehicle(makeCar(pick(colors)), 6, 13);
    addVehicle(makeMicrobus(), 5, 9);
    addVehicle(makeMicrobus(), 5, 9);
  })();

  var peds = [];
  (function buildPeds() {
    for (var i = 0; i < 13; i++) {
      var p = makeWalker();
      var t = {
        mesh: p, axis: Math.random() < 0.5 ? 'x' : 'z',
        line: pick(ROADS) + (Math.random() < 0.5 ? 8 : -8),
        dir: Math.random() < 0.5 ? 1 : -1,
        pos: rand(-HALF, HALF), speed: rand(0.9, 1.8), phase: rand(0, TAU)
      };
      if (t.axis === 'x') p.position.set(t.pos, 0, t.line); else p.position.set(t.line, 0, t.pos);
      scene.add(p);
      peds.push(t);
    }
  })();

  /* ---------------- Egyptian street dressing ---------------- */
  // speed bumps with warning stripes
  (function speedBumps() {
    var cv = document.createElement('canvas'); cv.width = 64; cv.height = 16;
    var gg = cv.getContext('2d');
    for (var i = 0; i < 8; i++) { gg.fillStyle = i % 2 ? '#151310' : '#e8b93f'; gg.fillRect(i * 8, 0, 8, 16); }
    var tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping; tex.repeat.x = 6;
    var mat = new THREE.MeshLambertMaterial({ map: tex });
    var geo = new THREE.BoxGeometry(ROAD_W - 2.5, 0.16, 0.7);
    var mids = [-60, -20, 20, 60];
    ROADS.forEach(function (r) {
      mids.forEach(function (m) {
        if (Math.random() < 0.35) return;
        var j = rand(-5, 5);
        var b1 = new THREE.Mesh(geo, mat); b1.position.set(r, 0.09, m + j); scene.add(b1);
        var b2 = new THREE.Mesh(geo, mat); b2.position.set(m + j, 0.09, r); b2.rotation.y = Math.PI / 2; scene.add(b2);
      });
    });
  })();

  // corner kiosks
  (function kiosks() {
    var spots = [[-72, -72], [72, -72], [-72, 72], [72, 72]];
    spots.forEach(function (s) {
      var g = new THREE.Group();
      var col = pick([0xc4453f, 0x2f8f83, 0xd99a3a, 0x3f6fa8]);
      var box = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.5, 2.6), new THREE.MeshLambertMaterial({ color: col }));
      box.position.y = 1.25; box.castShadow = !IS_TOUCH; g.add(box);
      var win = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.8, 1.5), new THREE.MeshLambertMaterial({ color: 0x2a2a30 }));
      win.position.set(0, 1.4, 0); g.add(win);
      var roof2 = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.18, 3.0), roofMat);
      roof2.position.y = 2.6; g.add(roof2);
      var sg = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.95),
        new THREE.MeshLambertMaterial({ map: makeSignTexture('كشك', 'سجاير · مأكولات · موبايل', '#1f3f2f', '#d0ffd0') }));
      sg.position.set(0, 2.15, 1.36); g.add(sg);
      g.position.set(s[0], 0, s[1]);
      g.rotation.y = randInt(0, 3) * Math.PI / 2;
      scene.add(g);
      colliders.push({ minX: s[0] - 1.5, maxX: s[0] + 1.5, minZ: s[1] - 1.5, maxZ: s[1] + 1.5 });
    });
  })();

  // street vendor carts with umbrellas
  function addCart(x, z, rot) {
    var g = new THREE.Group();
    var cols = [0xd9a441, 0xc4453f, 0x2f8f83, 0x4d8b63];
    var body = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.75, 1.05), new THREE.MeshLambertMaterial({ color: pick(cols) }));
    body.position.y = 0.95; body.castShadow = !IS_TOUCH; g.add(body);
    var top = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.28, 0.85), new THREE.MeshLambertMaterial({ color: 0xf0ece2 }));
    top.position.y = 1.45; g.add(top);
    var wm = new THREE.MeshLambertMaterial({ color: 0x24262b });
    [-0.6, 0.6].forEach(function (px) {
      var wl = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.14, 10), wm);
      wl.rotation.x = Math.PI / 2; wl.position.set(px, 0.3, 0.55); g.add(wl);
    });
    var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 6), wm);
    pole.position.set(0.5, 2.0, 0); g.add(pole);
    var um = new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.55, 10), new THREE.MeshLambertMaterial({ color: pick(cols) }));
    um.position.set(0.5, 3.15, 0); g.add(um);
    g.position.set(x, 0, z); g.rotation.y = rot;
    scene.add(g);
    colliders.push({ minX: x - 1.2, maxX: x + 1.2, minZ: z - 1.2, maxZ: z + 1.2 });
  }
  addCart(-72, -14, 0.4); addCart(72, 14, -0.3); addCart(-14, 72, 1.2); addCart(14, -72, 2.1); addCart(-72, 52, 0.9);

  /* ---------------- player ---------------- */
  var player = {
    mode: 'walk',              // 'walk' | 'drive'
    pos: new THREE.Vector3(0, 0, 24),
    heading: Math.PI,          // facing -z
    speed: 0,
    runPhase: 0,
    tuk: makeTukTuk(),
    walker: makeWalker({ kind: 'casual', cloth: 0xd94f4f, pants: 0x2c3550, skin: 0xc98d63, hat: 'cap', capColor: 0x26313f, scale: 1 })
  };
  player.tuk.position.copy(player.pos);
  player.walker.position.copy(player.pos);
  scene.add(player.tuk);
  scene.add(player.walker);
  player.tuk.visible = false;

  var WALK_SPEED = 4.2, RUN_SPEED = 7.4;
  var TUK_MAX = 19, TUK_ACC = 9.5, TUK_REV = -5.5, TUK_BRAKE = 16;

  function playerRadius() { return player.mode === 'drive' ? 1.5 : 0.55; }

  function hitsCollider(x, z, r) {
    for (var i = 0; i < colliders.length; i++) {
      var c = colliders[i];
      if (x > c.minX - r && x < c.maxX + r && z > c.minZ - r && z < c.maxZ + r) return true;
    }
    return false;
  }

  function moveWithCollision(dx, dz) {
    var r = playerRadius();
    var nx = player.pos.x + dx;
    if (!hitsCollider(nx, player.pos.z, r)) player.pos.x = nx; else player.speed *= 0.35;
    var nz = player.pos.z + dz;
    if (!hitsCollider(player.pos.x, nz, r)) player.pos.z = nz; else player.speed *= 0.35;
    player.pos.x = clamp(player.pos.x, -HALF + 3, HALF - 3);
    player.pos.z = clamp(player.pos.z, -HALF - 4, HALF - 3);
  }

  /* ---------------- realistic collisions (non-graphic) ---------------- */
  var shake = 0;   // camera shake amount, decays in updateCamera

  function checkTrafficHits() {
    for (var i = 0; i < traffic.length; i++) {
      var c = traffic[i];
      if (c.hitCd > 0) continue;
      var dx = player.pos.x - c.mesh.position.x, dz = player.pos.z - c.mesh.position.z;
      var d2 = dx * dx + dz * dz;
      if (player.mode === 'drive') {
        if (d2 < 6.8 && Math.abs(player.speed) > 2.5) {
          c.hitCd = 1.2;
          var impact = Math.abs(player.speed);
          player.speed = -player.speed * 0.35;              // bounce + heavy speed loss
          var d = Math.sqrt(d2) || 0.01;
          var push = Math.sqrt(6.8) - d + 0.4;
          player.pos.x += dx / d * push;                    // shove apart
          player.pos.z += dz / d * push;
          player.tuk.scale.set(1.18, 0.78, 1.18);           // crumple squash, recovers below
          c.wobble = 1;                                     // hit car rocks
          shake = Math.min(0.6, impact * 0.05);
          sfxCrash();
        }
      } else if (d2 < 1.7 && Math.abs(c.speed) > 3) {
        // a moving car clips the walking player: knocked aside, no gore
        c.hitCd = 1.5;
        var dw = Math.sqrt(d2) || 0.01;
        player.pos.x += dx / dw * 2.2;
        player.pos.z += dz / dw * 2.2;
        shake = Math.min(0.5, shake + 0.3);
        sfxCrash();
        toast('عربية خبطتك! بالراحة 😅');
      }
    }
  }

  function checkPedHits() {
    if (player.mode !== 'drive' || Math.abs(player.speed) < 2) return;
    for (var i = 0; i < peds.length; i++) {
      var q = peds[i];
      if (q.down) continue;
      var dx = player.pos.x - q.mesh.position.x, dz = player.pos.z - q.mesh.position.z;
      if (dx * dx + dz * dz < 3.2) {
        q.down = true; q.downT = 0;
        player.speed *= 0.45;
        shake = Math.min(0.5, shake + 0.28);
        sfxScream();
        score = Math.max(0, score - 30);
        document.getElementById('score').textContent = score;
        toast('خبطت حد! خصم 30 نقطة 😬');
      }
    }
  }

  /* ---------------- mission marker ---------------- */
  var marker = new THREE.Group();
  var ring = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.32, 8, 28),
    new THREE.MeshBasicMaterial({ color: 0x2fb3a3 }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.35;
  marker.add(ring);
  var beam = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 26, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x2fb3a3, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }));
  beam.position.y = 13;
  marker.add(beam);
  marker.visible = false;
  scene.add(marker);

  /* ---------------- missions ---------------- */
  var score = 0;
  var missionsDone = 0;
  var mission = null;
  var missionCooldown = 0;

  function roadPoint() {
    // a point on a road: one coordinate on a road line, the other free
    var onX = Math.random() < 0.5;
    var road = pick(ROADS);
    var along = rand(-88, 88);
    return onX ? { x: road, z: along } : { x: along, z: road };
  }

  function setTarget(p) {
    marker.position.set(p.x, 0, p.z);
    marker.visible = true;
  }

  function startMission(type) {
    if (type === 'race') {
      var cps = [];
      var last = null;
      for (var i = 0; i < 4; i++) {
        var p = roadPoint();
        var guard = 0;
        while (last && Math.abs(p.x - last.x) + Math.abs(p.z - last.z) < 35 && guard++ < 20) p = roadPoint();
        cps.push(p); last = p;
      }
      mission = {
        type: 'race', label: 'سباق: عدّي الـ4 نقاط قبل ما الوقت يخلص',
        cps: cps, index: 0, limit: 95, timeLeft: 95, stage: 0
      };
      setTarget(cps[0]);
    } else if (type === 'riders') {
      mission = {
        type: 'riders', label: 'وصّل 3 ركاب بالتوك توك', stage: 0, left: 3, target: roadPoint()
      };
      setTarget(mission.target);
    } else {
      mission = {
        type: 'delivery', label: 'توصيل: استلم الطلب من النقطة', stage: 0,
        pickup: roadPoint(), dropoff: roadPoint(), timeLeft: 0
      };
      setTarget(mission.pickup);
    }
    updateMissionHUD();
  }

  function nextMission(delay) {
    mission = null;
    marker.visible = false;
    missionCooldown = delay === undefined ? 2.2 : delay;
  }

  function award(points, text) {
    score += points;
    document.getElementById('score').textContent = score;
    toast(text);
  }

  function distanceTo(p) {
    var dx = player.pos.x - p.x, dz = player.pos.z - p.z;
    return Math.sqrt(dx * dx + dz * dz);
  }

  function updateMission(dt) {
    if (!mission) {
      if (missionCooldown > 0) {
        missionCooldown -= dt;
        if (missionCooldown <= 0) startMission(pick(['delivery', 'delivery', 'race', 'riders']));
      }
      return;
    }
    if (mission.type === 'race') {
      mission.timeLeft -= dt;
      if (mission.timeLeft <= 0) {
        toast('الوقت خلص في السباق');
        nextMission(2.6);
        return;
      }
      if (distanceTo(mission.cps[mission.index]) < 5.2) {
        mission.index++;
        award(60, 'نقطة سباق +60');
        if (mission.index >= mission.cps.length) {
          missionsDone++;
          award(220, 'خلصت السباق! +220');
          nextMission();
        } else {
          setTarget(mission.cps[mission.index]);
        }
      }
    } else if (mission.type === 'delivery') {
      if (mission.stage === 0) {
        if (distanceTo(mission.pickup) < 5) {
          mission.stage = 1;
          mission.label = 'توصيل: ودّي الطلب للنقطة';
          setTarget(mission.dropoff);
          toast('استلمت الطلب');
          updateMissionHUD();
        }
      } else if (distanceTo(mission.dropoff) < 5) {
        missionsDone++;
        award(120, 'تم التوصيل! +120');
        nextMission();
      }
    } else if (mission.type === 'riders') {
      if (player.mode !== 'drive') {
        if (distanceTo(mission.target) < 5) {
          toast('اركب التوك توك الأول');
        }
        return;
      }
      if (distanceTo(mission.target) < 5.5) {
        mission.left--;
        award(80, 'راكب وصل +80');
        if (mission.left <= 0) {
          missionsDone++;
          award(150, 'خلصت كل الركاب! +150');
          nextMission();
        } else {
          mission.target = roadPoint();
          setTarget(mission.target);
          updateMissionHUD();
        }
      }
    }
  }

  function updateMissionHUD() {
    var el = document.getElementById('missionText');
    var t = document.getElementById('timer');
    if (!mission) {
      el.innerHTML = 'استنى المهمة الجاية…';
      t.textContent = '—';
      t.classList.remove('hot');
      return;
    }
    var html = mission.label;
    if (mission.type === 'race') {
      html += ' <b>(' + Math.min(mission.index + 1, mission.cps.length) + '/' + mission.cps.length + ')</b>';
      t.textContent = Math.max(0, Math.ceil(mission.timeLeft)) + 'ث';
      t.classList.toggle('hot', mission.timeLeft < 20);
    } else if (mission.type === 'riders') {
      html += ' <b>(' + (3 - mission.left) + '/3)</b>';
      t.textContent = '—';
    } else {
      t.textContent = '—';
    }
    el.innerHTML = html;
  }

  /* ---------------- toast ---------------- */
  var toastTimer = null;
  function toast(msg) {
    var el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 1500);
  }

  /* ---------------- input ---------------- */
  var keys = {};
  var input = { x: 0, y: 0 };        // joystick / keyboard axes: y forward
  var joystickActive = false;

  window.addEventListener('keydown', function (e) {
    var k = e.key.toLowerCase();
    keys[k] = true;
    if (k === 'e') toggleVehicle();
    if (k === ' ') { e.preventDefault(); horn(); }
    if (k === 'r') resetPlayer();
  });
  window.addEventListener('keyup', function (e) { keys[e.key.toLowerCase()] = false; });

  function readKeyboard() {
    var x = 0, y = 0;
    if (keys['a'] || keys['arrowleft']) x -= 1;
    if (keys['d'] || keys['arrowright']) x += 1;
    if (keys['w'] || keys['arrowup']) y += 1;
    if (keys['s'] || keys['arrowdown']) y -= 1;
    return { x: x, y: y };
  }

  /* virtual stick */
  var stick = document.getElementById('stick');
  var knob = document.getElementById('knob');
  var stickId = null, stickCx = 0, stickCy = 0, stickR = 52;

  function stickStart(e) {
    var r = stick.getBoundingClientRect();
    stickCx = r.left + r.width / 2;
    stickCy = r.top + r.height / 2;
    stickR = r.width * 0.4;
    stickId = e.pointerId;
    joystickActive = true;
    stick.setPointerCapture && stick.setPointerCapture(e.pointerId);
    stickMove(e);
    e.preventDefault();
  }
  function stickMove(e) {
    if (stickId !== e.pointerId) return;
    var dx = e.clientX - stickCx, dy = e.clientY - stickCy;
    var d = Math.sqrt(dx * dx + dy * dy);
    var max = stickR;
    if (d > max) { dx = dx / d * max; dy = dy / d * max; d = max; }
    knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    input.x = dx / max;
    input.y = -dy / max;
    e.preventDefault();
  }
  function stickEnd(e) {
    if (stickId !== e.pointerId) return;
    stickId = null; joystickActive = false;
    knob.style.transform = 'translate(0,0)';
    input.x = 0; input.y = 0;
  }
  stick.addEventListener('pointerdown', stickStart);
  stick.addEventListener('pointermove', stickMove);
  stick.addEventListener('pointerup', stickEnd);
  stick.addEventListener('pointercancel', stickEnd);

  /* buttons */
  var btnAction = document.getElementById('btnAction');
  btnAction.addEventListener('click', function (e) { e.preventDefault(); toggleVehicle(); });

  var btnHorn = document.getElementById('btnHorn');
  btnHorn.addEventListener('click', function (e) { e.preventDefault(); horn(); });

  var muted = false;
  var btnMute = document.getElementById('btnMute');
  btnMute.addEventListener('click', function (e) {
    e.preventDefault();
    muted = !muted;
    btnMute.textContent = muted ? 'صامت' : 'صوت';
    if (audio) audio.master.gain.value = muted ? 0 : 0.5;
  });

  var btnMusic = document.getElementById('btnMusic');
  btnMusic.addEventListener('click', function (e) {
    e.preventDefault();
    // if own device songs are active, this button switches back to the built-in tracks
    if (music.mode === 'own' && ownSongs.length) {
      music.mode = 'synth';
      stopMusic();
      if (music.on && player.mode === 'drive' && !muted) startMusic();
      toast('رجعت لموسيقى اللعبة');
      return;
    }
    music.on = !music.on;
    btnMusic.classList.toggle('off', !music.on);
    if (music.on && player.mode === 'drive') startMusic();
    if (!music.on) stopMusic();
    toast(music.on ? 'الموسيقى شغالة' : 'الموسيقى اتقفلت');
  });

  var btnPrev = document.getElementById('btnPrev');
  var btnNext = document.getElementById('btnNext');
  btnPrev.addEventListener('click', function (e) { e.preventDefault(); prevSong(); });
  btnNext.addEventListener('click', function (e) { e.preventDefault(); nextSong(); });

  var btnOwn = document.getElementById('btnOwn');
  var ownFiles = document.getElementById('ownFiles');
  btnOwn.addEventListener('click', function (e) {
    e.preventDefault();
    ownFiles.click();
  });
  ownFiles.addEventListener('change', function () {
    var fs = ownFiles.files;
    if (!fs || !fs.length) return;
    ownSongs.forEach(function (s) { URL.revokeObjectURL(s.url); });
    ownSongs = [];
    for (var i = 0; i < fs.length; i++) {
      ownSongs.push({ name: fs[i].name.replace(/\.[^.]+$/, ''), url: URL.createObjectURL(fs[i]) });
    }
    ownIdx = 0;
    music.mode = 'own';
    stopMusic();
    toast('اتحملت ' + ownSongs.length + ' أغنية من جهازك — زرار «أغاني» يرجعك لموسيقى اللعبة');
    if (music.on && player.mode === 'drive' && !muted) startMusic();
  });

  /* ---------------- audio ---------------- */
  var audio = null;
  function initAudio() {
    if (audio) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      var ctx = new Ctx();
      var master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);

      // engine
      var osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = 60;
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 420;
      var eg = ctx.createGain();
      eg.gain.value = 0.0;
      osc.connect(lp); lp.connect(eg); eg.connect(master);
      osc.start();

      // tyre/wind noise
      var bufSize = 2 * ctx.sampleRate;
      var buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * 0.5;
      var noise = ctx.createBufferSource();
      noise.buffer = buf; noise.loop = true;
      var nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 900;
      var ng = ctx.createGain(); ng.gain.value = 0;
      noise.connect(nf); nf.connect(ng); ng.connect(master);
      noise.start();

      audio = { ctx: ctx, master: master, osc: osc, eg: eg, ng: ng, lp: lp, noiseBuf: buf };
    } catch (err) { audio = null; }
  }

  function updateAudio() {
    if (!audio) return;
    var driving = player.mode === 'drive';
    var sp = Math.abs(player.speed);
    var target = driving ? clamp(0.05 + sp / TUK_MAX * 0.22, 0.03, 0.3) : 0;
    audio.eg.gain.value = damp(audio.eg.gain.value, target, 6, 0.016);
    audio.osc.frequency.value = damp(audio.osc.frequency.value, 55 + sp * 5.5, 8, 0.016);
    audio.lp.frequency.value = damp(audio.lp.frequency.value, 320 + sp * 28, 6, 0.016);
    audio.ng.gain.value = damp(audio.ng.gain.value, driving ? clamp(sp / TUK_MAX * 0.06, 0, 0.06) : 0, 6, 0.016);
  }

  function horn() {
    if (!audio || muted) return;
    try {
      var ctx = audio.ctx, t = ctx.currentTime;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.22, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      g.connect(audio.master);
      [420, 560].forEach(function (f) {
        var o = ctx.createOscillator();
        o.type = 'square'; o.frequency.value = f;
        o.connect(g); o.start(t); o.stop(t + 0.5);
      });
    } catch (e) {}
  }

  /* ---------------- collision sounds (synthesized) ---------------- */
  function sfxCrash() {
    if (!audio || muted) return;
    try {
      var ctx = audio.ctx, t = ctx.currentTime;
      var src = ctx.createBufferSource(); src.buffer = audio.noiseBuf; src.loop = true;
      var f = ctx.createBiquadFilter(); f.type = 'lowpass';
      f.frequency.setValueAtTime(2400, t);
      f.frequency.exponentialRampToValueAtTime(220, t + 0.32);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.65, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      src.connect(f); f.connect(g); g.connect(audio.master);
      src.start(t); src.stop(t + 0.4);
      [180, 92].forEach(function (fr, i) {
        var o = ctx.createOscillator(); o.type = 'square';
        o.frequency.setValueAtTime(fr, t);
        o.frequency.exponentialRampToValueAtTime(38, t + 0.25);
        var og = ctx.createGain();
        og.gain.setValueAtTime(0.2 - i * 0.06, t);
        og.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        o.connect(og); og.connect(audio.master); o.start(t); o.stop(t + 0.3);
      });
    } catch (e) {}
  }
  function sfxScream() {
    if (!audio || muted) return;
    try {
      var ctx = audio.ctx, t = ctx.currentTime;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      g.connect(audio.master);
      var o = ctx.createOscillator(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(640, t);
      o.frequency.linearRampToValueAtTime(880, t + 0.08);
      o.frequency.linearRampToValueAtTime(430, t + 0.3);
      o.connect(g); o.start(t); o.stop(t + 0.42);
      var src = ctx.createBufferSource(); src.buffer = audio.noiseBuf; src.loop = true;
      var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 300;
      var g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.4, t + 0.12);
      g2.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      src.connect(f); f.connect(g2); g2.connect(audio.master);
      src.start(t + 0.12); src.stop(t + 0.34);
    } catch (e) {}
  }

  /* ---------------- music: original synthesized tracks (no copyrighted audio) ---------------- */
  var music = { on: true, playing: false, timer: null, nextNote: 0, step: 0, track: 0, mode: 'synth' };
  var musicGain = null, musicLP = null;
  var mf = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };

  // 5 original tracks, all written and synthesized in code: mahraganat x2, Arabic pop, trap, slow ballad
  var TRACKS = [
    { name: 'مهرجان نار', bpm: 142,
      kick: [1,0,0,0, 0,0,1,0, 1,0,0,1, 0,0,1,0, 1,0,0,0, 0,0,1,0, 1,0,1,0, 0,0,1,0],
      snr:  [0,0,0,0, 1,0,0,1, 0,0,1,0, 1,0,0,1, 0,0,0,0, 1,0,0,1, 0,1,0,0, 1,0,1,0],
      hat:  [1,0,1,1, 1,1,0,1, 1,1,0,1, 1,0,1,2, 1,0,1,1, 1,1,0,1, 1,1,0,1, 2,1,1,1],
      bass: [45,0,45,45, 0,45,0,48, 45,0,45,45, 43,0,41,43, 45,0,45,45, 0,45,0,48, 50,0,48,47, 43,0,41,0],
      lead: [69,0,73,70, 69,0,64,0, 65,68,69,0, 70,0,69,0, 69,0,73,74, 76,74,73,70, 69,0,68,69, 70,0,0,0] },
    { name: 'مهرجان على مهلك', bpm: 118,
      kick: [1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,1,0, 1,0,0,0, 0,0,0,0, 1,0,1,0, 0,0,0,0],
      snr:  [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,1, 0,0,0,0, 1,0,0,0, 0,0,1,0, 0,1,0,0],
      hat:  [1,0,1,0, 1,0,1,0, 1,0,1,0, 1,1,0,1, 1,0,1,0, 1,0,1,0, 1,0,1,1, 1,0,2,1],
      bass: [41,0,0,41, 0,0,45,0, 44,0,0,44, 0,0,41,0, 41,0,0,41, 0,0,45,0, 46,0,45,44, 0,41,0,0],
      lead: [64,0,65,0, 68,0,65,0, 64,0,0,60, 0,0,0,0, 65,0,68,0, 69,0,68,65, 64,0,0,0, 0,0,60,0] },
    { name: 'بوب بلدي', bpm: 108, leadWave: 'triangle',
      kick: [1,0,0,0, 0,0,1,0, 0,0,1,0, 0,0,0,0, 1,0,0,0, 0,0,1,0, 0,0,1,0, 0,0,0,0],
      snr:  [0,0,0,0, 1,0,0,1, 0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,1, 0,0,0,0, 1,0,1,0],
      hat:  [1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0, 1,1,1,1],
      bass: [50,0,50,0, 0,50,0,0, 48,0,48,0, 0,48,0,0, 50,0,50,0, 0,50,0,0, 45,0,45,0, 47,48,0,0],
      lead: [74,0,0,74, 0,0,76,0, 74,0,73,0, 74,0,0,0, 76,0,0,76, 0,0,78,0, 76,0,74,73, 74,0,0,0] },
    { name: 'تراب الشوارع', bpm: 140, bassWave: 'sine', leadWave: 'triangle',
      kick: [1,0,0,0, 0,0,0,0, 0,0,1,0, 0,0,0,0, 1,0,0,0, 0,0,0,0, 0,0,0,1, 0,0,0,0],
      snr:  [0,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,1,0],
      hat:  [1,1,1,2, 1,1,2,1, 1,1,1,1, 2,1,1,2, 1,1,1,2, 1,1,2,1, 1,2,1,1, 2,1,2,2],
      bass: [36,0,0,0, 36,0,0,0, 0,0,36,0, 0,0,0,0, 34,0,0,0, 34,0,0,0, 0,0,0,31, 0,0,0,0],
      lead: [0,0,60,0, 0,0,0,63, 0,0,62,0, 0,60,0,0, 0,0,60,0, 0,0,0,65, 0,0,63,0, 0,62,0,0] },
    { name: 'بالراحة', bpm: 84, bassWave: 'triangle', leadWave: 'triangle', slow: true,
      kick: [1,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0],
      snr:  [0,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0],
      hat:  [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,1,0],
      bass: [45,0,0,0, 0,0,0,0, 41,0,0,0, 0,0,0,0, 43,0,0,0, 0,0,0,0, 40,0,0,0, 0,0,0,0],
      lead: [69,0,0,0, 72,0,0,0, 71,0,69,0, 67,0,0,0, 69,0,0,0, 76,0,0,0, 74,0,72,0, 71,0,0,0] }
  ];
  TRACKS.forEach(function (t) { t.s16 = (60 / t.bpm) / 4; });

  // the player's own audio files (loaded from their device, nothing uploaded)
  var ownSongs = [];   // {name, url}
  var ownIdx = 0, ownEl = null;

  function ensureMusicChain() {
    if (musicGain || !audio) return;
    musicGain = audio.ctx.createGain(); musicGain.gain.value = 0.55;
    musicLP = audio.ctx.createBiquadFilter(); musicLP.type = 'lowpass'; musicLP.frequency.value = 3400;
    musicLP.connect(musicGain); musicGain.connect(audio.master);
  }
  function ensureOwnEl() {
    if (ownEl || !audio) return;
    ensureMusicChain();
    ownEl = new Audio();
    try {
      var src = audio.ctx.createMediaElementSource(ownEl);
      src.connect(musicLP);
    } catch (e) { ownEl = null; }
    if (ownEl) ownEl.addEventListener('ended', function () { nextSong(); });
  }
  function playOwn() {
    ensureOwnEl();
    if (!ownEl || !ownSongs.length) return false;
    ownEl.src = ownSongs[ownIdx].url;
    var pr = ownEl.play();
    if (pr && pr.catch) pr.catch(function () {});
    music.playing = true;
    return true;
  }
  function stopOwn() { if (ownEl) ownEl.pause(); }

  function mTone(type, f0, t, dur, vol, f1) {
    var o = audio.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    var g = audio.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(musicLP); o.start(t); o.stop(t + dur + 0.03);
  }
  function mNoise(t, dur, vol, ftype, ffreq) {
    var src = audio.ctx.createBufferSource(); src.buffer = audio.noiseBuf; src.loop = true;
    var f = audio.ctx.createBiquadFilter(); f.type = ftype; f.frequency.value = ffreq;
    var g = audio.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f); f.connect(g); g.connect(musicLP);
    src.start(t); src.stop(t + dur + 0.03);
  }
  function scheduleStep(s, t) {
    var tr = TRACKS[music.track], S16 = tr.s16;
    if (tr.kick[s]) mTone('sine', 150, t, 0.16, 0.9, 46);
    if (tr.snr[s]) { mNoise(t, 0.09, 0.5, 'bandpass', 1900); mTone('triangle', 190, t, 0.06, 0.25, 120); }
    if (tr.hat[s]) mNoise(t, tr.hat[s] > 1 ? 0.1 : 0.035, 0.14, 'highpass', 7200);
    if (tr.bass[s]) mTone(tr.bassWave || 'square', mf(tr.bass[s]), t, S16 * (tr.slow ? 7.1 : 3.1), 0.16);
    if (tr.lead[s]) {
      var w = tr.leadWave || 'sawtooth';
      mTone(w, mf(tr.lead[s]), t, S16 * 2.6, 0.09);
      if (w === 'sawtooth') mTone('sawtooth', mf(tr.lead[s]) * 1.007, t, S16 * 2.6, 0.07);
    }
  }
  function musicTick() {
    if (!audio || !music.playing) return;
    var S16 = TRACKS[music.track].s16;
    var ct = audio.ctx.currentTime;
    while (music.nextNote < ct + 0.24) {
      scheduleStep(music.step, music.nextNote);
      music.nextNote += S16;
      music.step = (music.step + 1) % 32;
    }
  }
  function nextSong() {
    if (music.mode === 'own' && ownSongs.length) {
      ownIdx = (ownIdx + 1) % ownSongs.length;
      toast('🎵 ' + ownSongs[ownIdx].name);
      if (music.playing || (player.mode === 'drive' && music.on)) { stopOwn(); playOwn(); }
    } else {
      music.track = (music.track + 1) % TRACKS.length;
      music.step = 0;
      if (audio) music.nextNote = audio.ctx.currentTime + 0.05;
      toast('🎵 ' + TRACKS[music.track].name);
    }
  }
  function prevSong() {
    if (music.mode === 'own' && ownSongs.length) {
      ownIdx = (ownIdx - 1 + ownSongs.length) % ownSongs.length;
      toast('🎵 ' + ownSongs[ownIdx].name);
      if (music.playing || (player.mode === 'drive' && music.on)) { stopOwn(); playOwn(); }
    } else {
      music.track = (music.track - 1 + TRACKS.length) % TRACKS.length;
      music.step = 0;
      if (audio) music.nextNote = audio.ctx.currentTime + 0.05;
      toast('🎵 ' + TRACKS[music.track].name);
    }
  }
  function startMusic() {
    if (!audio || muted || !music.on || music.playing) return;
    ensureMusicChain();
    if (music.mode === 'own' && ownSongs.length) { playOwn(); return; }
    music.playing = true;
    music.step = 0;
    music.nextNote = audio.ctx.currentTime + 0.08;
    music.timer = setInterval(musicTick, 90);
  }
  function stopMusic() {
    music.playing = false;
    if (music.timer) { clearInterval(music.timer); music.timer = null; }
    stopOwn();
  }

  /* ---------------- vehicle toggle ---------------- */
  function toggleVehicle() {
    if (!running) return;
    if (player.mode === 'walk') {
      player.mode = 'drive';
      player.speed = 0;
      player.tuk.position.copy(player.pos);
      player.tuk.rotation.y = player.heading;
      player.tuk.visible = true;
      player.walker.visible = false;
      btnAction.textContent = 'انزل من التوك توك';
      document.getElementById('speedo').classList.remove('hidden');
      toast('ركبت التوك توك');
      startMusic();
    } else {
      player.mode = 'walk';
      player.speed = 0;
      player.walker.position.copy(player.pos);
      player.walker.rotation.y = player.heading;
      player.tuk.visible = false;
      player.walker.visible = true;
      btnAction.textContent = 'اركب التوك توك';
      document.getElementById('speedo').classList.add('hidden');
      toast('نزلت');
      stopMusic();
    }
  }

  function resetPlayer() {
    player.pos.set(0, 0, 24);
    player.heading = Math.PI;
    player.speed = 0;
    if (player.mode === 'drive') { player.tuk.position.copy(player.pos); }
    toast('رجعت لبداية الشارع');
  }

  /* ---------------- camera ---------------- */
  var camPos = new THREE.Vector3(0, 6, 34);
  var camLook = new THREE.Vector3(0, 1.5, 24);

  function updateCamera(dt) {
    var dist = player.mode === 'drive' ? 8.6 : 5.4;
    var height = player.mode === 'drive' ? 4.6 : 3.1;
    var fwd = new THREE.Vector3(Math.sin(player.heading), 0, Math.cos(player.heading));
    var desired = player.pos.clone().addScaledVector(fwd, -dist);
    desired.y = height;

    // keep the camera inside the city and out of buildings
    desired.x = clamp(desired.x, -HALF + 2, HALF - 2);
    desired.z = clamp(desired.z, -HALF + 2, HALF - 2);

    var k = player.mode === 'drive' ? 5.5 : 7.5;
    camPos.x = damp(camPos.x, desired.x, k, dt);
    camPos.y = damp(camPos.y, desired.y, k, dt);
    camPos.z = damp(camPos.z, desired.z, k, dt);

    var lookAt = player.pos.clone();
    lookAt.y = player.mode === 'drive' ? 2.2 : 1.6;
    lookAt.addScaledVector(fwd, 3.5);
    camLook.x = damp(camLook.x, lookAt.x, 8, dt);
    camLook.y = damp(camLook.y, lookAt.y, 8, dt);
    camLook.z = damp(camLook.z, lookAt.z, 8, dt);

    camera.position.copy(camPos);
    // impact shake
    if (shake > 0.003) {
      camera.position.x += (Math.random() - 0.5) * shake;
      camera.position.y += (Math.random() - 0.5) * shake * 0.6;
      shake *= Math.pow(0.001, dt);   // fast decay
    } else shake = 0;
    camera.lookAt(camLook);
  }

  /* ---------------- movement update ---------------- */
  function updatePlayer(dt) {
    var kb = readKeyboard();
    var ix = joystickActive ? input.x : kb.x;
    var iy = joystickActive ? input.y : kb.y;
    var mag = Math.sqrt(ix * ix + iy * iy);
    if (mag > 1) { ix /= mag; iy /= mag; }

    var fwd = new THREE.Vector3(Math.sin(player.heading), 0, Math.cos(player.heading));
    var right = new THREE.Vector3(Math.cos(player.heading), 0, -Math.sin(player.heading));

    if (player.mode === 'walk') {
      var speedTarget = (keys['shift'] ? RUN_SPEED : WALK_SPEED);
      var vx = (fwd.x * iy + right.x * ix);
      var vz = (fwd.z * iy + right.z * ix);
      var vmag = Math.sqrt(vx * vx + vz * vz);
      if (vmag > 0.05) {
        player.heading = Math.atan2(vx, vz);
        player.runPhase += dt * (6 + vmag * 3);
        moveWithCollision(vx * speedTarget * dt, vz * speedTarget * dt);
      } else {
        player.runPhase = damp(player.runPhase, 0, 8, dt);
      }
      player.walker.position.copy(player.pos);
      player.walker.rotation.y = player.heading;
      var limbs = player.walker.userData.limbs;
      var swing = Math.sin(player.runPhase) * 0.5;
      limbs.l1.rotation.x = swing;
      limbs.l2.rotation.x = -swing;
      limbs.a1.rotation.x = -swing * 0.8;
      limbs.a2.rotation.x = swing * 0.8;
      player.walker.position.y = Math.abs(Math.sin(player.runPhase)) * 0.05;
    } else {
      // driving
      var throttle = iy;
      var steer = -ix;
      if (throttle > 0.05) {
        player.speed += TUK_ACC * throttle * dt;
      } else if (throttle < -0.05) {
        player.speed += (player.speed > 0.5 ? -TUK_BRAKE : TUK_ACC * 0.6 * throttle) * dt;
      } else {
        player.speed = damp(player.speed, 0, 1.6, dt);
      }
      player.speed = clamp(player.speed, TUK_REV, TUK_MAX);

      var speedFactor = clamp(Math.abs(player.speed) / 7, 0.25, 1);
      player.heading += steer * 2.1 * speedFactor * dt * (player.speed < 0 ? -1 : 1);

      fwd.set(Math.sin(player.heading), 0, Math.cos(player.heading));
      moveWithCollision(fwd.x * player.speed * dt, fwd.z * player.speed * dt);

      // crumple squash recovery
      player.tuk.scale.x = damp(player.tuk.scale.x, 1, 5, dt);
      player.tuk.scale.y = damp(player.tuk.scale.y, 1, 5, dt);
      player.tuk.scale.z = damp(player.tuk.scale.z, 1, 5, dt);

      player.tuk.position.copy(player.pos);
      player.tuk.rotation.y = player.heading;
      // wheel spin
      var wheels = player.tuk.userData.wheels || [];
      for (var i = 0; i < wheels.length; i++) wheels[i].rotation.x += player.speed * dt * 2.2;
      // body lean
      player.tuk.rotation.z = damp(player.tuk.rotation.z, -steer * 0.07 * speedFactor, 6, dt);

      var kmh = Math.round(Math.abs(player.speed) * 3.6 * 1.6);
      var sp = document.getElementById('speedo');
      sp.innerHTML = '<b>' + kmh + '</b> كم/س';
    }

    // collisions with traffic cars and pedestrians
    checkTrafficHits();
    checkPedHits();

    // traffic
    for (var t = 0; t < traffic.length; t++) {
      var c = traffic[t];
      c.pos += c.dir * c.speed * dt;
      if (c.pos > HALF) c.pos = -HALF;
      if (c.pos < -HALF) c.pos = HALF;
      if (c.axis === 'x') c.mesh.position.set(c.pos, 0, c.line);
      else c.mesh.position.set(c.line, 0, c.pos);
      if (c.hitCd > 0) c.hitCd -= dt;
      if (c.wobble) {
        c.wobble = Math.max(0, c.wobble - dt * 1.6);
        c.mesh.rotation.z = Math.sin(c.wobble * 20) * 0.08 * c.wobble;
      }
    }

    // pedestrians
    for (var p = 0; p < peds.length; p++) {
      var q = peds[p];
      if (q.down) {
        // knocked down: lies flat a few seconds (non-graphic), then gets back up
        q.downT += dt;
        var f = Math.min(1, q.downT * 3.5);
        q.mesh.rotation.z = Math.PI / 2 * f;
        q.mesh.position.y = 0.18 * f;
        if (q.downT > 5) { q.down = false; q.mesh.rotation.z = 0; q.mesh.position.y = 0; }
        continue;
      }
      q.pos += q.dir * q.speed * dt;
      if (q.pos > HALF) q.pos = -HALF;
      if (q.pos < -HALF) q.pos = HALF;
      if (q.axis === 'x') q.mesh.position.set(q.pos, 0, q.line);
      else q.mesh.position.set(q.line, 0, q.pos);
      q.mesh.rotation.y = q.axis === 'x' ? (q.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (q.dir > 0 ? 0 : Math.PI);
      var lim = q.mesh.userData.limbs;
      var sw = Math.sin(performance.now() * 0.006 + q.phase) * 0.35;
      lim.l1.rotation.x = sw; lim.l2.rotation.x = -sw;
      lim.a1.rotation.x = -sw * 0.7; lim.a2.rotation.x = sw * 0.7;
    }
  }

  /* ---------------- minimap + arrow ---------------- */
  var mini = document.getElementById('mini');
  var mctx = mini.getContext('2d');
  function drawMinimap() {
    var S = mini.width;
    mctx.clearRect(0, 0, S, S);
    mctx.fillStyle = 'rgba(22,19,24,0.55)';
    mctx.fillRect(0, 0, S, S);
    var toPx = function (v) { return (v + HALF) / CITY * S; };

    mctx.strokeStyle = 'rgba(240,194,123,0.30)';
    mctx.lineWidth = 3;
    ROADS.forEach(function (r) {
      mctx.beginPath(); mctx.moveTo(toPx(r), 0); mctx.lineTo(toPx(r), S); mctx.stroke();
      mctx.beginPath(); mctx.moveTo(0, toPx(r)); mctx.lineTo(S, toPx(r)); mctx.stroke();
    });

    // target
    if (marker.visible) {
      mctx.fillStyle = '#2fb3a3';
      mctx.beginPath();
      mctx.arc(toPx(marker.position.x), toPx(marker.position.z), 6, 0, TAU);
      mctx.fill();
    }
    // player
    var px = toPx(player.pos.x), pz = toPx(player.pos.z);
    mctx.save();
    mctx.translate(px, pz);
    mctx.rotate(-player.heading + Math.PI);
    mctx.fillStyle = '#f0c27b';
    mctx.beginPath();
    mctx.moveTo(0, -7); mctx.lineTo(5, 6); mctx.lineTo(0, 3); mctx.lineTo(-5, 6);
    mctx.closePath(); mctx.fill();
    mctx.restore();
  }

  var arrowEl = document.getElementById('arrow');
  function updateArrow() {
    if (!marker.visible) { arrowEl.style.opacity = '0'; return; }
    var dx = marker.position.x - player.pos.x;
    var dz = marker.position.z - player.pos.z;
    var ang = Math.atan2(dx, dz) - player.heading;
    arrowEl.style.opacity = '0.9';
    arrowEl.style.transform = 'translateX(-50%) rotate(' + (ang * 180 / Math.PI - 90) + 'deg)';
  }

  /* ---------------- loop ---------------- */
  var clock = new THREE.Clock();
  var running = false;
  var frame = 0;

  function animate() {
    requestAnimationFrame(animate);
    var dt = Math.min(clock.getDelta(), 0.05);
    if (!running) { renderer.render(scene, camera); return; }

    frame++;
    updatePlayer(dt);
    updateCamera(dt);
    updateMission(dt);
    updateAudio();

    if (mission && mission.type === 'race') {
      var t = document.getElementById('timer');
      t.textContent = Math.max(0, Math.ceil(mission.timeLeft)) + 'ث';
      t.classList.toggle('hot', mission.timeLeft < 20);
    }
    // marker pulse
    if (marker.visible) {
      var s = 1 + Math.sin(performance.now() * 0.004) * 0.06;
      marker.scale.setScalar(s);
      ring.rotation.z += dt * 0.9;
    }
    if (frame % 3 === 0) { drawMinimap(); updateArrow(); }

    // sun follows the player so shadows stay tight
    sun.position.set(player.pos.x + 70, 110, player.pos.z + 45);
    sun.target.position.set(player.pos.x, 0, player.pos.z);
    sun.target.updateMatrixWorld();

    renderer.render(scene, camera);
  }

  /* ---------------- resize ---------------- */
  function onResize() {
    var w = window.innerWidth, h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', function () { setTimeout(onResize, 120); });

  /* ---------------- boot ---------------- */
  var startEl = document.getElementById('start');
  var hudEl = document.getElementById('hud');

  function begin() {
    if (running) return;
    running = true;
    startEl.classList.add('hidden');
    hudEl.classList.remove('hidden');
    initAudio();
    if (audio && audio.ctx.state === 'suspended') audio.ctx.resume();
    updateMissionHUD();
    startMission('delivery');
    clock.getDelta();
  }

  document.getElementById('btnStart').addEventListener('click', begin);
  window.addEventListener('keydown', function (e) {
    if (!running && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); begin(); }
  });

  // pause audio when the tab is hidden
  document.addEventListener('visibilitychange', function () {
    if (!audio) return;
    if (document.hidden) { stopMusic(); audio.ctx.suspend(); }
    else if (running) {
      audio.ctx.resume();
      if (player.mode === 'drive' && music.on && !muted) startMusic();
    }
  });

  drawMinimap();
  animate();

  // tiny debug hook used by the automated smoke test
  window.__game = {
    state: function () {
      return {
        running: running, mode: player.mode, score: score,
        pos: { x: +player.pos.x.toFixed(2), z: +player.pos.z.toFixed(2) },
        speed: +player.speed.toFixed(2),
        mission: mission ? mission.type : null,
        missionStage: mission ? (mission.type === 'race' ? mission.index : mission.stage) : -1,
        target: (marker.visible) ? { x: +marker.position.x.toFixed(1), z: +marker.position.z.toFixed(1) } : null,
        missionsDone: missionsDone,
        colliders: colliders.length,
        drawCalls: renderer.info.render.calls,
        tris: renderer.info.render.triangles
      };
    },
    teleport: function (x, z) { player.pos.set(x, 0, z); },
    setHeading: function (h) { player.heading = h; },
    setSpeed: function (v) { player.speed = v; },
    setScore: function (v) { score = v; document.getElementById('score').textContent = score; },
    collide: function () { checkTrafficHits(); checkPedHits(); return { speed: player.speed, down: peds.filter(function (q) { return q.down; }).length, squashY: +player.tuk.scale.y.toFixed(2) }; },
    setMode: function (m) { if ((m === 'drive') !== (player.mode === 'drive')) toggleVehicle(); },
    musicInfo: function () {
      return {
        mode: music.mode, track: music.track,
        name: (music.mode === 'own' && ownSongs.length) ? ownSongs[ownIdx].name : TRACKS[music.track].name,
        playing: music.playing, ownCount: ownSongs.length
      };
    },
    nextSong: nextSong,
    prevSong: prevSong,
    pedsDown: function () { return peds.filter(function (q) { return q.down; }).length; },
    placePed: function (x, z) { var q = peds[0]; q.down = false; q.speed = 0; q.axis = 'x'; q.line = z; q.pos = x; q.mesh.position.set(x, 0, z); },
    placeCar: function (x, z) { var c = traffic[0]; c.speed = 0; c.axis = 'x'; c.line = z; c.pos = x; c.hitCd = 0; c.mesh.position.set(x, 0, z); }
  };
})();
