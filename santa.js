import * as THREE from 'three';

// Builds Santa Claus in his ornate sleigh pulled by an articulated galloping white flying horse
// with taut golden reins, flowing mane & tail, gift sack, and shimmering golden stardust trail.

export function createSantaAndHorse(scene, starTex) {
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);

  // Materials
  const horseMat = new THREE.MeshStandardMaterial({
    color: 0xf4f7fc,
    roughness: 0.48,
    metalness: 0.08,
  });
  const maneMat = new THREE.MeshStandardMaterial({
    color: 0xffe4ad,
    emissive: 0xffc668,
    emissiveIntensity: 0.28,
    roughness: 0.4,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xffca5a,
    emissive: 0xff9e2c,
    emissiveIntensity: 0.45,
    metalness: 0.82,
    roughness: 0.22,
  });
  const sleighRedMat = new THREE.MeshStandardMaterial({
    color: 0xc8222a,
    emissive: 0x5c090e,
    emissiveIntensity: 0.35,
    roughness: 0.32,
    metalness: 0.25,
  });
  const santaRedMat = new THREE.MeshStandardMaterial({
    color: 0xd62828,
    emissive: 0x500a0a,
    emissiveIntensity: 0.25,
    roughness: 0.6,
  });
  const furMat = new THREE.MeshStandardMaterial({
    color: 0xf9f9fc,
    roughness: 0.85,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xf6c9a9,
    roughness: 0.7,
  });
  const sackMat = new THREE.MeshStandardMaterial({
    color: 0x7c502c,
    roughness: 0.88,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x1a1a22,
    roughness: 0.7,
  });

  // Soft golden aura light traveling with Santa
  const auraLight = new THREE.PointLight(0xffbe63, 2.0, 14, 1.5);
  auraLight.position.set(0.4, 0.8, 0);
  root.add(auraLight);

  // Subtle glow halo behind the sleigh & reindeer so they stand out cleanly against the night sky
  const glowSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: starTex,
      color: 0xffc86b,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  glowSprite.scale.set(8.2, 3.8, 1);
  glowSprite.position.set(0.6, 0.45, 0);
  root.add(glowSprite);

  // =========================================================================
  // 1. GALLOPING WHITE FLYING HORSE (facing +X)
  // =========================================================================
  const horse = new THREE.Group();
  horse.position.set(2.55, 0.2, 0);
  root.add(horse);

  // Torso (horizontal capsule-like body)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 1.15, 8, 14), horseMat);
  torso.rotation.z = Math.PI / 2;
  horse.add(torso);

  // Chest swell
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 12), horseMat);
  chest.position.set(0.58, 0.04, 0);
  horse.add(chest);

  // Festive red-and-gold saddlecloth
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.48, 0.96), sleighRedMat);
  saddle.position.set(-0.08, 0.26, 0);
  horse.add(saddle);
  const saddleTrim = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.09, 1.0), goldMat);
  saddleTrim.position.set(-0.08, 0.04, 0);
  horse.add(saddleTrim);

  // Golden harness ring around chest
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.055, 8, 18), goldMat);
  collar.rotation.y = Math.PI / 2;
  collar.position.set(0.65, 0.06, 0);
  horse.add(collar);

  // Arching neck
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0.68, 0.24, 0);
  horse.add(neckPivot);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 1.05, 12), horseMat);
  neck.position.set(0.24, 0.46, 0);
  neck.rotation.z = -0.52;
  neckPivot.add(neck);

  // Soft fluffy white chest ruff (reindeer winter coat!)
  const chestRuff = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), furMat);
  chestRuff.scale.set(0.85, 1.15, 0.92);
  chestRuff.position.set(0.14, 0.14, 0);
  neckPivot.add(chestRuff);

  // Head & snout
  const headGroup = new THREE.Group();
  headGroup.position.set(0.58, 0.92, 0);
  neckPivot.add(headGroup);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), horseMat);
  headGroup.add(cranium);

  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.56, 10), horseMat);
  snout.position.set(0.32, -0.1, 0);
  snout.rotation.z = -1.25;
  headGroup.add(snout);

  // Perked reindeer ears (angled slightly outward)
  const earGeo = new THREE.ConeGeometry(0.065, 0.28, 6);
  const earL = new THREE.Mesh(earGeo, horseMat);
  earL.position.set(-0.08, 0.26, 0.16);
  earL.rotation.set(0.35, 0, -0.2);
  const earR = earL.clone();
  earR.position.z = -0.16;
  earR.rotation.x = -0.35;
  headGroup.add(earL, earR);

  // Branching golden-ivory reindeer antlers (tall & prominent against the night sky)
  const antlerMat = new THREE.MeshStandardMaterial({
    color: 0xfff0c8,
    emissive: 0xe6b65a,
    emissiveIntensity: 0.42,
    roughness: 0.38,
  });
  function createAntler(side) {
    const antler = new THREE.Group();
    antler.position.set(-0.06, 0.24, side * 0.11);
    const mainBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.055, 0.95, 7), antlerMat);
    mainBeam.position.set(-0.18, 0.44, side * 0.15);
    mainBeam.rotation.set(side * 0.35, 0, 0.36);
    antler.add(mainBeam);

    const tine1 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.034, 0.4, 7), antlerMat);
    tine1.position.set(-0.01, 0.48, side * 0.22);
    tine1.rotation.set(side * 0.25, 0, -0.45);
    antler.add(tine1);

    const tine2 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.03, 0.45, 7), antlerMat);
    tine2.position.set(-0.26, 0.68, side * 0.27);
    tine2.rotation.set(side * 0.45, 0, -0.18);
    antler.add(tine2);

    const tine3 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.028, 0.36, 7), antlerMat);
    tine3.position.set(-0.42, 0.62, side * 0.24);
    tine3.rotation.set(side * 0.3, 0, 0.65);
    antler.add(tine3);

    headGroup.add(antler);
  }
  createAntler(1);
  createAntler(-1);

  // Softly glowing Rudolph-style nose tip + warm red halo
  const noseMat = new THREE.MeshBasicMaterial({ color: 0xff5a5f });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.088, 10, 10), noseMat);
  nose.position.set(0.6, -0.2, 0);
  headGroup.add(nose);
  const noseHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: starTex,
      color: 0xff6b6b,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  noseHalo.position.set(0.62, -0.2, 0);
  noseHalo.scale.set(0.9, 0.9, 1);
  headGroup.add(noseHalo);

  // Golden bridle strap
  const bridle = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 6, 14), goldMat);
  bridle.position.set(0.3, -0.09, 0);
  bridle.rotation.y = Math.PI / 2;
  bridle.rotation.x = 0.28;
  headGroup.add(bridle);

  // Fluffy white reindeer tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(-0.82, 0.16, 0);
  horse.add(tailPivot);
  const tailPuff = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), furMat);
  tailPuff.scale.set(1.25, 0.9, 0.9);
  tailPuff.position.set(-0.14, 0.04, 0);
  tailPivot.add(tailPuff);

  // Graceful glowing wings (subtle celestial horse wings!)
  function createWing(side) {
    const wingPivot = new THREE.Group();
    wingPivot.position.set(0.28, 0.42, side * 0.34);
    const wingMat = new THREE.MeshBasicMaterial({
      color: 0xffeec4,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.quadraticCurveTo(-0.4, 0.9, -1.35, 1.05);
    wingShape.quadraticCurveTo(-1.1, 0.55, -0.88, 0.4);
    wingShape.quadraticCurveTo(-1.05, 0.2, -0.65, 0.02);
    wingShape.closePath();

    const wingGeo = new THREE.ShapeGeometry(wingShape);
    const wingMesh = new THREE.Mesh(wingGeo, wingMat);
    wingMesh.rotation.y = side * 0.35;
    wingMesh.rotation.x = side * -0.45;
    wingPivot.add(wingMesh);
    horse.add(wingPivot);
    return wingPivot;
  }
  const wingL = createWing(1);
  const wingR = createWing(-1);

  // Four articulated galloping legs
  function createLeg(x, z) {
    const hip = new THREE.Group();
    hip.position.set(x, -0.25, z);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.085, 0.58, 8), horseMat);
    upper.position.y = -0.28;
    hip.add(upper);

    const knee = new THREE.Group();
    knee.position.y = -0.56;
    hip.add(knee);

    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.52, 8), horseMat);
    lower.position.y = -0.26;
    knee.add(lower);

    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.12, 8), goldMat);
    hoof.position.y = -0.54;
    knee.add(hoof);

    horse.add(hip);
    return { hip, knee };
  }
  const legs = {
    fl: createLeg(0.56, 0.28),
    fr: createLeg(0.56, -0.28),
    bl: createLeg(-0.56, 0.28),
    br: createLeg(-0.56, -0.28),
  };

  // =========================================================================
  // 2. SANTA'S ORNATE RED-AND-GOLD SLEIGH
  // =========================================================================
  const sleigh = new THREE.Group();
  sleigh.position.set(-1.15, -0.1, 0);
  root.add(sleigh);

  // Curved golden runners
  [-0.58, 0.58].forEach((z) => {
    const runnerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.35, -0.45, z),
      new THREE.Vector3(-0.3, -0.48, z),
      new THREE.Vector3(0.95, -0.46, z),
      new THREE.Vector3(1.42, -0.22, z),
      new THREE.Vector3(1.32, 0.05, z),
    ]);
    const runner = new THREE.Mesh(new THREE.TubeGeometry(runnerCurve, 22, 0.055, 7, false), goldMat);
    sleigh.add(runner);

    // Struts connecting runners to sleigh body
    [-0.65, 0.45].forEach((sx) => {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.45, 6), goldMat);
      strut.position.set(sx, -0.24, z);
      sleigh.add(strut);
    });
  });

  // Sleigh body base
  const sleighBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.52, 1.24), sleighRedMat);
  sleighBase.position.set(-0.08, 0.14, 0);
  sleigh.add(sleighBase);

  // Curved high back rest
  const backRest = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.92, 1.24), sleighRedMat);
  backRest.position.set(-1.05, 0.55, 0);
  backRest.rotation.z = 0.25;
  sleigh.add(backRest);

  // Gold side trim rails
  [-0.62, 0.62].forEach((z) => {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.09, 0.08), goldMat);
    trim.position.set(-0.08, 0.42, z);
    sleigh.add(trim);
  });

  // Bulging Brown Gift Sack overflowing with presents
  const sack = new THREE.Mesh(new THREE.SphereGeometry(0.54, 12, 10), sackMat);
  sack.scale.set(0.95, 1.05, 1.0);
  sack.position.set(-0.62, 0.72, 0);
  sleigh.add(sack);

  const giftColors = [0x2a9d8f, 0xffd166, 0x4ea8de];
  giftColors.forEach((col, i) => {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.28, 0.28),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 })
    );
    box.position.set(-0.62 + (i - 1) * 0.2, 1.18 + (i === 1 ? 0.08 : 0), (i - 1) * 0.16);
    box.rotation.set(0.2 * i, 0.4 * i, 0.15);
    sleigh.add(box);
  });

  // =========================================================================
  // 3. SANTA CLAUS
  // =========================================================================
  const santa = new THREE.Group();
  santa.position.set(0.22, 0.52, 0);
  sleigh.add(santa);

  // Plump red coat torso
  const coat = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), santaRedMat);
  coat.scale.set(0.95, 1.12, 1.0);
  coat.position.y = 0.26;
  santa.add(coat);

  // Black belt & gold buckle
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.1, 14), darkMat);
  belt.position.y = 0.22;
  santa.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.14), goldMat);
  buckle.position.set(0.39, 0.22, 0);
  santa.add(buckle);

  // Fur collar
  const collarFur = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.08, 8, 16), furMat);
  collarFur.rotation.x = Math.PI / 2;
  collarFur.position.y = 0.64;
  santa.add(collarFur);

  // Head
  const sHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), skinMat);
  sHead.position.y = 0.86;
  santa.add(sHead);

  // Fluffy white beard
  const beard = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), furMat);
  beard.scale.set(0.92, 1.1, 0.96);
  beard.position.set(0.13, 0.72, 0);
  santa.add(beard);

  // Pointed Santa Hat with bobbing pom-pom
  const hatPivot = new THREE.Group();
  hatPivot.position.set(0, 1.02, 0);
  santa.add(hatPivot);

  const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.065, 8, 14), furMat);
  hatBrim.rotation.x = Math.PI / 2;
  hatPivot.add(hatBrim);

  const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.56, 12), santaRedMat);
  hatCone.position.set(-0.12, 0.22, 0);
  hatCone.rotation.z = 0.45;
  hatPivot.add(hatCone);

  const pomPom = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), furMat);
  pomPom.position.set(-0.28, 0.46, 0);
  hatPivot.add(pomPom);

  // Waving arm!
  const waveArmPivot = new THREE.Group();
  waveArmPivot.position.set(0.05, 0.55, 0.36);
  santa.add(waveArmPivot);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.48, 8), santaRedMat);
  arm.position.set(0, 0.22, 0.06);
  arm.rotation.x = -0.35;
  const glove = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), furMat);
  glove.position.set(0, 0.45, 0.14);
  waveArmPivot.add(arm, glove);

  // =========================================================================
  // 4. TAUT GOLDEN REINS (connecting horse harness to Santa's sleigh)
  // =========================================================================
  [-0.28, 0.28].forEach((z) => {
    const reinCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.35, 0.65, z),
      new THREE.Vector3(1.1, 0.35, z * 1.15),
      new THREE.Vector3(3.15, 0.45, z * 0.9),
    ]);
    const rein = new THREE.Mesh(new THREE.TubeGeometry(reinCurve, 14, 0.024, 5, false), goldMat);
    root.add(rein);
  });

  // =========================================================================
  // 5. GOLDEN STARDUST TRAIL
  // =========================================================================
  const TRAIL_COUNT = 340;
  const trailPositions = new Float32Array(TRAIL_COUNT * 3);
  const trailAlphas = new Float32Array(TRAIL_COUNT);
  const trailVelocities = [];
  for (let i = 0; i < TRAIL_COUNT; i++) {
    trailPositions[i * 3 + 1] = -999;
    trailAlphas[i] = 0;
    trailVelocities.push(new THREE.Vector3());
  }
  const trailGeo = new THREE.BufferGeometry();
  trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
  const trailMat = new THREE.PointsMaterial({
    color: 0xffdf8c,
    size: 1.05,
    map: starTex,
    transparent: true,
    opacity: 0.96,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const trailPoints = new THREE.Points(trailGeo, trailMat);
  scene.add(trailPoints);
  let trailCursor = 0;

  // Animation state
  let active = false;
  let flightTime = 0;

  function launch() {
    active = true;
    flightTime = 0;
    root.visible = true;
  }

  function reset() {
    active = false;
    flightTime = 0;
    root.visible = false;
    for (let i = 0; i < TRAIL_COUNT; i++) {
      trailPositions[i * 3 + 1] = -999;
      trailAlphas[i] = 0;
    }
    trailGeo.attributes.position.needsUpdate = true;
  }

  // ---- Escort White Reindeer Team (sweeping V-formation like the reference!) ----
  const escortSpecs = [
    { x: 1.5, y: 0.1, z: -1.15, scale: 0.78, phase: 1.1 },
    { x: 1.5, y: 0.1, z: 1.15, scale: 0.78, phase: 2.3 },
    { x: 3.7, y: 0.25, z: -1.0, scale: 0.74, phase: 3.4 },
    { x: 3.7, y: 0.25, z: 1.0, scale: 0.74, phase: 4.5 },
  ];
  const escorts = escortSpecs.map((spec) => {
    const clone = horse.clone();
    clone.position.set(spec.x, spec.y, spec.z);
    clone.scale.setScalar(spec.scale);
    root.add(clone);
    // Connect golden tether back to sleigh
    const tetherCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.35, 0.52, spec.z * 0.28),
      new THREE.Vector3(spec.x * 0.5, 0.28, spec.z * 0.65),
      new THREE.Vector3(spec.x + 0.35, spec.y + 0.28, spec.z),
    ]);
    root.add(new THREE.Mesh(new THREE.TubeGeometry(tetherCurve, 12, 0.018, 5, false), goldMat));
    return { mesh: clone, baseY: spec.y, phase: spec.phase };
  });

  // Gentle bob & escort staggered glide
  function updateEscorts(time) {
    escorts.forEach((e) => {
      e.mesh.position.y = e.baseY + Math.sin(time * 10.5 + e.phase) * 0.14;
      e.mesh.rotation.z = Math.sin(time * 5.2 + e.phase) * 0.06;
    });
  }

  // Smooth soaring sky path from left-horizon past moon over the house & tree, then looping gracefully
  function getFlightPosition(t) {
    // First dramatic sweep: 0..10s across the sky over the cottage & moon
    if (t < 10.5) {
      const u = t / 10.5;
      const x = THREE.MathUtils.lerp(-24, 21, u);
      const y = 10.2 + Math.sin(u * Math.PI) * 5.2 + Math.sin(u * Math.PI * 3) * 0.45;
      const z = THREE.MathUtils.lerp(-18, -7.5, Math.sin(u * Math.PI * 0.75)) - (1 - Math.sin(u * Math.PI)) * 6;
      return new THREE.Vector3(x, y, z);
    }
    // Gentle continuous celebratory figure-eight / soaring lap in the finale sky
    const loopT = (t - 10.5) * 0.32;
    const x = Math.sin(loopT) * 16;
    const y = 12.8 + Math.sin(loopT * 2) * 1.65;
    const z = -12.5 + Math.cos(loopT) * 3.8;
    return new THREE.Vector3(x, y, z);
  }

  function update(time, dt) {
    if (!active) return;

    flightTime += dt;
    const pos = getFlightPosition(flightTime);
    const nextPos = getFlightPosition(flightTime + 0.08);
    root.position.copy(pos);

    // Orient Santa & reindeer team along velocity vector
    const dir = new THREE.Vector3().subVectors(nextPos, pos).normalize();
    const targetYaw = Math.atan2(-dir.z, dir.x);
    root.rotation.y = targetYaw;
    root.rotation.z = THREE.MathUtils.clamp(dir.y * 0.55, -0.22, 0.28);

    // Slightly larger during dramatic sweep, balanced in finale loop
    const baseScale = flightTime < 10.5 ? 1.08 : 0.92;
    root.scale.setScalar(baseScale);

    // Articulated lead reindeer gallop cycle
    const g = time * 11.5;
    legs.fl.hip.rotation.z = Math.sin(g) * 0.65 + 0.2;
    legs.fl.knee.rotation.z = Math.max(0, -Math.cos(g)) * -0.7;

    legs.fr.hip.rotation.z = Math.sin(g + 0.65) * 0.65 + 0.2;
    legs.fr.knee.rotation.z = Math.max(0, -Math.cos(g + 0.65)) * -0.7;

    legs.bl.hip.rotation.z = Math.sin(g + Math.PI) * 0.68 - 0.15;
    legs.bl.knee.rotation.z = Math.max(0, Math.cos(g + Math.PI)) * 0.62;

    legs.br.hip.rotation.z = Math.sin(g + Math.PI + 0.65) * 0.68 - 0.15;
    legs.br.knee.rotation.z = Math.max(0, Math.cos(g + Math.PI + 0.65)) * 0.62;

    // Gentle bob & neck arch
    horse.position.y = 0.2 + Math.sin(g) * 0.12;
    neckPivot.rotation.z = Math.sin(g - 0.5) * 0.08;
    tailPivot.rotation.z = Math.sin(time * 9) * 0.18;
    updateEscorts(time);

    // Wing flap
    const flap = Math.sin(time * 7.2) * 0.42;
    wingL.rotation.x = flap;
    wingR.rotation.x = -flap;

    // Santa's enthusiastic wave & hat bob
    waveArmPivot.rotation.z = Math.sin(time * 5.2) * 0.45 - 0.15;
    hatPivot.rotation.z = Math.sin(time * 8.0) * 0.08;

    // Emit golden stardust trail particles from horse hooves & sleigh runners
    const worldEmit = new THREE.Vector3(-2.1, -0.25, 0).applyMatrix4(root.matrixWorld);
    for (let k = 0; k < 5; k++) {
      const idx = trailCursor % TRAIL_COUNT;
      trailPositions[idx * 3] = worldEmit.x + (Math.random() - 0.5) * 1.4;
      trailPositions[idx * 3 + 1] = worldEmit.y + (Math.random() - 0.5) * 1.1;
      trailPositions[idx * 3 + 2] = worldEmit.z + (Math.random() - 0.5) * 0.9;
      trailVelocities[idx].set(
        (Math.random() - 0.5) * 0.35,
        -0.35 - Math.random() * 0.4,
        (Math.random() - 0.5) * 0.35
      );
      trailAlphas[idx] = 1.0;
      trailCursor++;
    }

    for (let i = 0; i < TRAIL_COUNT; i++) {
      if (trailAlphas[i] > 0) {
        trailPositions[i * 3] += trailVelocities[i].x * dt;
        trailPositions[i * 3 + 1] += trailVelocities[i].y * dt;
        trailPositions[i * 3 + 2] += trailVelocities[i].z * dt;
        trailAlphas[i] -= dt * 0.38;
        if (trailAlphas[i] <= 0) {
          trailPositions[i * 3 + 1] = -999;
        }
      }
    }
    trailGeo.attributes.position.needsUpdate = true;
  }

  return {
    root,
    launch,
    reset,
    update,
    isActive: () => active,
  };
}
