import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ChristmasAudio } from './audio.js';
import { buildWinterVillage } from './village.js';
import { createSantaAndHorse } from './santa.js';
import { createSnowfall, createParticleGreeting, createFireworks, createBokehLights } from './particles.js';

// ---- Stateless Base64 URL Personalization Helpers ----
function encodeName(name) {
  try {
    const bytes = new TextEncoder().encode(name.trim());
    let bin = '';
    bytes.forEach((b) => (bin += String.fromCharCode(b)));
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return '';
  }
}

function decodeName(token) {
  try {
    const b64 = token.replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64 + '==='.slice((b64.length + 3) % 4);
    const bin = atob(pad);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes).slice(0, 28);
  } catch {
    return '';
  }
}

function getInitialSenderFromURL() {
  const path = window.location.pathname;
  if (path.startsWith('/w/')) {
    const token = path.slice(3).split('/')[0];
    return decodeName(token);
  }
  const params = new URLSearchParams(window.location.search);
  const w = params.get('w');
  if (w) return decodeName(w);
  return '';
}

// ---- DOM References ----
const canvas = document.getElementById('scene-canvas');
const splash = document.getElementById('splash');
const splashBar = document.getElementById('splash-bar');
const editNameBtn = document.getElementById('edit-name-btn');
const editNameLabel = document.getElementById('edit-name-label');
const soundToggle = document.getElementById('sound-toggle');
const iconSoundOn = document.getElementById('icon-sound-on');
const iconSoundOff = document.getElementById('icon-sound-off');
const tapSurface = document.getElementById('tap-surface');
const tapCallout = document.getElementById('tap-callout');
const hintLabel = document.getElementById('hint-label');
const stageCaption = document.getElementById('stage-caption');
const scrimBottom = document.getElementById('scrim-bottom');
const finaleOverlay = document.getElementById('finale-overlay');
const primaryCta = document.getElementById('primary-cta');
const primaryCtaText = document.getElementById('primary-cta-text');
const camToggle = document.getElementById('cam-toggle');
const secondaryCta = document.getElementById('secondary-cta');
const sendOverlay = document.getElementById('send-overlay');
const sendForm = document.getElementById('send-form');
const senderInput = document.getElementById('sender-input');
const sendContinue = document.getElementById('send-continue');
const sendCancel = document.getElementById('send-cancel');

// ---- Renderer, Scene, Camera, Lighting ----
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.78;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2('#070d1c', 0.016);

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 200);

// Subtle Cinema Bloom — high threshold so ONLY lights, stars, bulbs & fireworks glow (never snow!)
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.28, // strength
  0.42, // radius
  0.82  // threshold
);
composer.addPass(bloomPass);

// Deep midnight moonlight + subtle cool fill (no overexposure)
const hemiLight = new THREE.HemisphereLight(0x4b6aa3, 0x0f1526, 0.38);
scene.add(hemiLight);

const moonDirLight = new THREE.DirectionalLight(0x9ec0f0, 0.48);
moonDirLight.position.set(-14, 24, 10);
moonDirLight.castShadow = true;
moonDirLight.shadow.mapSize.set(1024, 1024);
scene.add(moonDirLight);

// Very subtle warm rim
const warmRim = new THREE.DirectionalLight(0xffb86c, 0.12);
warmRim.position.set(10, 12, 16);
scene.add(warmRim);

// ---- Build Scene Modules ----
const audio = new ChristmasAudio();
const village = buildWinterVillage(scene);
const santa = createSantaAndHorse(scene, village.starTex);
const snow = createSnowfall(scene, village.starTex);
const greeting = createParticleGreeting(scene, village.starTex);
const bokeh = createBokehLights(scene);
const fireworks = createFireworks(scene, village.starTex, (big) => {
  if (audio.enabled && (big || stage === 4)) {
    audio.playFireworkBurst();
  }
});

// ---- Interactive Sky Firecrackers on Mouse Move / Touch Drag ----
const skyRaycaster = new THREE.Raycaster();
const skyNdc = new THREE.Vector2();
let lastCrackerTime = 0;

function burstCrackerAtClient(clientX, clientY, big = false) {
  // Trigger in the sky region (top ~65% of screen)
  if (clientY > window.innerHeight * 0.65) return;
  if (!sendOverlay.classList.contains('hidden')) return;

  const now = performance.now();
  const minGap = big ? 60 : 120;
  if (now - lastCrackerTime < minGap) return;
  lastCrackerTime = now;

  skyNdc.x = (clientX / window.innerWidth) * 2 - 1;
  skyNdc.y = -(clientY / window.innerHeight) * 2 + 1;
  skyRaycaster.setFromCamera(skyNdc, camera);

  // Intersect a virtual sky plane in front of the stars/horizon
  const dist = stage === 4 ? 32 : 24;
  const point = new THREE.Vector3();
  skyRaycaster.ray.at(dist, point);
  fireworks.spawnBurstAt(point, big);
}

window.addEventListener('pointermove', (e) => {
  // On desktop mouse hover or touch drag across the sky, burst colorful crackers!
  if (e.pointerType === 'mouse' || e.buttons > 0) {
    burstCrackerAtClient(e.clientX, e.clientY, false);
  }
});

canvas.addEventListener('pointerdown', (e) => {
  audio.unlock();
  if (stage === 4) {
    burstCrackerAtClient(e.clientX, e.clientY, true);
  }
});

// ---- Interactive Story Stages ----
// 1: Light foreground lantern
// 2: Light decorated Christmas tree near the house
// 3: Tap wishing star above tree to summon Santa & flying horse
// 4: Grand finale (Santa soaring, fireworks, particle greeting)
let stage = 1;
let senderName = getInitialSenderFromURL();
let previewMode = false; // true after user submits their name on /send
let chaseMode = false; // toggles cinematic over-the-shoulder Santa chase cam in finale
let finaleTimer = null;
let calloutTargetWorld = null;
let transitioning = false;

// Camera keyframes (responsive for both desktop and narrow portrait phones)
function getCamPreset(stageNum) {
  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  const portrait = aspect < 0.78;
  const presets = {
    1: {
      pos: new THREE.Vector3(0.25, portrait ? 1.75 : 1.55, portrait ? 11.2 : 9.6),
      look: new THREE.Vector3(0.15, portrait ? 1.25 : 1.2, 3.0),
    },
    2: {
      pos: new THREE.Vector3(portrait ? 4.15 : 2.8, 3.4, portrait ? 15.8 : 10.8),
      look: new THREE.Vector3(portrait ? 3.8 : 1.5, 3.1, -1.8),
    },
    3: {
      pos: new THREE.Vector3(portrait ? 3.5 : 1.8, 4.1, portrait ? 17.5 : 12.6),
      look: new THREE.Vector3(portrait ? 3.4 : 2.0, 5.1, -2.5),
    },
    4: {
      pos: new THREE.Vector3(0.0, portrait ? 5.2 : 4.8, portrait ? 26.5 : 19.6),
      look: new THREE.Vector3(0.2, portrait ? 8.2 : 7.6, -7.5),
    },
  };
  return presets[stageNum];
}

function updateResponsiveGreetingScale() {
  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  const scale = aspect < 0.78 ? 0.62 : aspect < 1.1 ? 0.84 : 1.0;
  greeting.setScale(scale, senderName);
}

const initPreset = getCamPreset(1);
const camTargetPos = initPreset.pos.clone();
const camTargetLook = initPreset.look.clone();
const currentLook = initPreset.look.clone();

camera.position.copy(initPreset.pos);
camera.lookAt(currentLook);

function updateNameUI() {
  editNameLabel.textContent = senderName ? senderName : 'Set name';
  document.title = senderName
    ? `${senderName} sent you a Merry Christmas wish`
    : 'Jingle Bell — Merry Christmas';
  updateResponsiveGreetingScale();
  if (stage === 1) {
    setCaption(senderName ? `${senderName} sent you a Christmas surprise` : 'Light the lantern to begin');
  }
}

updateNameUI();

// Progress tween values
let targetLanternProg = 0;
let targetTreeProg = 0;

function setCaption(text) {
  if (!text) {
    stageCaption.textContent = '';
    stageCaption.classList.add('empty');
  } else {
    stageCaption.textContent = text;
    stageCaption.classList.remove('empty');
  }
}

function showCallout(worldVec, label = 'Tap here', ariaText = 'Tap to continue') {
  calloutTargetWorld = worldVec;
  hintLabel.textContent = label;
  tapSurface.setAttribute('aria-label', ariaText);
  tapSurface.classList.remove('hidden');
  tapCallout.classList.remove('hidden');
}

function hideCallout() {
  calloutTargetWorld = null;
  tapSurface.classList.add('hidden');
  tapCallout.classList.add('hidden');
}

function enterStage(nextStage) {
  stage = nextStage;
  const preset = getCamPreset(nextStage);
  camTargetPos.copy(preset.pos);
  camTargetLook.copy(preset.look);

  if (nextStage === 1) {
    camera.position.copy(preset.pos);
    currentLook.copy(preset.look);
    hideCallout();
    finaleOverlay.classList.remove('visible');
    finaleOverlay.classList.add('hidden');
    scrimBottom.classList.remove('visible');
    soundToggle.style.opacity = '1';
    previewMode = false;
    chaseMode = false;
    camToggle.classList.add('hidden');
    camToggle.textContent = 'Chase Santa view';
    primaryCtaText.textContent = 'Add your name & share';

    targetLanternProg = 0;
    targetTreeProg = 0;
    village.state.lanternProgress = 0;
    village.state.treeProgress = 0;
    village.state.wishVisible = false;
    santa.reset();
    greeting.hide();
    bokeh.setIntensity(0.1);
    fireworks.clear();
    audio.stopAllCelebration();

    setCaption(senderName ? `${senderName} sent you a Christmas surprise` : 'Light the lantern to begin');
    setTimeout(() => {
      if (stage === 1) {
        showCallout(village.targets.lantern, 'Tap here', 'Tap to light the lantern');
      }
    }, 550);
  } else if (nextStage === 2) {
    village.state.wishVisible = false;
    bokeh.setIntensity(0.35);
    setCaption('Now light the Christmas tree');
    setTimeout(() => {
      if (stage === 2) {
        showCallout(village.targets.tree, 'Tap here', 'Tap to light the Christmas tree');
      }
    }, 1050);
  } else if (nextStage === 3) {
    village.state.wishVisible = true;
    bokeh.setIntensity(0.68);
    setCaption('Tap the star to call Santa Claus');
    setTimeout(() => {
      if (stage === 3) {
        showCallout(village.targets.wishStar, 'Call Santa', 'Tap to call Santa Claus and his white reindeer');
      }
    }, 950);
  } else if (nextStage === 4) {
    hideCallout();
    village.state.wishVisible = false;
    village.state.beaconFlash = 1.0;
    setCaption('');
    scrimBottom.classList.add('visible');

    // Launch Santa & his galloping flying horse across the sky!
    santa.launch();
    bokeh.setIntensity(1.0);
    fireworks.setEnabled(true);
    greeting.show();

    if (finaleTimer) clearTimeout(finaleTimer);
    finaleTimer = setTimeout(() => {
      finaleOverlay.classList.remove('hidden');
      camToggle.classList.remove('hidden');
      requestAnimationFrame(() => {
        finaleOverlay.classList.add('visible');
      });
    }, previewMode ? 900 : 4800);
  }
}

function handleStageTap() {
  if (transitioning) return;
  audio.unlock();
  if (navigator.vibrate) {
    try { navigator.vibrate(22); } catch {}
  }

  if (stage === 1) {
    transitioning = true;
    hideCallout();
    audio.playLanternIgnite();
    targetLanternProg = 1;
    setTimeout(() => {
      transitioning = false;
      enterStage(2);
    }, 1500);
  } else if (stage === 2) {
    transitioning = true;
    hideCallout();
    audio.playTreeDecorate();
    targetTreeProg = 1;
    setTimeout(() => {
      transitioning = false;
      enterStage(3);
    }, 1600);
  } else if (stage === 3) {
    transitioning = true;
    hideCallout();
    audio.playSantaSummon();
    enterStage(4);
    setTimeout(() => {
      transitioning = false;
    }, 800);
  }
}

tapSurface.addEventListener('click', handleStageTap);

// Sound toggle
soundToggle.addEventListener('click', (e) => {
  e.stopPropagation();
  const next = !audio.enabled;
  audio.setEnabled(next);
  soundToggle.setAttribute('aria-pressed', String(next));
  soundToggle.setAttribute('aria-label', next ? 'Turn sound off' : 'Turn sound on');
  iconSoundOn.classList.toggle('hidden', !next);
  iconSoundOff.classList.toggle('hidden', next);
  if (next && stage === 4) {
    audio.startSleighBells();
    audio.playJingleMelody();
  }
});

// ---- Personalization & Share Flow ----
let openSendFromFinale = false;

function openSendOverlay(fromFinale = false) {
  openSendFromFinale = fromFinale;
  senderInput.value = senderName;
  syncContinueButton();
  sendOverlay.classList.remove('hidden');
  requestAnimationFrame(() => {
    sendOverlay.classList.add('visible');
    // Delay focus slightly for mobile keyboard reliability
    setTimeout(() => senderInput.focus(), 120);
  });
}

function closeSendOverlay() {
  sendOverlay.classList.remove('visible');
  setTimeout(() => sendOverlay.classList.add('hidden'), 380);
}

editNameBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.unlock();
  openSendOverlay(stage === 4);
});

function syncContinueButton() {
  sendContinue.disabled = senderInput.value.trim().length === 0;
}

senderInput.addEventListener('input', syncContinueButton);
senderInput.addEventListener('change', syncContinueButton);
senderInput.addEventListener('keyup', syncContinueButton);

// Prevent mobile touch events inside the modal from leaking to the 3D canvas
sendOverlay.addEventListener('pointerdown', (e) => e.stopPropagation());
sendOverlay.addEventListener('pointermove', (e) => e.stopPropagation());

sendCancel.addEventListener('click', closeSendOverlay);

sendForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const val = senderInput.value.trim();
  if (!val) return;
  senderName = val;
  const token = encodeName(senderName);
  try {
    window.history.replaceState({}, '', `/?w=${token}`);
  } catch {}

  updateNameUI();
  closeSendOverlay();

  if (openSendFromFinale) {
    previewMode = true;
    primaryCtaText.textContent = 'Share';
    targetLanternProg = 1;
    targetTreeProg = 1;
    village.state.lanternProgress = 1;
    village.state.treeProgress = 1;
    if (!santa.isActive()) santa.launch();
    fireworks.setEnabled(true);
    greeting.show();
    enterStage(4);
  }
});

primaryCta.addEventListener('click', async () => {
  audio.unlock();
  // Always open the "Your name" modal first when button says "Add your name & share"
  // (even when the page was opened from a friend's shared link that already has senderName!)
  if (!previewMode) {
    openSendOverlay(true);
    return;
  }

  const token = encodeName(senderName);
  const shareUrl = `${window.location.origin}/?w=${token}&utm_source=share`;

  if (navigator.share) {
    try {
      await navigator.share({
        title: `${senderName} sent you a Merry Christmas wish`,
        text: 'Light the lantern, decorate the Christmas tree, and watch Santa Claus fly across the sky!',
        url: shareUrl,
      });
      primaryCtaText.textContent = 'Shared!';
      return;
    } catch {
      // Fall back to clipboard copy
    }
  }

  try {
    await navigator.clipboard.writeText(shareUrl);
    primaryCtaText.textContent = 'Link copied';
    setTimeout(() => {
      if (previewMode) primaryCtaText.textContent = 'Share';
    }, 2600);
  } catch {
    window.prompt('Copy your personalized Christmas link:', shareUrl);
  }
});

camToggle.addEventListener('click', () => {
  audio.unlock();
  chaseMode = !chaseMode;
  camToggle.textContent = chaseMode ? 'Village view' : 'Chase Santa view';
});

secondaryCta.addEventListener('click', () => {
  audio.unlock();
  enterStage(1);
});

// ---- 3D-to-2D Callout Projection ----
const projVec = new THREE.Vector3();
function updateCalloutPosition() {
  if (!calloutTargetWorld || tapCallout.classList.contains('hidden')) return;
  projVec.copy(calloutTargetWorld).project(camera);
  if (projVec.z > 1) return;
  const x = (projVec.x * 0.5 + 0.5) * window.innerWidth;
  const y = (-projVec.y * 0.5 + 0.5) * window.innerHeight;
  const clampedX = THREE.MathUtils.clamp(x, 86, window.innerWidth - 96);
  const clampedY = THREE.MathUtils.clamp(y, 178, window.innerHeight - 108);
  tapCallout.style.left = `${clampedX}px`;
  tapCallout.style.top = `${clampedY}px`;
}

// ---- Resize Handler ----
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  composer.setSize(w, h);
  bloomPass.setSize(w, h);
  const preset = getCamPreset(stage);
  camTargetPos.copy(preset.pos);
  camTargetLook.copy(preset.look);
  updateResponsiveGreetingScale();
});

// ---- Main Render Loop ----
const clock = new THREE.Clock();
let elapsed = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;

  // Smooth camera glide + cinematic Santa Chase Cam (over-the-shoulder aerial shot!)
  const lerpRate = Math.min(1, dt * (chaseMode && stage === 4 ? 2.8 : 1.4));
  if (chaseMode && stage === 4 && santa.isActive()) {
    const chaseOffset = new THREE.Vector3(-7.6, 3.2, 6.2).applyQuaternion(santa.root.quaternion);
    const chasePos = santa.root.position.clone().add(chaseOffset);
    const chaseLook = santa.root.position.clone().add(
      new THREE.Vector3(3.4, 0.35, 0).applyQuaternion(santa.root.quaternion)
    );
    camera.position.lerp(chasePos, lerpRate);
    currentLook.lerp(chaseLook, lerpRate);
    camera.lookAt(currentLook);
  } else {
    const swayX = Math.sin(elapsed * 0.35) * (stage === 4 ? 0.9 : 0.25);
    const swayY = Math.cos(elapsed * 0.28) * (stage === 4 ? 0.35 : 0.12);
    camera.position.lerp(
      new THREE.Vector3(camTargetPos.x + swayX, camTargetPos.y + swayY, camTargetPos.z),
      lerpRate
    );
    currentLook.lerp(camTargetLook, lerpRate);
    camera.lookAt(currentLook);
  }

  // Smoothly animate lighting & decoration reveals
  village.state.lanternProgress += (targetLanternProg - village.state.lanternProgress) * Math.min(1, dt * 1.6);
  village.state.treeProgress += (targetTreeProg - village.state.treeProgress) * Math.min(1, dt * 1.4);

  village.update(elapsed, dt);
  santa.update(elapsed, dt);
  snow.update(elapsed, dt);
  bokeh.update(elapsed, dt);
  greeting.update(elapsed, dt);
  fireworks.update(dt);

  updateCalloutPosition();
  composer.render();
}

// ---- Boot Sequence with Splash Screen ----
function startApp() {
  splashBar.style.width = '45%';
  setTimeout(() => {
    splashBar.style.width = '100%';
  }, 240);

  setTimeout(() => {
    splash.classList.add('fade-out');
    setTimeout(() => {
      if (window.location.pathname === '/send') {
        targetLanternProg = 1;
        targetTreeProg = 1;
        village.state.lanternProgress = 1;
        village.state.treeProgress = 1;
        enterStage(4);
        openSendOverlay();
      } else {
        enterStage(1);
      }
    }, 450);
  }, 750);

  animate();
}

startApp();
