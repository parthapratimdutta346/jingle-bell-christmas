import * as THREE from 'three';

function makeCanvasTexture(width, height, drawFn) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStarSpriteTexture() {
  return makeCanvasTexture(128, 128, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, cx);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.22, 'rgba(255,244,214,0.92)');
    g.addColorStop(0.5, 'rgba(255,212,140,0.28)');
    g.addColorStop(1, 'rgba(255,190,100,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

function createCandyCaneTexture() {
  return makeCanvasTexture(64, 128, (ctx, w, h) => {
    ctx.fillStyle = '#f8f5f0';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c8262d';
    ctx.lineWidth = 14;
    for (let y = -h; y < h * 2; y += 34) {
      ctx.beginPath();
      ctx.moveTo(-10, y);
      ctx.lineTo(w + 10, y + 48);
      ctx.stroke();
    }
  });
}

function createWindowGlowMaterial(color = 0xffc675, intensity = 0.08) {
  return new THREE.MeshStandardMaterial({
    color: 0xffe4b8,
    emissive: color,
    emissiveIntensity: intensity,
    roughness: 0.25,
    metalness: 0.05,
  });
}

export function buildWinterVillage(scene) {
  const starTex = createStarSpriteTexture();
  const candyTex = createCandyCaneTexture();
  candyTex.wrapS = THREE.RepeatWrapping;
  candyTex.wrapT = THREE.RepeatWrapping;
  candyTex.repeat.set(1, 2);

  // Materials (deep moonlit winter night values so nothing blows out to white)
  const snowMat = new THREE.MeshStandardMaterial({
    color: 0x9ab0d2,
    roughness: 0.92,
    metalness: 0.02,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x3b4459,
    roughness: 0.94,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x8b7b6a,
    roughness: 0.9,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({
    color: 0x26170f,
    roughness: 0.88,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0x262e42,
    roughness: 0.78,
  });
  const pineMat = new THREE.MeshStandardMaterial({
    color: 0x163d2d,
    roughness: 0.85,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf4c15d,
    roughness: 0.28,
    metalness: 0.78,
  });
  const redMat = new THREE.MeshStandardMaterial({
    color: 0xc62c32,
    roughness: 0.35,
    metalness: 0.15,
  });

  // ---- Sky Dome ----
  const skyGeo = new THREE.SphereGeometry(120, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color('#040814') },
      midColor: { value: new THREE.Color('#0f1d3a') },
      horizonColor: { value: new THREE.Color('#20335a') },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 horizonColor;
      varying vec3 vWorldPos;
      void main() {
        float h = normalize(vWorldPos).y;
        vec3 col = mix(horizonColor, midColor, smoothstep(-0.08, 0.28, h));
        col = mix(col, topColor, smoothstep(0.28, 0.85, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyDome);

  // ---- Twinkling Stars ----
  const starCount = 900;
  const starPositions = new Float32Array(starCount * 3);
  const starSizes = new Float32Array(starCount);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(0.14 + Math.random() * 0.86);
    const r = 72 + Math.random() * 25;
    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = r * Math.cos(phi);
    starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    starSizes[i] = 0.5 + Math.random() * 1.4;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starFieldMat = new THREE.PointsMaterial({
    color: 0xf4f0ff,
    size: 0.72,
    map: starTex,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const starField = new THREE.Points(starGeo, starFieldMat);
  scene.add(starField);

  // ---- Full Moon with soft crater texture & halo (positioned upper-left away from text) ----
  const moonTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.42, h * 0.42, 10, w / 2, h / 2, w / 2);
    g.addColorStop(0, '#fff9e6');
    g.addColorStop(0.75, '#f4e3bd');
    g.addColorStop(1, '#d8c8a2');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(180, 165, 138, 0.28)';
    [[78, 86, 22], [156, 110, 30], [116, 164, 18], [176, 168, 14], [92, 138, 12]].forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });
  });
  const moonGroup = new THREE.Group();
  moonGroup.position.set(-22, 23, -46);
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(2.8, 28, 28),
    new THREE.MeshBasicMaterial({ map: moonTex })
  );
  moonGroup.add(moon);
  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: starTex,
      color: 0xd8e8ff,
      transparent: true,
      opacity: 0.58,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  moonHalo.scale.set(17, 17, 1);
  moonGroup.add(moonHalo);
  scene.add(moonGroup);

  // ---- Multi-Ribbon Cinematic Aurora Borealis (Emerald-Teal & Violet-Magenta) ----
  function createAuroraRibbon(width, height, y, z, colorBottom, colorTop, opacity, speed, phase) {
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uColorBottom: { value: new THREE.Color(colorBottom) },
        uColorTop: { value: new THREE.Color(colorTop) },
        uOpacity: { value: opacity },
        uSpeed: { value: speed },
        uPhase: { value: phase },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uSpeed;
        uniform float uPhase;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 p = position;
          p.z += sin(p.x * 0.11 + uTime * uSpeed + uPhase) * 3.8;
          p.y += cos(p.x * 0.08 + uTime * uSpeed * 0.7 + uPhase) * 1.6;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColorBottom;
        uniform vec3 uColorTop;
        uniform float uOpacity;
        uniform float uTime;
        uniform float uPhase;
        varying vec2 vUv;
        void main() {
          float fadeX = smoothstep(0.0, 0.22, vUv.x) * (1.0 - smoothstep(0.78, 1.0, vUv.x));
          float fadeY = smoothstep(0.0, 0.18, vUv.y) * (1.0 - smoothstep(0.28, 1.0, vUv.y));
          float shimmer = 0.65 + 0.35 * sin(vUv.x * 26.0 + uTime * 0.9 + uPhase);
          vec3 col = mix(uColorBottom, uColorTop, pow(vUv.y, 0.85));
          gl_FragColor = vec4(col, fadeX * fadeY * shimmer * uOpacity);
        }
      `,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height, 60, 4), mat);
    mesh.position.set(0, y, z);
    mesh.rotation.x = 0.22;
    scene.add(mesh);
    return mat;
  }

  const auroraMats = [
    createAuroraRibbon(92, 16, 22, -48, '#14b891', '#2344c4', 0.28, 0.45, 0.0),
    createAuroraRibbon(88, 14, 24.5, -52, '#1ec4a0', '#9a3ad1', 0.22, 0.35, 2.1),
    createAuroraRibbon(78, 11, 18.5, -44, '#0da678', '#d44586', 0.16, 0.55, 4.2),
  ];

  // ---- Distant Glowing Valley / City Lights Cluster ----
  const valleyCount = 260;
  const valleyPos = new Float32Array(valleyCount * 3);
  const valleyColors = new Float32Array(valleyCount * 3);
  const vPal = [new THREE.Color(0xffca6b), new THREE.Color(0xff9e3d), new THREE.Color(0xfff0c2)];
  for (let i = 0; i < valleyCount; i++) {
    const spreadX = (Math.random() - 0.5) * 68;
    const spreadZ = -24 - Math.random() * 20;
    valleyPos[i * 3] = spreadX;
    valleyPos[i * 3 + 1] = 0.25 + Math.random() * 1.1;
    valleyPos[i * 3 + 2] = spreadZ;
    const c = vPal[i % vPal.length];
    valleyColors[i * 3] = c.r;
    valleyColors[i * 3 + 1] = c.g;
    valleyColors[i * 3 + 2] = c.b;
  }
  const valleyGeo = new THREE.BufferGeometry();
  valleyGeo.setAttribute('position', new THREE.BufferAttribute(valleyPos, 3));
  valleyGeo.setAttribute('color', new THREE.BufferAttribute(valleyColors, 3));
  const valleyLights = new THREE.Points(
    valleyGeo,
    new THREE.PointsMaterial({
      vertexColors: true,
      size: 0.72,
      map: starTex,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  scene.add(valleyLights);

  // ---- Snowy Ground & Distant Hills ----
  const ground = new THREE.Mesh(new THREE.CircleGeometry(70, 48), snowMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const hillConfigs = [
    [-26, -34, 18, 6.2],
    [24, -36, 20, 6.8],
    [0, -42, 26, 7.6],
    [-40, -18, 16, 4.8],
    [38, -16, 16, 4.5],
  ];
  hillConfigs.forEach(([x, z, rx, ry]) => {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), snowMat);
    hill.scale.set(rx, ry, rx * 0.65);
    hill.position.set(x, -ry * 0.55, z);
    scene.add(hill);
  });

  // ---- Stone Courtyard Path ----
  const pathGroup = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const slab = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15 - i * 0.03, 1.2 - i * 0.03, 0.08, 7),
      stoneMat
    );
    slab.position.set((Math.sin(i * 0.7) * 0.28), 0.04, 8.2 - i * 1.45);
    slab.rotation.y = i * 0.5;
    slab.receiveShadow = true;
    pathGroup.add(slab);
  }
  scene.add(pathGroup);

  // ---- Cozy Two-Story Alpine House ----
  const house = new THREE.Group();
  house.position.set(-1.6, 0, -6.4);
  scene.add(house);

  // Main base
  const body = new THREE.Mesh(new THREE.BoxGeometry(9.6, 5.2, 6.2), wallMat);
  body.position.set(0, 2.6, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  house.add(body);

  // Stone foundation band
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(9.95, 0.7, 6.5), stoneMat);
  plinth.position.set(0, 0.35, 0);
  house.add(plinth);

  // Timber trim beams
  const beamPositions = [
    [-4.82, 2.6, 3.12, 0.24, 5.2, 0.24],
    [4.82, 2.6, 3.12, 0.24, 5.2, 0.24],
    [0, 2.85, 3.12, 9.8, 0.22, 0.24],
    [0, 5.15, 3.12, 9.9, 0.24, 0.28],
  ];
  beamPositions.forEach(([x, y, z, w, h, d]) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), darkWoodMat);
    beam.position.set(x, y, z);
    house.add(beam);
  });

  // Pitched roof (triangular prism)
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-5.5, 0);
  roofShape.lineTo(5.5, 0);
  roofShape.lineTo(0, 3.1);
  roofShape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: 7.1,
    bevelEnabled: false,
  });
  roofGeo.translate(0, 0, -3.55);
  const roofMesh = new THREE.Mesh(roofGeo, roofMat);
  roofMesh.position.set(0, 5.15, 0);
  roofMesh.castShadow = true;
  house.add(roofMesh);

  // Snow blanket on roof
  const snowRoofShape = new THREE.Shape();
  snowRoofShape.moveTo(-5.65, -0.05);
  snowRoofShape.lineTo(5.65, -0.05);
  snowRoofShape.lineTo(0, 3.35);
  snowRoofShape.lineTo(-0.35, 3.35);
  snowRoofShape.closePath();
  const roofSnowLeft = new THREE.Mesh(new THREE.BoxGeometry(6.55, 0.28, 7.25), snowMat);
  roofSnowLeft.position.set(-2.78, 6.82, 0);
  roofSnowLeft.rotation.z = Math.atan2(3.1, 5.5);
  house.add(roofSnowLeft);

  const roofSnowRight = new THREE.Mesh(new THREE.BoxGeometry(6.55, 0.28, 7.25), snowMat);
  roofSnowRight.position.set(2.78, 6.82, 0);
  roofSnowRight.rotation.z = -Math.atan2(3.1, 5.5);
  house.add(roofSnowRight);

  // Chimney
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.4, 1.1), stoneMat);
  chimney.position.set(-2.8, 7.6, -0.8);
  house.add(chimney);
  const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.22, 1.3), snowMat);
  chimneyCap.position.set(-2.8, 8.85, -0.8);
  house.add(chimneyCap);

  // Chimney smoke puffs
  const smokePuffs = [];
  for (let i = 0; i < 6; i++) {
    const puff = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: starTex,
        color: 0xcbd5e8,
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
      })
    );
    puff.position.set(-2.8, 9.2 + i * 0.9, -0.8);
    puff.userData = { phase: i / 6 };
    house.add(puff);
    smokePuffs.push(puff);
  }

  // Porch & Front Door
  const porchFloor = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.25, 1.6), stoneMat);
  porchFloor.position.set(0.4, 0.14, 3.85);
  house.add(porchFloor);

  // Warm amber window/door base material
  const doorGlowMat = createWindowGlowMaterial(0xffa43d, 0.04);
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.5, 0.2), darkWoodMat);
  doorFrame.position.set(0.4, 1.48, 3.12);
  house.add(doorFrame);

  const doorInner = new THREE.Mesh(new THREE.BoxGeometry(1.52, 2.18, 0.24), doorGlowMat);
  doorInner.position.set(0.4, 1.42, 3.14);
  house.add(doorInner);

  // Christmas Wreath on Front Door
  const wreath = new THREE.Group();
  wreath.position.set(0.4, 1.92, 3.3);
  const wreathRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.1, 10, 20), pineMat);
  wreath.add(wreathRing);
  const bow = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.1), redMat);
  bow.position.set(0, -0.34, 0.08);
  wreath.add(bow);
  for (let b = 0; b < 6; b++) {
    const a = (b / 6) * Math.PI * 2;
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), b % 2 ? redMat : goldMat);
    berry.position.set(Math.cos(a) * 0.35, Math.sin(a) * 0.35, 0.08);
    wreath.add(berry);
  }
  house.add(wreath);

  // Windows (4 windows on front facade)
  const windowGlowMats = [doorGlowMat];
  const winCoords = [
    [-2.75, 1.68, 3.13],
    [3.15, 1.68, 3.13],
    [-2.35, 3.95, 3.13],
    [2.6, 3.95, 3.13],
    [0.2, 3.95, 3.13],
  ];
  winCoords.forEach(([x, y, z]) => {
    const wg = new THREE.Group();
    wg.position.set(x, y, z);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.4, 0.16), darkWoodMat);
    wg.add(frame);
    const wMat = createWindowGlowMaterial(0xffc36e, 0.12);
    windowGlowMats.push(wMat);
    const pane = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.12, 0.19), wMat);
    wg.add(pane);
    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.18, 0.22), darkWoodMat);
    const mullionH = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.07, 0.22), darkWoodMat);
    wg.add(mullionV, mullionH);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.14, 0.32), snowMat);
    sill.position.set(0, -0.74, 0.08);
    wg.add(sill);
    house.add(wg);
  });

  // House Roofline & Porch Garland Fairy Lights
  const houseLights = [];
  function addLightStrand(points, colorHex = 0xffd27d) {
    points.forEach((p, idx) => {
      const mat = new THREE.MeshBasicMaterial({
        color: idx % 3 === 0 ? 0xff7062 : idx % 3 === 1 ? colorHex : 0x7effb2,
        transparent: true,
        opacity: 0.12,
      });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), mat);
      bulb.position.copy(p);
      bulb.userData = {
        phase: Math.random() * Math.PI * 2,
        baseColor: mat.color.clone(),
      };
      house.add(bulb);
      houseLights.push(bulb);
    });
  }

  const eavePoints = [];
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const x = -5.2 + t * 10.4;
    const y = 5.15 - Math.sin(t * Math.PI * 2) * 0.05;
    eavePoints.push(new THREE.Vector3(x, y, 3.35));
  }
  addLightStrand(eavePoints);

  const gablePoints = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const x = -5.1 + t * 5.1;
    const y = 5.2 + t * 3.05;
    gablePoints.push(new THREE.Vector3(x, y, 3.55));
  }
  for (let i = 1; i <= 12; i++) {
    const t = i / 12;
    const x = t * 5.1;
    const y = 8.25 - t * 3.05;
    gablePoints.push(new THREE.Vector3(x, y, 3.55));
  }
  addLightStrand(gablePoints, 0xffe4a0);

  // Mid-beam continuous draped evergreen garland with red bows
  const swagPoints = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const x = -4.8 + t * 9.6;
    const swag = Math.abs(Math.sin(t * Math.PI * 4)) * -0.28;
    swagPoints.push(new THREE.Vector3(x, 2.86 + swag, 3.26));
  }
  const swagCurve = new THREE.CatmullRomCurve3(swagPoints);
  const swagMesh = new THREE.Mesh(
    new THREE.TubeGeometry(swagCurve, 64, 0.14, 8, false),
    pineMat
  );
  house.add(swagMesh);

  for (let i = 0; i <= 4; i++) {
    const x = -4.8 + i * 2.4;
    const miniBow = new THREE.Group();
    miniBow.position.set(x, 2.82, 3.4);
    const loopL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), redMat);
    loopL.scale.set(1.2, 0.8, 0.5);
    loopL.position.x = -0.1;
    const loopR = loopL.clone();
    loopR.position.x = 0.1;
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), goldMat);
    knot.position.z = 0.04;
    miniBow.add(loopL, loopR, knot);
    house.add(miniBow);
  }
  const midStrand = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const swag = Math.abs(Math.sin(t * Math.PI * 4)) * -0.28;
    midStrand.push(new THREE.Vector3(-4.6 + t * 9.2, 2.82 + swag, 3.42));
  }
  addLightStrand(midStrand, 0xffd07a);

  // Warm house spill light
  const houseGlowLight = new THREE.PointLight(0xffb45c, 0, 22, 1.5);
  houseGlowLight.position.set(-1.2, 3.5, -1.8);
  scene.add(houseGlowLight);

  // ---- Grand Decorated Christmas Tree NEAR the House ----
  const treeGroup = new THREE.Group();
  treeGroup.position.set(4.15, 0, -1.6);
  scene.add(treeGroup);

  // Tree trunk
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 1.15, 10), darkWoodMat);
  trunk.position.y = 0.58;
  treeGroup.add(trunk);

  // Circular stone & snow tree ring base
  const treeRing = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.16, 10, 28), stoneMat);
  treeRing.rotation.x = Math.PI / 2;
  treeRing.position.y = 0.1;
  treeGroup.add(treeRing);

  // Multi-tiered lush evergreen boughs with snowy tips
  const tiers = [
    { r: 2.35, h: 2.05, y: 1.85 },
    { r: 1.95, h: 1.9, y: 2.98 },
    { r: 1.52, h: 1.72, y: 4.02 },
    { r: 1.12, h: 1.52, y: 4.95 },
    { r: 0.72, h: 1.28, y: 5.75 },
  ];
  tiers.forEach((tier, i) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(tier.r, tier.h, 14), pineMat);
    cone.position.y = tier.y;
    cone.rotation.y = i * 0.45;
    cone.castShadow = true;
    treeGroup.add(cone);

    // Light snow cap rim
    const snowRim = new THREE.Mesh(
      new THREE.ConeGeometry(tier.r * 0.94, tier.h * 0.34, 14),
      new THREE.MeshStandardMaterial({ color: 0xe2ebfa, roughness: 0.9 })
    );
    snowRim.position.y = tier.y + tier.h * 0.34;
    snowRim.rotation.y = i * 0.45;
    treeGroup.add(snowRim);
  });

  // Spiraling Golden Garland
  const garlandPoints = [];
  for (let i = 0; i <= 65; i++) {
    const t = i / 65;
    const angle = t * Math.PI * 2 * 4.5;
    const y = 1.15 + t * 4.85;
    const radius = (1 - t) * 2.15 + 0.18;
    garlandPoints.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
  }
  const garlandCurve = new THREE.CatmullRomCurve3(garlandPoints);
  const garlandMesh = new THREE.Mesh(
    new THREE.TubeGeometry(garlandCurve, 90, 0.055, 6, false),
    new THREE.MeshStandardMaterial({
      color: 0xffd272,
      emissive: 0xff9e2c,
      emissiveIntensity: 0.06,
      metalness: 0.75,
      roughness: 0.25,
    })
  );
  treeGroup.add(garlandMesh);

  // Colorful glossy ornaments & twinkling fairy lights on the tree
  const baubleColors = [0xd62828, 0xffd166, 0x2a9d8f, 0x4ea8de, 0xf8f9fa];
  const treeLights = [];
  const treeBaubles = [];

  for (let i = 0; i < 42; i++) {
    const t = 0.08 + (i / 42) * 0.84;
    const angle = i * 2.39996; // Golden angle distribution
    const y = 1.15 + t * 4.85;
    const r = (1 - t) * 2.12 + 0.15;

    const col = baubleColors[i % baubleColors.length];
    const bMat = new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 0.04,
      metalness: 0.55,
      roughness: 0.22,
    });
    const bauble = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 10), bMat);
    bauble.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
    treeGroup.add(bauble);
    treeBaubles.push(bauble);
  }

  for (let i = 0; i < 58; i++) {
    const t = 0.05 + (i / 58) * 0.9;
    const angle = i * 1.9 + 0.4;
    const y = 1.05 + t * 5.05;
    const r = (1 - t) * 2.18 + 0.18;
    const col = [0xffe08a, 0xff7566, 0x80ffcb, 0x99d6ff][i % 4];
    const lMat = new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: 0.1,
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), lMat);
    bulb.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
    bulb.userData = { phase: Math.random() * Math.PI * 2, heightRatio: t };
    treeGroup.add(bulb);
    treeLights.push(bulb);
  }

  // Radiant 8-point Star Topper
  const topperGroup = new THREE.Group();
  topperGroup.position.set(0, 6.55, 0);
  const starMat = new THREE.MeshStandardMaterial({
    color: 0xffe49e,
    emissive: 0xffb733,
    emissiveIntensity: 0.15,
    metalness: 0.65,
    roughness: 0.2,
  });
  const starA = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), starMat);
  starA.scale.set(0.75, 1.25, 0.32);
  const starB = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), starMat);
  starB.scale.set(1.25, 0.75, 0.32);
  topperGroup.add(starA, starB);

  const topperHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: starTex,
      color: 0xffd27a,
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  topperHalo.scale.set(3.4, 3.4, 1);
  topperGroup.add(topperHalo);
  treeGroup.add(topperGroup);

  const treePointLight = new THREE.PointLight(0xffca6b, 0, 16, 1.4);
  treePointLight.position.set(4.15, 3.8, -0.2);
  scene.add(treePointLight);

  // Wrapped Gift Boxes beneath the Christmas tree
  const giftSpecs = [
    [-1.1, 0.32, 1.2, 0.65, 0.64, 0.65, 0xc8262d, 0xffd166],
    [0.85, 0.28, 1.35, 0.72, 0.56, 0.54, 0x1d6a4c, 0xffd166],
    [-0.2, 0.24, 1.65, 0.54, 0.48, 0.54, 0x2f6cb0, 0xf8f9fa],
    [1.35, 0.36, 0.6, 0.68, 0.72, 0.68, 0xd89f32, 0xc8262d],
    [-1.45, 0.26, 0.3, 0.56, 0.52, 0.56, 0x8d345c, 0xffe09c],
    [0.15, 0.2, 1.15, 0.44, 0.4, 0.44, 0xf4ede1, 0xc8262d],
  ];
  giftSpecs.forEach(([x, y, z, w, h, d, boxCol, ribCol]) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = Math.random() * 0.6 - 0.3;
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color: boxCol, roughness: 0.42 })
    );
    const ribMat = new THREE.MeshStandardMaterial({ color: ribCol, roughness: 0.28, metalness: 0.5 });
    const rib1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, h + 0.03, 0.1), ribMat);
    const rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, h + 0.03, d + 0.03), ribMat);
    const bowTop = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.035, 6, 12), ribMat);
    bowTop.position.set(0, h / 2 + 0.06, 0);
    bowTop.rotation.x = Math.PI / 2;
    g.add(box, rib1, rib2, bowTop);
    treeGroup.add(g);
  });

  // ---- Cute Snowmen ----
  function createSnowman(x, z, rotY = 0) {
    const sm = new THREE.Group();
    sm.position.set(x, 0, z);
    sm.rotation.y = rotY;
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xebf2fc, roughness: 0.85 });
    const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 14), whiteMat);
    b1.position.y = 0.54;
    const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 14), whiteMat);
    b2.position.y = 1.32;
    const b3 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), whiteMat);
    b3.position.y = 1.92;
    // Scarf
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.09, 8, 18), redMat);
    scarf.position.y = 1.66;
    scarf.rotation.x = Math.PI / 2;
    // Carrot nose
    const nose = new THREE.Mesh(
      new THREE.ConeGeometry(0.055, 0.28, 8),
      new THREE.MeshStandardMaterial({ color: 0xf47b20, roughness: 0.6 })
    );
    nose.position.set(0, 1.92, 0.36);
    nose.rotation.x = Math.PI / 2;
    // Top hat
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 14), darkWoodMat);
    brim.position.y = 2.18;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.38, 14), darkWoodMat);
    crown.position.y = 2.38;
    const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.226, 0.226, 0.07, 14), redMat);
    hatBand.position.y = 2.24;
    // Eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x161922 });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), eyeMat);
    eyeL.position.set(-0.1, 2.0, 0.27);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.1;

    sm.add(b1, b2, b3, scarf, nose, brim, crown, hatBand, eyeL, eyeR);
    scene.add(sm);
    return sm;
  }
  createSnowman(-4.8, -0.5, 0.45);
  createSnowman(7.2, -3.1, -0.35);

  // ---- Candy Cane Pathway Stakes ----
  const caneMat = new THREE.MeshStandardMaterial({ map: candyTex, roughness: 0.35 });
  const caneCoords = [
    [-1.65, 5.2], [1.65, 5.2],
    [-1.75, 2.2], [1.75, 2.2],
    [-1.9, -0.8], [1.65, -0.8],
  ];
  caneCoords.forEach(([x, z], idx) => {
    const cane = new THREE.Group();
    cane.position.set(x, 0, z);
    cane.rotation.y = idx % 2 === 0 ? 0 : Math.PI;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.1, 10), caneMat);
    shaft.position.y = 0.55;
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.07, 8, 14, Math.PI), caneMat);
    hook.position.set(0.18, 1.1, 0);
    cane.add(shaft, hook);
    scene.add(cane);
  });

  // ---- Foreground Ornate Brass Christmas Lantern (Beat 1 Target!) ----
  function createLantern(x, z, scale = 1) {
    const lg = new THREE.Group();
    lg.position.set(x, 0, z);
    lg.scale.setScalar(scale);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 0.18, 6), goldMat);
    base.position.y = 0.09;
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xffebcc,
      emissive: 0xffa83c,
      emissiveIntensity: 0.06,
      transparent: true,
      opacity: 0.78,
      roughness: 0.2,
    });
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.62, 6), glassMat);
    glass.position.y = 0.49;

    const flameMat = new THREE.MeshBasicMaterial({
      color: 0xffd27a,
      transparent: true,
      opacity: 0,
    });
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.3, 8), flameMat);
    flame.position.y = 0.45;

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.28, 6), goldMat);
    cap.position.y = 0.94;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.025, 6, 14), goldMat);
    handle.position.y = 1.16;

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: starTex,
        color: 0xffb35c,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    halo.position.y = 0.5;
    halo.scale.set(2.8, 2.8, 1);

    const light = new THREE.PointLight(0xffb35c, 0, 10, 1.5);
    light.position.y = 0.6;

    lg.add(base, glass, flame, cap, handle, halo, light);
    scene.add(lg);
    return { group: lg, glassMat, flame, flameMat, halo, light };
  }

  const heroLantern = createLantern(0, 6.2, 1.18);
  const pathLanterns = [
    heroLantern,
    createLantern(-2.2, 3.6, 0.8),
    createLantern(2.2, 3.6, 0.8),
    createLantern(-2.4, -2.5, 0.85),
    createLantern(1.4, -2.5, 0.85),
  ];

  // ---- Courtyard Stone Gate Pillars (camera pulls past these in Finale!) ----
  const pillarPositions = [
    [-6.6, 7.6],
    [6.6, 7.6],
  ];
  pillarPositions.forEach(([x, z]) => {
    const pg = new THREE.Group();
    pg.position.set(x, 0, z);
    const col = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.8, 1.15), stoneMat);
    col.position.y = 1.4;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.28, 1.42), snowMat);
    cap.position.y = 2.94;
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), goldMat);
    finial.position.y = 3.3;
    pg.add(col, cap, finial);
    scene.add(pg);
  });

  // ---- Surrounding Snowy Pine Forest ----
  function createBgPine(x, z, s = 1) {
    const tg = new THREE.Group();
    tg.position.set(x, 0, z);
    tg.scale.setScalar(s);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.9, 7), darkWoodMat);
    tr.position.y = 0.45;
    tg.add(tr);
    [1.6, 2.6, 3.5].forEach((y, i) => {
      const r = 1.5 - i * 0.34;
      const c = new THREE.Mesh(new THREE.ConeGeometry(r, 1.65 - i * 0.15, 9), pineMat);
      c.position.y = y;
      tg.add(c);
      const sn = new THREE.Mesh(new THREE.ConeGeometry(r * 0.86, 0.45, 9), snowMat);
      sn.position.y = y + 0.56;
      tg.add(sn);
    });
    scene.add(tg);
  }
  const forestCoords = [
    [-11, -10, 1.2], [-14, -6, 1.0], [-9.5, -14, 1.4], [-17, -14, 1.5],
    [10, -8, 1.3], [13.5, -5, 1.0], [9.8, -14, 1.45], [16, -13, 1.55],
    [-12, 1.5, 0.95], [11.5, 2.0, 0.9], [-18, -2, 1.35], [18, -3, 1.25],
    [1, -18, 1.55], [-5, -17, 1.35], [6.5, -17, 1.25],
  ];
  forestCoords.forEach(([x, z, s]) => createBgPine(x, z, s));

  // ---- Floating Wishing Star / Beacon (Beat 3 Target above the Tree) ----
  const wishStarGroup = new THREE.Group();
  wishStarGroup.position.set(4.15, 7.65, -1.6);
  wishStarGroup.visible = false;
  const wishOrbMat = new THREE.MeshBasicMaterial({ color: 0xffe9b0 });
  const wishOrbA = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), wishOrbMat);
  wishOrbA.scale.set(0.6, 1.3, 0.28);
  const wishOrbB = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), wishOrbMat);
  wishOrbB.scale.set(1.3, 0.6, 0.28);
  const wishHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: starTex,
      color: 0xffc668,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  wishHalo.scale.set(3.6, 3.6, 1);
  wishStarGroup.add(wishOrbA, wishOrbB, wishHalo);
  scene.add(wishStarGroup);

  // Shooting beacon beam when summoning Santa
  const beaconMat = new THREE.MeshBasicMaterial({
    color: 0xffe29c,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.45, 28, 12, 1, true), beaconMat);
  beacon.position.set(4.15, 21, -1.6);
  scene.add(beacon);

  // State targets for smooth transitions
  const state = {
    lanternProgress: 0,
    treeProgress: 0,
    wishVisible: false,
    beaconFlash: 0,
  };

  function update(time, dt) {
    auroraMats.forEach((m) => (m.uniforms.uTime.value = time));

    // Gentle chimney smoke drift
    smokePuffs.forEach((puff) => {
      const p = (time * 0.14 + puff.userData.phase) % 1;
      puff.position.set(
        -2.8 + Math.sin(p * 4 + time * 0.6) * 0.45 + p * 1.1,
        9.1 + p * 4.5,
        -0.8
      );
      const scale = 0.9 + p * 2.4;
      puff.scale.set(scale, scale, 1);
      puff.material.opacity = Math.sin(p * Math.PI) * 0.22;
    });

    // Lantern & House illumination cascade
    const lp = state.lanternProgress;
    pathLanterns.forEach((lan, idx) => {
      const stagger = idx === 0 ? 0 : 0.18 + idx * 0.1;
      const local = THREE.MathUtils.clamp((lp - stagger) / (1 - stagger), 0, 1);
      const flicker = 0.88 + Math.sin(time * 9 + idx * 1.9) * 0.12;
      lan.flameMat.opacity = local;
      lan.flame.scale.set(0.9 + local * 0.2, (0.85 + local * 0.35) * flicker, 0.9 + local * 0.2);
      lan.glassMat.emissiveIntensity = 0.05 + local * 0.58 * flicker;
      lan.halo.material.opacity = local * 0.35 * flicker;
      lan.light.intensity = local * (idx === 0 ? 2.6 : 1.35) * flicker;
    });

    // House windows & string lights (rich cozy amber, not blown-out white)
    const winLevel = THREE.MathUtils.clamp((lp - 0.18) / 0.82, 0, 1);
    windowGlowMats.forEach((m, i) => {
      m.emissiveIntensity = 0.06 + winLevel * (i === 0 ? 0.48 : 0.44);
    });
    houseGlowLight.intensity = winLevel * 2.1;

    houseLights.forEach((bulb, i) => {
      const twinkle = 0.68 + 0.32 * Math.sin(time * 4.2 + bulb.userData.phase);
      bulb.material.opacity = 0.12 + winLevel * 0.88 * twinkle;
      const sc = 0.9 + winLevel * 0.28 * twinkle;
      bulb.scale.setScalar(sc);
    });

    // Christmas tree lighting & twinkling cascade
    const tp = state.treeProgress;
    garlandMesh.material.emissiveIntensity = 0.06 + tp * 0.65;
    treeBaubles.forEach((b, i) => {
      const local = THREE.MathUtils.clamp((tp - i * 0.01) / 0.5, 0, 1);
      b.material.emissiveIntensity = 0.04 + local * 0.55;
    });
    treeLights.forEach((bulb) => {
      const h = bulb.userData.heightRatio;
      const local = THREE.MathUtils.clamp((tp - h * 0.55) / 0.45, 0, 1);
      const twinkle = 0.58 + 0.42 * Math.sin(time * 5.5 + bulb.userData.phase);
      bulb.material.opacity = 0.1 + local * 0.9 * twinkle;
      bulb.scale.setScalar(0.85 + local * 0.45 * twinkle);
    });
    const topperLocal = THREE.MathUtils.clamp((tp - 0.5) / 0.5, 0, 1);
    starMat.emissiveIntensity = 0.15 + topperLocal * 0.85;
    topperHalo.material.opacity = 0.06 + topperLocal * 0.48;
    const topperPulse = 1 + Math.sin(time * 3.4) * 0.08 * topperLocal;
    topperGroup.scale.setScalar(topperPulse);
    topperGroup.rotation.y = time * 0.45;
    treePointLight.intensity = tp * 2.6;

    // Wishing star above tree
    wishStarGroup.visible = state.wishVisible;
    if (state.wishVisible) {
      wishStarGroup.position.y = 7.65 + Math.sin(time * 2.5) * 0.22;
      wishStarGroup.rotation.y = time * 1.1;
      const s = 3.2 + Math.sin(time * 4.0) * 0.45;
      wishHalo.scale.set(s, s, 1);
    }

    // Summon beacon fade
    if (state.beaconFlash > 0) {
      state.beaconFlash = Math.max(0, state.beaconFlash - dt * 0.85);
      beaconMat.opacity = state.beaconFlash * 0.68;
      const w = 0.4 + (1 - state.beaconFlash) * 1.5;
      beacon.scale.set(w, 1, w);
    }
  }

  return {
    starTex,
    state,
    targets: {
      lantern: new THREE.Vector3(0, 0.56, 6.2),
      tree: new THREE.Vector3(4.15, 3.7, -1.6),
      wishStar: new THREE.Vector3(4.15, 7.65, -1.6),
    },
    update,
  };
}
