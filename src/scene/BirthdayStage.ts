import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ExperienceStage, GIFT_BOXES, LightingMood } from '../types/gift';
import {
  createProceduralTextures,
  ProceduralTextureBundle,
  updatePortraitCanvasTexture,
} from '../utils/proceduralArt';
import {
  BirthdayCakeHandle,
  BloomingRoseHandle,
  ConfettiSystem,
  createBirthdayCake,
  createBloomingRose,
  createConfettiSystem,
  createFairyLightArch,
  createGiftBox,
  createPortraitMedallion,
  createSparkleField,
  createVinylRecord,
  FairyLightArchHandle,
  GiftBoxHandle,
  PortraitMedallionHandle,
  SparkleFieldHandle,
  VinylRecordHandle,
} from './models';

export interface BirthdayStageCallbacks {
  onHoverGiftBox?: (boxId: number | null) => void;
  onSelectGiftBox?: (boxId: number) => void;
  onClickCake?: () => void;
  onContextLost?: () => void;
  onContextRestored?: () => void;
}

interface CameraPreset {
  pos: THREE.Vector3;
  target: THREE.Vector3;
}

interface MoodPalette {
  bg: number;
  lightA: number;
  lightB: number;
  lightC: number;
  particles: number[];
}

const MOOD_PALETTES: Record<LightingMood, MoodPalette> = {
  aurora: {
    bg: 0xfff2f6,
    lightA: 0xff7aa8,
    lightB: 0xffb7c5,
    lightC: 0xffe3b8,
    particles: [0xff7aa8, 0xffb7c5, 0xffd6e0, 0xffe0a3, 0xffffff],
  },
  rosegold: {
    bg: 0xfff0f4,
    lightA: 0xff85a1,
    lightB: 0xffd199,
    lightC: 0xffc2d1,
    particles: [0xff85a1, 0xffd199, 0xffc2d1, 0xffb3c6, 0xfff0f5],
  },
  party: {
    bg: 0xfff4f8,
    lightA: 0xff5c97,
    lightB: 0xffa6c9,
    lightC: 0xffe082,
    particles: [0xff5c97, 0xffa6c9, 0xffe082, 0xffb7c5, 0xffffff],
  },
  candlelight: {
    bg: 0xfff3eb,
    lightA: 0xffb076,
    lightB: 0xff85a1,
    lightC: 0xffe5b4,
    particles: [0xffb076, 0xff85a1, 0xffe5b4, 0xffcad4, 0xffffff],
  },
};

const STAGE_CAMERA_PRESETS: Record<ExperienceStage, CameraPreset> = {
  passcode: {
    pos: new THREE.Vector3(1.1, 2.52, 4.15),
    target: new THREE.Vector3(1.1, 2.35, -0.45),
  },
  boxes: {
    pos: new THREE.Vector3(0, 2.55, 6.75),
    target: new THREE.Vector3(0, 0.72, 0),
  },
  memories: {
    pos: new THREE.Vector3(0, 2.6, 7.2),
    target: new THREE.Vector3(0, 1.4, -1.0),
  },
  playlist: {
    pos: new THREE.Vector3(-0.35, 1.72, 5.55),
    target: new THREE.Vector3(-0.2, 1.62, 0),
  },
  flowers: {
    pos: new THREE.Vector3(0, 2.3, 7.4),
    target: new THREE.Vector3(0, 1.35, -1.0),
  },
  letter: {
    pos: new THREE.Vector3(0, 2.4, 7.6),
    target: new THREE.Vector3(0, 1.25, -1.0),
  },
  love_game: {
    pos: new THREE.Vector3(0, 2.3, 6.8),
    target: new THREE.Vector3(0, 1.4, -0.6),
  },
  rose_reveal: {
    pos: new THREE.Vector3(0, 2.05, 4.25),
    target: new THREE.Vector3(0, 1.62, 0),
  },
  cake_wish: {
    pos: new THREE.Vector3(0, 2.25, 4.15),
    target: new THREE.Vector3(0, 1.15, 0),
  },
};

const HERO_3D_STAGES: ReadonlySet<ExperienceStage> = new Set([
  'passcode',
  'boxes',
  'playlist',
  'rose_reveal',
  'cake_wish',
]);

// Scratch objects allocated once outside animation loop (zero GC)
const _mouse = new THREE.Vector2();
const _burstOrigin = new THREE.Vector3();
const _targetColA = new THREE.Color();
const _targetColB = new THREE.Color();
const _targetColC = new THREE.Color();
const _targetBg = new THREE.Color();

function checkIsSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export class BirthdayStage {
  private container: HTMLElement;
  private callbacks: BirthdayStageCallbacks;
  private isSoftwareGl: boolean;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private clock = new THREE.Clock();
  private raycaster = new THREE.Raycaster();
  private textures: ProceduralTextureBundle;

  private keyLight!: THREE.DirectionalLight;
  private accentLightA!: THREE.PointLight;
  private accentLightB!: THREE.PointLight;
  private accentLightC!: THREE.PointLight;
  private floorMesh!: THREE.Mesh;
  private auroraHaloMesh!: THREE.Mesh;

  private medallion: PortraitMedallionHandle;
  private giftBoxes: GiftBoxHandle[] = [];
  private giftBoxProxies: THREE.Mesh[] = [];
  private cakeProxyArr: THREE.Mesh[] = [];
  private vinylRecord: VinylRecordHandle;
  private bloomingRose: BloomingRoseHandle;
  private cakeModel: BirthdayCakeHandle;
  private fairyArch: FairyLightArchHandle;
  private sparkles: SparkleFieldHandle;
  private confetti: ConfettiSystem;

  private stage: ExperienceStage = 'passcode';
  private mood: LightingMood = 'aurora';
  private hoveredBoxId: number | null = null;
  private openedBoxSet: Set<number> = new Set();
  private hoveredCake = false;
  private transitionActive = false;
  private isMusicPlaying = false;
  private isCandleLit = true;
  private smokeTimer = 0;

  private cachedWidth: number;
  private lastRaycastTime = 0;
  private pointerDownPos = { x: 0, y: 0 };
  private frameId = 0;
  private loopRunning = false;
  private paused = false;
  private disposed = false;

  constructor(
    container: HTMLElement,
    recipientName: string,
    portraitUrl: string | undefined,
    callbacks: BirthdayStageCallbacks,
  ) {
    this.container = container;
    this.callbacks = callbacks;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.cachedWidth = width;

    // 1. Single WebGLRenderer instance tuned for silky-smooth frame rates
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(0x000000, 0);
    this.isSoftwareGl = checkIsSoftwareWebGL(this.renderer.getContext());

    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    // Cap pixel ratio at 1.5 on GPUs (~44% less fragment fillrate on Retina displays, razor sharp with AA)
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    // 2. Soft dreamy cherry-blossom scene & FogExp2 (transparent on passcode home screen to show home-bg.jpg)
    this.scene = new THREE.Scene();
    this.scene.background = null;
    this.scene.fog = null;

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.scene.environment = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    this.scene.environmentIntensity = 0.55;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3. Perspective Camera & Damped OrbitControls
    const isInitialCompact = width < 1024;
    const isInitialPhone = width < 640;
    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    if (isInitialCompact) {
      this.camera.position.set(-0.32, isInitialPhone ? 2.36 : 2.45, isInitialPhone ? 4.95 : 4.45);
    } else {
      this.camera.position.copy(STAGE_CAMERA_PRESETS.passcode.pos);
    }

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.48;
    this.controls.minPolarAngle = 0.25;
    this.controls.minDistance = 2.4;
    this.controls.maxDistance = 9.0;
    this.controls.enablePan = false;
    this.controls.enabled = false;
    if (isInitialCompact) {
      this.controls.target.set(-0.32, 2.35, -0.45);
    } else {
      this.controls.target.copy(STAGE_CAMERA_PRESETS.passcode.target);
    }
    this.controls.update();

    this.controls.addEventListener('start', () => {
      this.transitionActive = false;
    });

    // 4. Multi-color studio lighting rig
    this.setupLighting();

    // 5. Procedural textures & midnight obsidian floor + aurora halo
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextures(maxAniso, recipientName, portraitUrl);
    this.buildMidnightFloor();

    // 6. Stage Hero 3D Models
    this.medallion = createPortraitMedallion(this.textures);
    this.medallion.group.position.set(-0.32, 2.38, -0.45);
    this.scene.add(this.medallion.group);

    const boxXs = [-2.7, -0.9, 0.9, 2.7];
    this.giftBoxes = GIFT_BOXES.map((desc, i) => {
      const box = createGiftBox(desc.id, desc.boxColor, desc.ribbonColor, this.textures);
      box.group.position.set(boxXs[i], 0, 0.25);
      box.group.rotation.y = (i - 1.5) * -0.14;
      box.group.scale.setScalar(0.001);
      box.group.visible = false;
      this.scene.add(box.group);
      return box;
    });
    this.giftBoxProxies = this.giftBoxes.map((b) => b.hitProxy);

    this.vinylRecord = createVinylRecord(this.textures);
    this.vinylRecord.group.position.set(0.65, 1.55, 0);
    this.vinylRecord.group.scale.setScalar(0.001);
    this.vinylRecord.group.visible = false;
    this.scene.add(this.vinylRecord.group);

    this.bloomingRose = createBloomingRose(this.textures);
    this.bloomingRose.group.position.set(0, 1.25, 0);
    this.bloomingRose.group.scale.setScalar(0.001);
    this.bloomingRose.group.visible = false;
    this.scene.add(this.bloomingRose.group);

    this.cakeModel = createBirthdayCake(this.textures);
    this.cakeModel.group.position.set(0, 0, 0);
    this.cakeModel.group.scale.setScalar(0.001);
    this.cakeModel.group.visible = false;
    this.scene.add(this.cakeModel.group);
    this.cakeProxyArr = [this.cakeModel.hitProxy];

    // 7. Ambient Fairy Light Garland Arch, subtle evening bokeh motes & floating silk petals
    this.fairyArch = createFairyLightArch(this.textures);
    this.fairyArch.group.position.set(0, 0.35, -1.2);
    this.scene.add(this.fairyArch.group);

    this.sparkles = createSparkleField(this.textures.glowSprite, 72);
    this.scene.add(this.sparkles.points);

    this.confetti = createConfettiSystem(44);
    this.scene.add(this.confetti.mesh);

    this.raycaster.layers.set(1);

    // Pre-compile all shaders once on GPU so transitioning between stages never hitches
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.syncPauseState();
  }

  private setupLighting() {
    const hemi = new THREE.HemisphereLight(0xfff6fa, 0xffd6e5, 1.35);
    hemi.position.set(0, 12, 0);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4ea, 1.65);
    keyLight.position.set(4.2, 7.6, 5.6);
    keyLight.castShadow = !this.isSoftwareGl;
    keyLight.shadow.mapSize.set(512, 512);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    const d = 5.8;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    this.keyLight = keyLight;
    this.scene.add(keyLight);

    const p = MOOD_PALETTES[this.mood];
    this.accentLightA = new THREE.PointLight(p.lightA, 3.2, 16, 1.45);
    this.accentLightA.position.set(-4.2, 2.8, 2.2);
    this.scene.add(this.accentLightA);

    this.accentLightB = new THREE.PointLight(p.lightB, 3.0, 16, 1.45);
    this.accentLightB.position.set(0.2, 3.8, -2.4);
    this.scene.add(this.accentLightB);

    this.accentLightC = new THREE.PointLight(p.lightC, 2.8, 16, 1.45);
    this.accentLightC.position.set(4.2, 2.7, 2.2);
    this.scene.add(this.accentLightC);
  }

  private buildMidnightFloor() {
    const floorGeo = new THREE.CircleGeometry(42, 40);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xffeef4,
      roughness: 0.92,
      metalness: 0.02,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.03;
    floor.receiveShadow = true;
    floor.visible = this.stage !== 'passcode';
    this.floorMesh = floor;
    this.scene.add(floor);

    const haloGeo = new THREE.PlaneGeometry(11.8, 11.8);
    const haloMat = new THREE.MeshBasicMaterial({
      map: this.textures.auroraHalo,
      transparent: true,
      opacity: 0.45,
      blending: THREE.NormalBlending,
      depthWrite: false,
    });
    this.auroraHaloMesh = new THREE.Mesh(haloGeo, haloMat);
    this.auroraHaloMesh.rotation.x = -Math.PI / 2;
    this.auroraHaloMesh.position.set(0, -0.015, 0);
    this.auroraHaloMesh.visible = this.stage !== 'passcode';
    this.scene.add(this.auroraHaloMesh);
  }

  private syncPauseState() {
    // Completely pause WebGL when the opaque 2D Flower Garden covers the viewport or tab is hidden!
    const shouldPause = this.disposed || document.hidden || this.stage === 'flowers';
    this.paused = shouldPause;

    if (shouldPause) {
      if (this.loopRunning) {
        cancelAnimationFrame(this.frameId);
        clearTimeout(this.frameId);
        this.loopRunning = false;
      }
      return;
    }

    if (!this.loopRunning) {
      this.clock.getDelta(); // reset stale delta so animations don't jump
      this.startLoop();
    }
  }

  public setStage(nextStage: ExperienceStage, triggerBurst = true) {
    this.stage = nextStage;
    this.hoveredBoxId = null;
    this.hoveredCake = false;
    this.transitionActive = true;

    this.controls.enabled = nextStage === 'cake_wish' || nextStage === 'rose_reveal';
    this.renderer.domElement.style.cursor = this.controls.enabled ? 'grab' : 'default';
    this.renderer.domElement.style.touchAction = this.controls.enabled ? 'none' : 'auto';

    // Disable shadow map pass on UI-heavy stages with no 3D hero on screen
    if (!this.isSoftwareGl) {
      this.keyLight.castShadow = HERO_3D_STAGES.has(nextStage);
    }

    if (nextStage === 'passcode') {
      this.medallion.cordGroup.visible = true;
      this.medallion.easelGroup.visible = false;
      this.scene.background = null;
      this.scene.fog = null;
      if (this.floorMesh) this.floorMesh.visible = false;
      if (this.auroraHaloMesh) this.auroraHaloMesh.visible = false;
    } else {
      const p = MOOD_PALETTES[this.mood];
      if (!(this.scene.background instanceof THREE.Color)) {
        this.scene.background = new THREE.Color(p.bg);
      }
      if (!(this.scene.fog instanceof THREE.FogExp2)) {
        this.scene.fog = new THREE.FogExp2(p.bg, 0.028);
      }
      if (this.floorMesh) this.floorMesh.visible = true;
      if (this.auroraHaloMesh) this.auroraHaloMesh.visible = true;
    }

    if (triggerBurst && nextStage !== 'flowers') {
      if (nextStage === 'boxes') _burstOrigin.set(0, 1.4, 0.2);
      else if (nextStage === 'rose_reveal') _burstOrigin.set(0, 1.8, 0);
      else if (nextStage === 'cake_wish') _burstOrigin.set(0, 1.85, 0);
      else _burstOrigin.set(0, 1.6, -0.5);
      this.confetti.burst(_burstOrigin);
    }

    this.syncPauseState();
  }

  public setLightingMood(mood: LightingMood) {
    this.mood = mood;
    const p = MOOD_PALETTES[mood];
    this.sparkles.setPalette(p.particles);
    this.confetti.setPalette(p.particles);

    this.fairyArch.bulbMaterials.forEach((mat, i) => {
      const hex = p.particles[i % p.particles.length];
      mat.color.setHex(hex);
      mat.emissive.setHex(hex);
    });
    this.fairyArch.bulbSprites.forEach((sprite, i) => {
      const hex = p.particles[i % p.particles.length];
      sprite.material.color.setHex(hex);
    });
  }

  public setHoveredBoxExternal(boxId: number | null) {
    this.hoveredBoxId = boxId;
  }

  public setOpenedBoxIds(ids: number[]) {
    this.openedBoxSet = new Set(ids);
  }

  public triggerCelebrationBurst(x = 0, y = 1.6, z = 0) {
    _burstOrigin.set(x, y, z);
    this.confetti.burst(_burstOrigin);
  }

  public setMusicPlaying(playing: boolean) {
    this.isMusicPlaying = playing;
  }

  public triggerCandleWish(): boolean {
    if (this.isCandleLit) {
      this.isCandleLit = false;
      this.smokeTimer = 3.4;
      this.cakeModel.smokeGroup.visible = true;
      _burstOrigin.set(0, 2.05, 0);
      this.confetti.burst(_burstOrigin);
      return true;
    } else {
      this.isCandleLit = true;
      this.smokeTimer = 0;
      this.cakeModel.smokeGroup.visible = false;
      return false;
    }
  }

  public updateGiftMedia(recipientName: string, portraitUrl?: string) {
    updatePortraitCanvasTexture(this.textures.portraitTexture, recipientName, portraitUrl);
  }

  private bindEvents() {
    window.addEventListener('resize', this.onResize);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    const canvas = this.renderer.domElement;
    canvas.addEventListener('pointermove', this.onPointerMove);
    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('pointerup', this.onPointerUp);
    canvas.addEventListener('webglcontextlost', this.onContextLost);
    canvas.addEventListener('webglcontextrestored', this.onContextRestored);
  }

  private onVisibilityChange = () => {
    this.syncPauseState();
  };

  private onContextLost = (e: Event) => {
    e.preventDefault();
    if (!this.disposed) this.callbacks.onContextLost?.();
  };

  private onContextRestored = () => {
    if (!this.disposed) this.callbacks.onContextRestored?.();
  };

  private onResize = () => {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.cachedWidth = width;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
  };

  private updatePointerNdc(e: PointerEvent) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    _mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private onPointerMove = (e: PointerEvent) => {
    if (this.stage !== 'boxes' && this.stage !== 'cake_wish') return;

    const now = performance.now();
    if (now - this.lastRaycastTime < 45) return;
    this.lastRaycastTime = now;

    this.updatePointerNdc(e);
    this.raycaster.setFromCamera(_mouse, this.camera);

    if (this.stage === 'boxes') {
      const hits = this.raycaster.intersectObjects(this.giftBoxProxies, false);
      const nextBox = hits.length > 0 ? (hits[0].object.userData.giftBoxId as number) : null;
      if (nextBox !== this.hoveredBoxId) {
        this.hoveredBoxId = nextBox;
        this.renderer.domElement.style.cursor = nextBox !== null ? 'pointer' : 'default';
        this.callbacks.onHoverGiftBox?.(nextBox);
      }
    } else if (this.stage === 'cake_wish') {
      const hits = this.raycaster.intersectObjects(this.cakeProxyArr, false);
      const isOverCake = hits.length > 0;
      if (isOverCake !== this.hoveredCake) {
        this.hoveredCake = isOverCake;
        this.renderer.domElement.style.cursor = isOverCake ? 'pointer' : 'grab';
      }
    }
  };

  private onPointerDown = (e: PointerEvent) => {
    this.pointerDownPos.x = e.clientX;
    this.pointerDownPos.y = e.clientY;
  };

  private onPointerUp = (e: PointerEvent) => {
    if (this.stage !== 'boxes' && this.stage !== 'cake_wish') return;
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (dx * dx + dy * dy > 36) return;

    this.updatePointerNdc(e);
    this.raycaster.setFromCamera(_mouse, this.camera);

    if (this.stage === 'boxes') {
      const hits = this.raycaster.intersectObjects(this.giftBoxProxies, false);
      if (hits.length > 0) {
        const boxId = hits[0].object.userData.giftBoxId as number;
        this.callbacks.onSelectGiftBox?.(boxId);
      }
    } else if (this.stage === 'cake_wish') {
      const hits = this.raycaster.intersectObjects(this.cakeProxyArr, false);
      if (hits.length > 0) {
        this.callbacks.onClickCake?.();
      }
    }
  };

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed || this.paused) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private startLoop() {
    this.loopRunning = true;
    const tick = () => {
      if (this.disposed || this.paused) {
        this.loopRunning = false;
        return;
      }
      const dt = Math.min(this.clock.getDelta(), 0.05);
      const elapsed = this.clock.getElapsedTime();

      this.updateSceneAnimations(dt, elapsed);
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };
    tick();
  }

  private updateSceneAnimations(dt: number, elapsed: number) {
    const isCompact = this.cachedWidth < 860;
    const isPhone = this.cachedWidth < 640;

    // 1. Multi-color ambient jewel lights & background mood lerp
    const p = MOOD_PALETTES[this.mood];
    const colorLerp = 1 - Math.exp(-3.2 * dt);

    if (this.stage === 'rose_reveal') {
      _targetColA.setHex(0xff2e6e);
      _targetColB.setHex(0xffb866);
      _targetColC.setHex(0xd65cff);
      _targetBg.setHex(0x0c0410);
    } else {
      _targetColA.setHex(p.lightA);
      _targetColB.setHex(p.lightB);
      _targetColC.setHex(p.lightC);
      _targetBg.setHex(p.bg);
    }

    this.accentLightA.color.lerp(_targetColA, colorLerp);
    this.accentLightB.color.lerp(_targetColB, colorLerp);
    this.accentLightC.color.lerp(_targetColC, colorLerp);
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.lerp(_targetBg, colorLerp);
    }
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.lerp(_targetBg, colorLerp);
    }

    this.accentLightA.position.x = -3.8 + Math.sin(elapsed * 0.55) * 1.3;
    this.accentLightA.position.z = 2.0 + Math.cos(elapsed * 0.45) * 1.1;
    this.accentLightA.intensity = 6.2 + Math.sin(elapsed * 1.6) * 1.0;

    this.accentLightB.position.x = Math.sin(elapsed * 0.4) * 2.1;
    this.accentLightB.position.y = 3.6 + Math.cos(elapsed * 0.7) * 0.45;
    this.accentLightB.intensity = 6.0 + Math.cos(elapsed * 1.4) * 0.9;

    this.accentLightC.position.x = 3.8 + Math.cos(elapsed * 0.5) * 1.2;
    this.accentLightC.position.z = 2.0 + Math.sin(elapsed * 0.6) * 1.2;
    this.accentLightC.intensity = 5.8 + Math.sin(elapsed * 1.8 + 1.2) * 0.9;

    this.auroraHaloMesh.rotation.z = elapsed * 0.14;
    const haloMat = this.auroraHaloMesh.material as THREE.MeshBasicMaterial;
    haloMat.opacity = 0.54 + Math.sin(elapsed * 1.2) * 0.12;

    for (let idx = 0; idx < this.fairyArch.bulbSprites.length; idx++) {
      const sprite = this.fairyArch.bulbSprites[idx];
      const twinkle = 0.48 + Math.sin(elapsed * 2.4 + idx * 0.85) * 0.22;
      sprite.material.opacity = twinkle;
      const sc = 0.46 + twinkle * 0.24;
      sprite.scale.set(sc, sc, 1);
    }

    // 2. Damped Camera Stage Transitions
    if (this.transitionActive) {
      const preset = STAGE_CAMERA_PRESETS[this.stage];
      const targetPosX =
        this.stage === 'passcode' ? (isCompact ? -0.32 : 0.78) : preset.pos.x;
      const targetPosY =
        this.stage === 'passcode' && isPhone ? 2.36 : preset.pos.y;
      let targetPosZ = preset.pos.z;
      if (this.stage === 'passcode' && isPhone) targetPosZ = 4.95;
      else if (this.stage === 'boxes' && isPhone) targetPosZ = 10.6;
      else if (this.stage === 'boxes' && isCompact) targetPosZ = 9.2;
      else if (this.stage === 'passcode' && isPhone) targetPosZ = 5.1;
      else if ((this.stage === 'rose_reveal' || this.stage === 'cake_wish') && isPhone) targetPosZ = 5.4;
      const targetLookX =
        this.stage === 'passcode' ? (isCompact ? -0.32 : 0.78) : preset.target.x;
      const targetLookY =
        this.stage === 'passcode' && isPhone ? 1.8 : preset.target.y;

      const lambda = 4.8;
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, targetPosX, lambda, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, targetPosY, lambda, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, targetPosZ, lambda, dt);

      this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, targetLookX, lambda, dt);
      this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, targetLookY, lambda, dt);
      this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, preset.target.z, lambda, dt);

      if (
        Math.abs(this.camera.position.x - targetPosX) < 0.015 &&
        Math.abs(this.camera.position.y - targetPosY) < 0.015 &&
        Math.abs(this.camera.position.z - targetPosZ) < 0.015
      ) {
        this.transitionActive = false;
      }
    }

    if (this.stage === 'passcode') {
      const targetCamX = isCompact ? -0.32 : 0.78;
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, targetCamX, 4.5, dt);
      this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, targetCamX, 4.5, dt);
    }

    this.controls.update();

    // 3. Hero Stage Visibility & Smooth Choreography
    // (A) Portrait Medallion
    const medShow = this.stage === 'passcode';
    if (medShow || this.medallion.group.visible) {
      const targetMedScale = medShow ? (isPhone ? 0.84 : 1.02) : 0.001;
      const medScale = THREE.MathUtils.damp(this.medallion.group.scale.x, targetMedScale, 6.5, dt);
      this.medallion.group.scale.setScalar(medScale);
      this.medallion.group.visible = medScale > 0.015;
      if (medShow) {
        const medBaseY = 2.38;
        this.medallion.group.position.set(-0.32, medBaseY + Math.sin(elapsed * 1.4) * 0.045, -0.45);
        this.medallion.group.rotation.y = Math.sin(elapsed * 0.9) * 0.14;
        this.medallion.group.rotation.z = Math.sin(elapsed * 1.1) * 0.035;
      }
    }

    // (B) 4 Ribbon-Tied 3D Gift Boxes
    const boxesShow = this.stage === 'boxes';
    const spacing = isPhone ? 1.32 : isCompact ? 1.55 : 1.92;
    for (let idx = 0; idx < this.giftBoxes.length; idx++) {
      const box = this.giftBoxes[idx];
      if (!boxesShow && !box.group.visible) continue;

      const isOpened = this.openedBoxSet.has(idx);
      const isHovered = this.hoveredBoxId === idx;
      const baseScale = isPhone
        ? (isOpened ? 0.78 : 0.86)
        : (isOpened ? 0.92 : 1.02);
      const targetScale = boxesShow ? (isHovered ? baseScale + 0.1 : baseScale) : 0.001;
      const sc = THREE.MathUtils.damp(box.group.scale.x, targetScale, 7, dt);
      box.group.scale.setScalar(sc);
      box.group.visible = sc > 0.015;

      if (boxesShow) {
        const bx = (idx - 1.5) * spacing;
        const bob = isOpened ? 0 : Math.sin(elapsed * 2.2 + idx * 1.15) * 0.085;
        const hoverLift = isHovered ? 0.2 : 0;
        box.group.position.x = THREE.MathUtils.damp(box.group.position.x, bx, 6, dt);
        box.group.position.y = THREE.MathUtils.damp(
          box.group.position.y,
          (isOpened ? 0.02 : 0.14) + bob + hoverLift,
          7,
          dt,
        );
        box.group.position.z = THREE.MathUtils.damp(
          box.group.position.z,
          isHovered ? 0.52 : isOpened ? -0.25 : 0.14,
          6,
          dt,
        );
        const targetRotY =
          (idx - 1.5) * -0.15 + (isOpened ? 0 : Math.sin(elapsed * 0.9 + idx) * 0.12);
        box.group.rotation.y = THREE.MathUtils.damp(box.group.rotation.y, targetRotY, 6, dt);

        const lidY = isOpened ? 1.24 : isHovered ? 1.14 : 0.94;
        const lidZ = isOpened ? -0.52 : 0;
        const lidRotX = isOpened ? -0.92 : 0;
        const lidRotZ = !isOpened && isHovered ? -0.14 : 0;
        box.lidGroup.position.y = THREE.MathUtils.damp(box.lidGroup.position.y, lidY, 7, dt);
        box.lidGroup.position.z = THREE.MathUtils.damp(box.lidGroup.position.z, lidZ, 7, dt);
        box.lidGroup.rotation.x = THREE.MathUtils.damp(box.lidGroup.rotation.x, lidRotX, 7, dt);
        box.lidGroup.rotation.z = THREE.MathUtils.damp(box.lidGroup.rotation.z, lidRotZ, 7, dt);

        const glowMat = box.innerGlow.material as THREE.SpriteMaterial;
        const targetGlow = isOpened ? 0.72 + Math.sin(elapsed * 2.6 + idx) * 0.16 : 0;
        glowMat.opacity = THREE.MathUtils.damp(glowMat.opacity, targetGlow, 6, dt);
        box.innerGlow.visible = glowMat.opacity > 0.02;
      }
    }

    // (C) Spinning 3D Vinyl Record + Tonearm
    const vinylShow = this.stage === 'playlist';
    if (vinylShow || this.vinylRecord.group.visible) {
      const vinylTargetScale = vinylShow ? (isCompact ? 0.68 : 0.92) : 0.001;
      const vScale = THREE.MathUtils.damp(this.vinylRecord.group.scale.x, vinylTargetScale, 6.5, dt);
      this.vinylRecord.group.scale.setScalar(vScale);
      this.vinylRecord.group.visible = vScale > 0.015;
      if (vinylShow) {
        const targetX = isCompact ? 0.0 : 0.55;
        const targetY = isCompact ? 1.35 : 1.58;
        this.vinylRecord.group.position.x = THREE.MathUtils.damp(this.vinylRecord.group.position.x, targetX, 5, dt);
        this.vinylRecord.group.position.y = THREE.MathUtils.damp(
          this.vinylRecord.group.position.y,
          targetY + Math.sin(elapsed * 1.3) * 0.04,
          5,
          dt,
        );
        this.vinylRecord.group.rotation.y = Math.sin(elapsed * 0.55) * 0.14 - 0.08;
        this.vinylRecord.group.rotation.x = Math.cos(elapsed * 0.45) * 0.05;

        this.vinylRecord.discGroup.rotation.z -= dt * (this.isMusicPlaying ? 2.15 : 0.18);
        const armRot = this.isMusicPlaying ? 0.16 : -0.34;
        this.vinylRecord.tonearmPivot.rotation.z = THREE.MathUtils.damp(
          this.vinylRecord.tonearmPivot.rotation.z,
          armRot,
          5,
          dt,
        );
      }
    }

    // (D) 3D Sculptural Blooming Velvet Rose
    const roseShow = this.stage === 'rose_reveal';
    if (roseShow || this.bloomingRose.group.visible) {
      const roseScale = THREE.MathUtils.damp(this.bloomingRose.group.scale.x, roseShow ? 1.24 : 0.001, 5.5, dt);
      this.bloomingRose.group.scale.setScalar(roseScale);
      this.bloomingRose.group.visible = roseScale > 0.015;
      if (roseShow) {
        this.bloomingRose.group.position.y = 1.28 + Math.sin(elapsed * 1.4) * 0.07;
        this.bloomingRose.group.rotation.y = elapsed * 0.42;
        const pulse = 2.8 + Math.sin(elapsed * 2.2) * 0.25;
        this.bloomingRose.haloSprite.scale.set(pulse, pulse, 1);
      }
    }

    // (E) Grand 2-Tier 3-Candle 3D Birthday Cake
    const cakeShow = this.stage === 'cake_wish';
    if (cakeShow || this.cakeModel.group.visible) {
      const cakeScale = THREE.MathUtils.damp(this.cakeModel.group.scale.x, cakeShow ? 1.08 : 0.001, 6, dt);
      this.cakeModel.group.scale.setScalar(cakeScale);
      this.cakeModel.group.visible = cakeScale > 0.015;

      if (cakeShow) {
        this.cakeModel.group.rotation.y = elapsed * 0.22;
      }

      const showFlames = this.isCandleLit && cakeShow;
      this.cakeModel.flameLight.visible = showFlames;

      if (showFlames) {
        for (let idx = 0; idx < this.cakeModel.flameMeshes.length; idx++) {
          const flame = this.cakeModel.flameMeshes[idx];
          flame.visible = true;
          const phase = idx * 2.1;
          const flicker = 1 + Math.sin(elapsed * 16 + phase) * 0.1 + Math.cos(elapsed * 23 + phase) * 0.05;
          flame.scale.set(0.95 + Math.sin(elapsed * 14 + phase) * 0.06, flicker, 0.95);
          flame.rotation.z = Math.sin(elapsed * 9 + phase) * 0.07;

          const halo = this.cakeModel.flameHalos[idx];
          halo.visible = true;
          const hs = 0.72 + Math.sin(elapsed * 12 + idx * 1.7) * 0.1;
          halo.scale.set(hs, hs, 1);
        }
        this.cakeModel.flameLight.intensity = 4.2 + Math.sin(elapsed * 18) * 0.45;
      } else {
        for (let idx = 0; idx < this.cakeModel.flameMeshes.length; idx++) {
          this.cakeModel.flameMeshes[idx].visible = false;
          this.cakeModel.flameHalos[idx].visible = false;
        }
        this.cakeModel.flameLight.intensity = 0;
      }

      if (this.smokeTimer > 0) {
        this.smokeTimer = Math.max(0, this.smokeTimer - dt);
        const t = 1 - this.smokeTimer / 3.4;
        const opacity = Math.sin(Math.min(1, t * 1.1) * Math.PI) * 0.5;
        const children = this.cakeModel.smokeGroup.children;
        for (let idx = 0; idx < children.length; idx++) {
          const mesh = children[idx] as THREE.Mesh;
          if (idx === 0) {
            (mesh.material as THREE.MeshStandardMaterial).opacity = opacity;
          }
          mesh.position.y = 1.98 + idx * 0.12 + t * 0.85;
          mesh.position.x = Math.sin(elapsed * 2.6 + idx) * (0.06 + t * 0.16);
        }
        if (this.smokeTimer === 0) {
          this.cakeModel.smokeGroup.visible = false;
        }
      }
    } else {
      this.cakeModel.flameLight.visible = false;
    }

    // 4. Evening bokeh motes & delicate silk petals
    this.sparkles.update(dt, elapsed);
    this.confetti.update(dt, elapsed);
  }

  public dispose() {
    this.disposed = true;
    this.loopRunning = false;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('resize', this.onResize);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    const canvas = this.renderer.domElement;
    canvas.removeEventListener('pointermove', this.onPointerMove);
    canvas.removeEventListener('pointerdown', this.onPointerDown);
    canvas.removeEventListener('pointerup', this.onPointerUp);
    canvas.removeEventListener('webglcontextlost', this.onContextLost);
    canvas.removeEventListener('webglcontextrestored', this.onContextRestored);

    this.controls.dispose();
    this.sparkles.dispose();
    this.confetti.dispose();
    this.textures.dispose();

    const disposedGeos = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry && !disposedGeos.has(mesh.geometry)) {
          disposedGeos.add(mesh.geometry);
          mesh.geometry.dispose();
        }
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => {
          if (m && !disposedMats.has(m)) {
            disposedMats.add(m);
            m.dispose();
          }
        });
      }
    });

    if (this.scene.environment) {
      this.scene.environment.dispose();
    }

    this.renderer.dispose();
    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }
}
