import * as THREE from 'three';

// 1. Continuous gentle snowfall
// 2. 3D golden particle text in the night sky ("Merry Christmas / from <Name>")
// 3. Celebratory multi-color Christmas fireworks in the sky

function createSnowflakeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const cx = 32;
  const cy = 32;
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 28);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(0.42, 'rgba(242, 248, 255, 0.92)');
  g.addColorStop(0.75, 'rgba(218, 232, 255, 0.35)');
  g.addColorStop(1, 'rgba(200, 220, 255, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, 28, 0, Math.PI * 2);
  ctx.fill();

  // Delicate 6-point crystalline star hint inside the flake
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * 18, cy + Math.sin(a) * 18);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSnowfall(scene, starTex) {
  const flakeTex = createSnowflakeTexture();

  // Layer 1: Fine sparkling background snow
  const count = 1100;
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  const driftOffsets = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 52;
    positions[i * 3 + 1] = Math.random() * 28;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 42;
    speeds[i] = 0.9 + Math.random() * 1.65;
    driftOffsets[i] = Math.random() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: 0xf4f8ff,
    size: 0.32,
    map: flakeTex,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });
  const points = new THREE.Points(geo, mat);
  scene.add(points);

  // Layer 2: Larger fluffy drifting foreground snowflakes
  const bigCount = 140;
  const bigPositions = new Float32Array(bigCount * 3);
  const bigSpeeds = new Float32Array(bigCount);
  const bigPhases = new Float32Array(bigCount);
  for (let i = 0; i < bigCount; i++) {
    bigPositions[i * 3] = (Math.random() - 0.5) * 32;
    bigPositions[i * 3 + 1] = Math.random() * 24;
    bigPositions[i * 3 + 2] = -2 + Math.random() * 22;
    bigSpeeds[i] = 1.15 + Math.random() * 1.1;
    bigPhases[i] = Math.random() * Math.PI * 2;
  }
  const bigGeo = new THREE.BufferGeometry();
  bigGeo.setAttribute('position', new THREE.BufferAttribute(bigPositions, 3));
  const bigMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.62,
    map: starTex,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });
  const bigPoints = new THREE.Points(bigGeo, bigMat);
  scene.add(bigPoints);

  return {
    update(time, dt) {
      for (let i = 0; i < count; i++) {
        positions[i * 3 + 1] -= speeds[i] * dt;
        positions[i * 3] += Math.sin(time * 0.9 + driftOffsets[i]) * 0.45 * dt;
        if (positions[i * 3 + 1] < -0.5) {
          positions[i * 3 + 1] = 26 + Math.random() * 4;
          positions[i * 3] = (Math.random() - 0.5) * 52;
        }
      }
      geo.attributes.position.needsUpdate = true;

      for (let i = 0; i < bigCount; i++) {
        bigPositions[i * 3 + 1] -= bigSpeeds[i] * dt;
        bigPositions[i * 3] += Math.sin(time * 1.15 + bigPhases[i]) * 0.72 * dt;
        if (bigPositions[i * 3 + 1] < -0.5) {
          bigPositions[i * 3 + 1] = 23 + Math.random() * 4;
          bigPositions[i * 3] = (Math.random() - 0.5) * 32;
        }
      }
      bigGeo.attributes.position.needsUpdate = true;
    },
  };
}

// Rasterizes text onto an offscreen canvas and maps bright pixels to 3D particle target points
function sampleTextPoints(line1, line2) {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 300;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';

  if (line2) {
    ctx.font = '700 108px "Playfair Display", Georgia, serif';
    ctx.fillText(line1, canvas.width / 2, 108);
    ctx.font = '600 66px "Playfair Display", Georgia, serif';
    ctx.fillText(line2, canvas.width / 2, 212);
  } else {
    ctx.font = '700 116px "Playfair Display", Georgia, serif';
    ctx.fillText(line1, canvas.width / 2, 150);
  }

  const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const pts = [];
  const step = 5;
  for (let y = 0; y < canvas.height; y += step) {
    for (let x = 0; x < canvas.width; x += step) {
      const alpha = img[(y * canvas.width + x) * 4 + 3];
      if (alpha > 140) {
        pts.push({
          x: (x - canvas.width / 2) * 0.022,
          y: (canvas.height / 2 - y) * 0.022,
        });
      }
    }
  }
  return pts;
}

export function createParticleGreeting(scene, starTex) {
  const MAX_PARTICLES = 2400;
  const positions = new Float32Array(MAX_PARTICLES * 3);
  const targets = new Float32Array(MAX_PARTICLES * 3);
  const scatter = new Float32Array(MAX_PARTICLES * 3);
  const activeFlags = new Uint8Array(MAX_PARTICLES);

  for (let i = 0; i < MAX_PARTICLES; i++) {
    scatter[i * 3] = (Math.random() - 0.5) * 32;
    scatter[i * 3 + 1] = 10 + Math.random() * 14;
    scatter[i * 3 + 2] = -14 + (Math.random() - 0.5) * 10;
    positions[i * 3] = scatter[i * 3];
    positions[i * 3 + 1] = scatter[i * 3 + 1];
    positions[i * 3 + 2] = scatter[i * 3 + 2];
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    color: 0xffe4a8,
    size: 0.42,
    map: starTex,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);

  let morphTarget = 0;
  let morphProgress = 0;
  let currentScale = 1;
  const anchorY = 14.8;
  const anchorZ = -13.5;

  function setName(senderName = '') {
    const clean = (senderName || '').trim();
    const line2 = clean ? `from ${clean}` : '';
    const sampled = sampleTextPoints('Merry Christmas', line2);

    // Shuffle sampled points nicely if more than MAX_PARTICLES
    const stride = Math.max(1, sampled.length / MAX_PARTICLES);
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const sIdx = Math.floor(i * stride);
      if (sIdx < sampled.length) {
        targets[i * 3] = sampled[sIdx].x * currentScale;
        targets[i * 3 + 1] = anchorY + sampled[sIdx].y * currentScale;
        targets[i * 3 + 2] = anchorZ + (Math.random() - 0.5) * 0.25;
        activeFlags[i] = 1;
      } else {
        targets[i * 3] = scatter[i * 3];
        targets[i * 3 + 1] = scatter[i * 3 + 1];
        targets[i * 3 + 2] = scatter[i * 3 + 2];
        activeFlags[i] = 0;
      }
    }
  }

  function setScale(scale, senderName) {
    currentScale = scale;
    setName(senderName);
  }

  setName('');

  return {
    setName,
    setScale,
    show() {
      morphTarget = 1;
    },
    hide() {
      morphTarget = 0;
    },
    update(time, dt) {
      morphProgress += (morphTarget - morphProgress) * Math.min(1, dt * 1.45);
      mat.opacity = THREE.MathUtils.clamp(morphProgress * 1.15, 0, 0.96);

      if (mat.opacity < 0.01) return;

      for (let i = 0; i < MAX_PARTICLES; i++) {
        const ix = i * 3;
        const iy = ix + 1;
        const iz = ix + 2;
        const shimmer = Math.sin(time * 3.1 + i * 0.37) * 0.04;
        positions[ix] += ((THREE.MathUtils.lerp(scatter[ix], targets[ix], morphProgress)) - positions[ix]) * Math.min(1, dt * 3.5);
        positions[iy] += ((THREE.MathUtils.lerp(scatter[iy], targets[iy], morphProgress) + shimmer) - positions[iy]) * Math.min(1, dt * 3.5);
        positions[iz] += ((THREE.MathUtils.lerp(scatter[iz], targets[iz], morphProgress)) - positions[iz]) * Math.min(1, dt * 3.5);
      }
      geo.attributes.position.needsUpdate = true;
    },
  };
}

export function createBokehLights(scene) {
  // Real camera-lens bokeh aperture sprite (soft glowing interior + delicate bright rim)
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const cx = 64;
  const cy = 64;
  const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 56);
  g.addColorStop(0.0, 'rgba(255, 250, 232, 0.36)');
  g.addColorStop(0.55, 'rgba(255, 214, 138, 0.24)');
  g.addColorStop(0.84, 'rgba(255, 228, 165, 0.62)');
  g.addColorStop(0.95, 'rgba(255, 200, 120, 0.14)');
  g.addColorStop(1.0, 'rgba(255, 190, 100, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, 58, 0, Math.PI * 2);
  ctx.fill();
  const bokehTex = new THREE.CanvasTexture(canvas);
  bokehTex.colorSpace = THREE.SRGBColorSpace;

  const group = new THREE.Group();
  scene.add(group);

  const bokehPalette = [0xffcf73, 0xffae42, 0xff6b5c, 0xffe8b3, 0x62f2a8, 0xffd57e];
  const orbs = [];

  for (let i = 0; i < 42; i++) {
    const mat = new THREE.SpriteMaterial({
      map: bokehTex,
      color: bokehPalette[i % bokehPalette.length],
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    const angle = Math.random() * Math.PI * 2;
    const isTreeCluster = i < 20;
    const basePos = isTreeCluster
      ? new THREE.Vector3(
          4.15 + Math.cos(angle) * (0.9 + Math.random() * 2.9),
          1.2 + Math.random() * 5.6,
          -1.6 + Math.sin(angle) * (0.8 + Math.random() * 2.4)
        )
      : new THREE.Vector3(
          (Math.random() - 0.5) * 32,
          2.0 + Math.random() * 14,
          -10 + Math.random() * 14
        );
    sprite.position.copy(basePos);
    const baseSize = isTreeCluster ? 1.1 + Math.random() * 1.9 : 1.8 + Math.random() * 3.4;
    sprite.scale.set(baseSize, baseSize, 1);
    sprite.userData = {
      basePos,
      baseSize,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 0.7,
      isTreeCluster,
      maxOpacity: isTreeCluster ? 0.52 : 0.34,
    };
    group.add(sprite);
    orbs.push(sprite);
  }

  let intensityTarget = 0.08;
  let intensity = 0.08;

  return {
    setIntensity(val) {
      intensityTarget = THREE.MathUtils.clamp(val, 0, 1);
    },
    update(time, dt) {
      intensity += (intensityTarget - intensity) * Math.min(1, dt * 1.6);
      orbs.forEach((sprite) => {
        const d = sprite.userData;
        const pulse = 0.58 + 0.42 * Math.sin(time * d.speed * 2.1 + d.phase);
        const driftX = Math.sin(time * d.speed * 0.45 + d.phase) * 0.45;
        const driftY = Math.cos(time * d.speed * 0.38 + d.phase) * 0.35;
        sprite.position.set(d.basePos.x + driftX, d.basePos.y + driftY, d.basePos.z);
        const sc = d.baseSize * (0.9 + 0.18 * pulse);
        sprite.scale.set(sc, sc, 1);
        sprite.material.opacity = intensity * d.maxOpacity * pulse;
      });
    },
  };
}

export function createFireworks(scene, starTex, onBurstSound) {
  const palette = [
    new THREE.Color(0xffd166), // gold
    new THREE.Color(0xff4d6d), // crimson rose
    new THREE.Color(0x4ef5a8), // emerald
    new THREE.Color(0x5ec8ff), // ice cyan
    new THREE.Color(0xc77dff), // magic violet
    new THREE.Color(0xff9f43), // tangerine
    new THREE.Color(0xfff4cc), // champagne white
  ];
  const bursts = [];

  function spawnBurstAt(origin, big = false) {
    // Cap concurrent bursts so rapid mouse movement stays buttery smooth
    if (bursts.length >= 26) {
      const oldest = bursts.shift();
      scene.remove(oldest.points);
      oldest.geo.dispose();
      oldest.mat.dispose();
    }

    const count = big ? 130 : 72;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const velocities = [];

    // Pick 2 vibrant complementary colors per cracker + golden sparkle core
    const c1 = palette[Math.floor(Math.random() * palette.length)];
    const c2 = palette[Math.floor(Math.random() * palette.length)];
    const cGold = palette[0];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = origin.x;
      positions[i * 3 + 1] = origin.y;
      positions[i * 3 + 2] = origin.z;

      const mixCol = i % 5 === 0 ? cGold : i % 2 === 0 ? c1 : c2;
      colors[i * 3] = mixCol.r;
      colors[i * 3 + 1] = mixCol.g;
      colors[i * 3 + 2] = mixCol.b;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = (big ? 3.8 : 2.1) + Math.random() * (big ? 5.8 : 3.9);
      velocities.push(
        new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * speed,
          Math.cos(phi) * speed,
          Math.sin(phi) * Math.sin(theta) * speed * 0.45
        )
      );
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      vertexColors: true,
      size: big ? 1.05 : 0.78,
      map: starTex,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    bursts.push({ points, geo, mat, positions, velocities, age: 0, life: big ? 2.4 : 1.75 + Math.random() * 0.55 });
    if (onBurstSound) onBurstSound(big);
  }

  function spawnBurst() {
    const origin = new THREE.Vector3(
      (Math.random() - 0.5) * 24,
      11 + Math.random() * 8,
      -20 - Math.random() * 8
    );
    spawnBurstAt(origin, true);
  }

  let enabled = false;
  let timer = 0.2;

  return {
    spawnBurstAt,
    setEnabled(flag) {
      enabled = flag;
      if (flag) timer = 0.2;
    },
    clear() {
      enabled = false;
      while (bursts.length) {
        const b = bursts.pop();
        scene.remove(b.points);
        b.geo.dispose();
        b.mat.dispose();
      }
    },
    update(dt) {
      if (enabled) {
        timer -= dt;
        if (timer <= 0) {
          spawnBurst();
          timer = 0.85 + Math.random() * 0.85;
        }
      }

      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.age += dt;
        const p = b.age / b.life;
        if (p >= 1) {
          scene.remove(b.points);
          b.geo.dispose();
          b.mat.dispose();
          bursts.splice(i, 1);
          continue;
        }

        const drag = 1 - dt * 1.45;
        for (let k = 0; k < b.velocities.length; k++) {
          const v = b.velocities[k];
          v.multiplyScalar(drag);
          v.y -= 2.35 * dt;
          b.positions[k * 3] += v.x * dt;
          b.positions[k * 3 + 1] += v.y * dt;
          b.positions[k * 3 + 2] += v.z * dt;
        }
        b.geo.attributes.position.needsUpdate = true;
        b.mat.opacity = Math.pow(1 - p, 1.35);
      }
    },
  };
}
