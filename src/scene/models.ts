import * as THREE from 'three';
import { ProceduralTextureBundle } from '../utils/proceduralArt';

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  s.moveTo(x + radius, y);
  s.lineTo(x + width - radius, y);
  s.quadraticCurveTo(x + width, y, x + width, y + radius);
  s.lineTo(x + width, y + height - radius);
  s.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  s.lineTo(x + radius, y + height);
  s.quadraticCurveTo(x, y + height, x, y + height - radius);
  s.lineTo(x, y + radius);
  s.quadraticCurveTo(x, y, x + radius, y);
  return s;
}

function createDelicatePetalGeometry(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, -0.055);
  s.bezierCurveTo(0.052, -0.025, 0.062, 0.032, 0.024, 0.068);
  s.bezierCurveTo(0.008, 0.08, -0.008, 0.08, -0.024, 0.068);
  s.bezierCurveTo(-0.062, 0.032, -0.052, -0.025, 0, -0.055);

  const geo = new THREE.ShapeGeometry(s, 7);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = -x * x * 4.5 + Math.sin(y * 18) * 0.008;
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();
  return geo;
}

export function addContactShadow(
  parent: THREE.Group,
  shadowTex: THREE.CanvasTexture,
  width: number,
  depth: number,
  opacity = 0.62,
): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(width, depth);
  const mat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const plane = new THREE.Mesh(geo, mat);
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = 0.015;
  parent.add(plane);
  return plane;
}

export interface PortraitMedallionHandle {
  group: THREE.Group;
  cordGroup: THREE.Group;
  easelGroup: THREE.Group;
}

/**
 * 3D Scalloped Keepsake Portrait Medallion (optimized triangle count & lightweight PBR)
 */
export function createPortraitMedallion(textures: ProceduralTextureBundle): PortraitMedallionHandle {
  const group = new THREE.Group();

  // 1. Scalloped outer lavender frame
  const scallopShape = new THREE.Shape();
  const lobes = 14;
  const baseR = 1.02;
  const amp = 0.085;
  const steps = 84;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const r = baseR + Math.abs(Math.sin((a * lobes) / 2)) * amp;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) scallopShape.moveTo(x, y);
    else scallopShape.lineTo(x, y);
  }
  const innerHole = new THREE.Path();
  innerHole.absarc(0, 0, 0.78, 0, Math.PI * 2, true);
  scallopShape.holes.push(innerHole);

  const frameGeo = new THREE.ExtrudeGeometry(scallopShape, {
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.022,
    bevelSegments: 2,
    curveSegments: 10,
  });
  frameGeo.center();

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0xffd6e4,
    map: textures.paperAlbedo,
    bumpMap: textures.paperBump,
    bumpScale: 0.003,
    roughness: 0.36,
    metalness: 0.08,
    emissive: 0xffb3c6,
    emissiveIntensity: 0.16,
  });
  const frameMesh = new THREE.Mesh(frameGeo, frameMat);
  frameMesh.castShadow = true;
  group.add(frameMesh);

  // 2. Soft blush-cream backing plate
  const backGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.04, 32);
  const backMat = new THREE.MeshStandardMaterial({
    color: 0xffeef4,
    roughness: 0.55,
    metalness: 0.08,
  });
  const backMesh = new THREE.Mesh(backGeo, backMat);
  backMesh.rotation.x = Math.PI / 2;
  backMesh.position.z = -0.045;
  group.add(backMesh);

  // 3. Champagne gold metallic inner trim ring
  const trimGeo = new THREE.TorusGeometry(0.84, 0.017, 10, 42);
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xf7cf86,
    roughness: 0.22,
    metalness: 0.85,
    emissive: 0x4f3008,
    emissiveIntensity: 0.22,
  });
  const trimMesh = new THREE.Mesh(trimGeo, trimMat);
  trimMesh.position.z = 0.068;
  group.add(trimMesh);

  // 4. Recessed circular portrait photo
  const photoGeo = new THREE.CircleGeometry(0.79, 36);
  const photoMat = new THREE.MeshStandardMaterial({
    map: textures.portraitTexture,
    emissiveMap: textures.portraitTexture,
    emissive: 0xffffff,
    emissiveIntensity: 0.18,
    roughness: 0.28,
    metalness: 0.02,
  });
  const photoMesh = new THREE.Mesh(photoGeo, photoMat);
  photoMesh.position.z = 0.012;
  group.add(photoMesh);

  // 5. Lightweight glossy cover sheen (MeshStandardMaterial avoids physical clearcoat branch)
  const glassGeo = new THREE.CircleGeometry(0.79, 36);
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.08,
    metalness: 0.25,
    transparent: true,
    opacity: 0.1,
    depthWrite: false,
  });
  const glassMesh = new THREE.Mesh(glassGeo, glassMat);
  glassMesh.position.z = 0.032;
  group.add(glassMesh);

  // 6. Satin champagne-gold bow at top
  const goldRibbonMat = new THREE.MeshStandardMaterial({
    color: 0xf0be78,
    roughness: 0.26,
    metalness: 0.78,
  });

  const leftLoopCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.08, 0.05),
    new THREE.Vector3(-0.24, 1.32, 0.09),
    new THREE.Vector3(-0.38, 1.18, 0.07),
    new THREE.Vector3(-0.2, 1.05, 0.05),
    new THREE.Vector3(0, 1.08, 0.05),
  ]);
  const rightLoopCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.08, 0.05),
    new THREE.Vector3(0.24, 1.32, 0.09),
    new THREE.Vector3(0.38, 1.18, 0.07),
    new THREE.Vector3(0.2, 1.05, 0.05),
    new THREE.Vector3(0, 1.08, 0.05),
  ]);
  const leftTailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.08, 0.05),
    new THREE.Vector3(-0.14, 0.92, 0.08),
    new THREE.Vector3(-0.26, 0.78, 0.07),
  ]);
  const rightTailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.08, 0.05),
    new THREE.Vector3(0.14, 0.92, 0.08),
    new THREE.Vector3(0.26, 0.78, 0.07),
  ]);

  [leftLoopCurve, rightLoopCurve, leftTailCurve, rightTailCurve].forEach((curve) => {
    const tGeo = new THREE.TubeGeometry(curve, 14, 0.026, 7, false);
    const tMesh = new THREE.Mesh(tGeo, goldRibbonMat);
    group.add(tMesh);
  });

  const knotMesh = new THREE.Mesh(new THREE.SphereGeometry(0.054, 12, 10), goldRibbonMat);
  knotMesh.position.set(0, 1.08, 0.06);
  group.add(knotMesh);

  // 7. Hanging silk cord
  const cordGroup = new THREE.Group();
  const cordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.08, 0.03),
    new THREE.Vector3(0.01, 2.2, 0.02),
    new THREE.Vector3(0, 3.8, 0.0),
  ]);
  const cordMesh = new THREE.Mesh(new THREE.TubeGeometry(cordCurve, 10, 0.02, 6, false), goldRibbonMat);
  cordGroup.add(cordMesh);
  group.add(cordGroup);

  // 8. Delicate 3D Cherry Blossom (Sakura) branch & blooms
  const sakuraCluster = new THREE.Group();
  sakuraCluster.position.set(0.62, -0.72, 0.085);

  // Slender sakura twig
  const twigMat = new THREE.MeshStandardMaterial({
    color: 0x7c4d4e,
    roughness: 0.72,
    metalness: 0.05,
  });
  const twigCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, -0.18, -0.02),
    new THREE.Vector3(-0.08, -0.06, 0.0),
    new THREE.Vector3(0.16, 0.12, 0.01),
    new THREE.Vector3(0.32, 0.34, -0.01),
  ]);
  const twigMesh = new THREE.Mesh(new THREE.TubeGeometry(twigCurve, 12, 0.013, 6, false), twigMat);
  sakuraCluster.add(twigMesh);

  // Authentic notched sakura petal shape
  const sakuraPetalShape = new THREE.Shape();
  sakuraPetalShape.moveTo(0, 0);
  sakuraPetalShape.bezierCurveTo(0.055, 0.04, 0.085, 0.13, 0.032, 0.18);
  sakuraPetalShape.lineTo(0, 0.155); // Characteristic sakura petal notch
  sakuraPetalShape.lineTo(-0.032, 0.18);
  sakuraPetalShape.bezierCurveTo(-0.085, 0.13, -0.055, 0.04, 0, 0);

  const sakuraPetalGeo = new THREE.ExtrudeGeometry(sakuraPetalShape, {
    depth: 0.008,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 1,
    curveSegments: 8,
  });

  const sakuraPinkMat = new THREE.MeshStandardMaterial({
    color: 0xffbfd3,
    emissive: 0xff8fab,
    emissiveIntensity: 0.22,
    roughness: 0.35,
  });
  const sakuraSoftMat = new THREE.MeshStandardMaterial({
    color: 0xffe3ec,
    emissive: 0xffb3c6,
    emissiveIntensity: 0.2,
    roughness: 0.32,
  });
  const stamenMat = new THREE.MeshStandardMaterial({
    color: 0xffd166,
    emissive: 0xff9f43,
    emissiveIntensity: 0.45,
    roughness: 0.28,
  });

  const buildSakuraBloom = (scale: number, mat: THREE.MeshStandardMaterial) => {
    const bloom = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const petal = new THREE.Mesh(sakuraPetalGeo, mat);
      petal.rotation.z = (i / 5) * Math.PI * 2;
      petal.rotation.x = -0.22;
      bloom.add(petal);
    }
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), stamenMat);
    center.scale.set(1, 1, 0.55);
    center.position.z = 0.018;
    bloom.add(center);
    bloom.scale.setScalar(scale);
    return bloom;
  };

  const mainBloom = buildSakuraBloom(1.05, sakuraPinkMat);
  mainBloom.position.set(0.02, 0.02, 0.02);
  mainBloom.rotation.z = 0.25;
  sakuraCluster.add(mainBloom);

  const upperBloom = buildSakuraBloom(0.78, sakuraSoftMat);
  upperBloom.position.set(0.24, 0.24, 0.015);
  upperBloom.rotation.z = -0.35;
  sakuraCluster.add(upperBloom);

  const lowerBloom = buildSakuraBloom(0.72, sakuraSoftMat);
  lowerBloom.position.set(-0.22, -0.1, 0.01);
  lowerBloom.rotation.z = 0.6;
  sakuraCluster.add(lowerBloom);

  group.add(sakuraCluster);

  // 9. Desk brass easel back support
  const easelGroup = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xe6be78,
    metalness: 0.88,
    roughness: 0.2,
  });
  const strutGeo = new THREE.CylinderGeometry(0.024, 0.028, 1.35, 10);
  const strut = new THREE.Mesh(strutGeo, brassMat);
  strut.position.set(0, -0.35, -0.38);
  strut.rotation.x = 0.48;
  easelGroup.add(strut);
  easelGroup.visible = false;
  group.add(easelGroup);

  return { group, cordGroup, easelGroup };
}

export interface BirthdayCakeHandle {
  group: THREE.Group;
  flameMeshes: THREE.Mesh[];
  flameHalos: THREE.Sprite[];
  flameLight: THREE.PointLight;
  smokeGroup: THREE.Group;
  hitProxy: THREE.Mesh;
}

const _cakeDummy = new THREE.Object3D();

/**
 * Upgraded Grand 2-Tier Celebration 3D Birthday Cake with InstancedMesh drips & pearls
 * (drastically reduced draw calls while keeping lush visual detail).
 */
export function createBirthdayCake(textures: ProceduralTextureBundle): BirthdayCakeHandle {
  const group = new THREE.Group();

  // 1. Fluted porcelain pedestal stand + gold rim
  const standProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.62, 0.0),
    new THREE.Vector2(0.58, 0.06),
    new THREE.Vector2(0.28, 0.13),
    new THREE.Vector2(0.19, 0.28),
    new THREE.Vector2(0.25, 0.37),
    new THREE.Vector2(0.92, 0.42),
    new THREE.Vector2(1.02, 0.48),
    new THREE.Vector2(0.98, 0.51),
    new THREE.Vector2(0.0, 0.49),
  ];
  const porcelainMat = new THREE.MeshStandardMaterial({
    color: 0xfffaf6,
    roughness: 0.14,
    metalness: 0.12,
  });
  const standMesh = new THREE.Mesh(new THREE.LatheGeometry(standProfile, 30), porcelainMat);
  standMesh.castShadow = true;
  standMesh.receiveShadow = true;
  group.add(standMesh);

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf7cb79,
    metalness: 0.9,
    roughness: 0.18,
    emissive: 0x452b05,
    emissiveIntensity: 0.22,
  });
  const standRim = new THREE.Mesh(new THREE.TorusGeometry(0.99, 0.016, 10, 36), goldMat);
  standRim.rotation.x = Math.PI / 2;
  standRim.position.y = 0.49;
  group.add(standRim);

  // 2. Bottom frosted vanilla-blush tier
  const frostingBottomMat = new THREE.MeshStandardMaterial({
    color: 0xfff1e8,
    roughness: 0.56,
    metalness: 0.04,
  });
  const bottomTier = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.83, 0.52, 30), frostingBottomMat);
  bottomTier.position.y = 0.75;
  bottomTier.castShadow = true;
  bottomTier.receiveShadow = true;
  group.add(bottomTier);

  const berryGlazeMat = new THREE.MeshStandardMaterial({
    color: 0xff6ea8,
    emissive: 0x3b0922,
    emissiveIntensity: 0.2,
    roughness: 0.18,
    metalness: 0.12,
  });
  const bottomGlaze = new THREE.Mesh(new THREE.CylinderGeometry(0.815, 0.82, 0.065, 30), berryGlazeMat);
  bottomGlaze.position.y = 1.0;
  group.add(bottomGlaze);

  // InstancedMesh for bottom berry ganache drips (16 instances -> 1 draw call!)
  const dripGeo = new THREE.CapsuleGeometry(0.044, 0.13, 4, 8);
  const bottomDrips = new THREE.InstancedMesh(dripGeo, berryGlazeMat, 16);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const lenScale = 0.65 + ((i * 37) % 10) * 0.075;
    _cakeDummy.position.set(Math.cos(a) * 0.805, 0.96 - lenScale * 0.085, Math.sin(a) * 0.805);
    _cakeDummy.rotation.set(0, 0, 0);
    _cakeDummy.scale.set(1, lenScale, 1);
    _cakeDummy.updateMatrix();
    bottomDrips.setMatrixAt(i, _cakeDummy.matrix);
  }
  bottomDrips.instanceMatrix.needsUpdate = true;
  bottomDrips.computeBoundingSphere();
  group.add(bottomDrips);

  // InstancedMesh for piped pearls around bottom & upper ledges (36 instances -> 1 draw call!)
  const pearlGeo = new THREE.SphereGeometry(0.054, 10, 8);
  const pearlMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.34,
    metalness: 0.25,
    emissive: 0x261038,
    emissiveIntensity: 0.2,
  });
  const pearlsInst = new THREE.InstancedMesh(pearlGeo, pearlMat, 36);
  const pearlColor = new THREE.Color();
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    _cakeDummy.position.set(Math.cos(a) * 0.84, 0.52, Math.sin(a) * 0.84);
    _cakeDummy.scale.setScalar(1);
    _cakeDummy.updateMatrix();
    pearlsInst.setMatrixAt(i, _cakeDummy.matrix);
    pearlColor.setHex(i % 4 === 0 ? 0xf7cb79 : 0xdcb8ff);
    pearlsInst.setColorAt(i, pearlColor);
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    _cakeDummy.position.set(Math.cos(a) * 0.545, 1.04, Math.sin(a) * 0.545);
    _cakeDummy.scale.setScalar(0.76);
    _cakeDummy.updateMatrix();
    pearlsInst.setMatrixAt(20 + i, _cakeDummy.matrix);
    pearlColor.setHex(i % 2 === 0 ? 0xf7cb79 : 0xff6ea8);
    pearlsInst.setColorAt(20 + i, pearlColor);
  }
  pearlsInst.instanceMatrix.needsUpdate = true;
  if (pearlsInst.instanceColor) pearlsInst.instanceColor.needsUpdate = true;
  pearlsInst.computeBoundingSphere();
  group.add(pearlsInst);

  // 3. Upper blush-lavender frosted tier
  const frostingTopMat = new THREE.MeshStandardMaterial({
    color: 0xfce6f4,
    roughness: 0.56,
    metalness: 0.04,
  });
  const topTier = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.54, 0.44, 28), frostingTopMat);
  topTier.position.y = 1.24;
  topTier.castShadow = true;
  topTier.receiveShadow = true;
  group.add(topTier);

  const topGlazeMat = new THREE.MeshStandardMaterial({
    color: 0xc084fc,
    emissive: 0x321258,
    emissiveIntensity: 0.22,
    roughness: 0.18,
    metalness: 0.12,
  });
  const topGlaze = new THREE.Mesh(new THREE.CylinderGeometry(0.532, 0.535, 0.06, 28), topGlazeMat);
  topGlaze.position.y = 1.45;
  group.add(topGlaze);

  // InstancedMesh for upper lavender ganache drips (12 instances -> 1 draw call!)
  const smallDripGeo = new THREE.CapsuleGeometry(0.032, 0.1, 4, 7);
  const topDrips = new THREE.InstancedMesh(smallDripGeo, topGlazeMat, 12);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.15;
    const lenScale = 0.6 + ((i * 29) % 8) * 0.075;
    _cakeDummy.position.set(Math.cos(a) * 0.525, 1.41 - lenScale * 0.07, Math.sin(a) * 0.525);
    _cakeDummy.rotation.set(0, 0, 0);
    _cakeDummy.scale.set(1, lenScale, 1);
    _cakeDummy.updateMatrix();
    topDrips.setMatrixAt(i, _cakeDummy.matrix);
  }
  topDrips.instanceMatrix.needsUpdate = true;
  topDrips.computeBoundingSphere();
  group.add(topDrips);

  // 4. Glazed ruby strawberries around lower ledge (InstancedMesh -> 2 draw calls total!)
  const berryPoints = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.078, 0.028),
    new THREE.Vector2(0.1, 0.1),
    new THREE.Vector2(0.062, 0.18),
    new THREE.Vector2(0, 0.22),
  ];
  const berryGeo = new THREE.LatheGeometry(berryPoints, 12);
  const berryMat = new THREE.MeshStandardMaterial({
    color: 0xeb2652,
    roughness: 0.16,
    metalness: 0.12,
  });
  const calyxGeo = new THREE.ConeGeometry(0.085, 0.036, 6);
  const calyxMat = new THREE.MeshStandardMaterial({ color: 0x4ca662, roughness: 0.55 });

  const berriesInst = new THREE.InstancedMesh(berryGeo, berryMat, 6);
  const calyxInst = new THREE.InstancedMesh(calyxGeo, calyxMat, 6);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    _cakeDummy.position.set(Math.cos(a) * 0.67, 1.02, Math.sin(a) * 0.67);
    _cakeDummy.rotation.set(Math.sin(a) * 0.22, 0, Math.cos(a) * 0.22);
    _cakeDummy.scale.setScalar(1);
    _cakeDummy.updateMatrix();
    berriesInst.setMatrixAt(i, _cakeDummy.matrix);

    _cakeDummy.position.y += 0.015;
    _cakeDummy.updateMatrix();
    calyxInst.setMatrixAt(i, _cakeDummy.matrix);
  }
  berriesInst.instanceMatrix.needsUpdate = true;
  berriesInst.computeBoundingSphere();
  calyxInst.instanceMatrix.needsUpdate = true;
  calyxInst.computeBoundingSphere();
  group.add(berriesInst, calyxInst);

  // 5. Three Spiral-Striped Celebration Candles with Independent Flickering Flames
  const candleSpecs = [
    { x: 0, z: 0, h: 0.48, stripeHex: 0xff5ca8 },
    { x: -0.22, z: 0.12, h: 0.4, stripeHex: 0x4ce8ff },
    { x: 0.22, z: 0.12, h: 0.4, stripeHex: 0xffd166 },
  ];

  const candleMat = new THREE.MeshStandardMaterial({ color: 0xfff6dc, roughness: 0.38 });
  const wickMat = new THREE.MeshStandardMaterial({ color: 0x2c2020, roughness: 0.9 });
  const flameProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.056, 0.048),
    new THREE.Vector2(0.046, 0.125),
    new THREE.Vector2(0.015, 0.195),
    new THREE.Vector2(0, 0.235),
  ];
  const flameGeo = new THREE.LatheGeometry(flameProfile, 10);
  const flameMat = new THREE.MeshStandardMaterial({
    color: 0xfff2a6,
    emissive: 0xffa62e,
    emissiveIntensity: 3.4,
    roughness: 0.08,
    transparent: true,
    opacity: 0.97,
  });

  const holderGeo = new THREE.CylinderGeometry(0.062, 0.082, 0.05, 12);
  const wickGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.055, 6);
  const haloMat = new THREE.SpriteMaterial({
    map: textures.glowSprite,
    color: 0xffbc58,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const flameMeshes: THREE.Mesh[] = [];
  const flameHalos: THREE.Sprite[] = [];

  candleSpecs.forEach((spec) => {
    const baseY = 1.48;
    const holder = new THREE.Mesh(holderGeo, goldMat);
    holder.position.set(spec.x, baseY + 0.025, spec.z);
    group.add(holder);

    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, spec.h, 12), candleMat);
    candle.position.set(spec.x, baseY + 0.04 + spec.h / 2, spec.z);
    group.add(candle);

    const spiralPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const ang = t * Math.PI * 4;
      spiralPts.push(
        new THREE.Vector3(
          spec.x + Math.cos(ang) * 0.046,
          baseY + 0.05 + t * (spec.h - 0.04),
          spec.z + Math.sin(ang) * 0.046,
        ),
      );
    }
    const stripeTube = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiralPts), 16, 0.007, 5, false),
      new THREE.MeshStandardMaterial({ color: spec.stripeHex, roughness: 0.35 }),
    );
    group.add(stripeTube);

    const topY = baseY + 0.04 + spec.h;
    const wick = new THREE.Mesh(wickGeo, wickMat);
    wick.position.set(spec.x, topY + 0.025, spec.z);
    group.add(wick);

    const flameMesh = new THREE.Mesh(flameGeo, flameMat);
    flameMesh.position.set(spec.x, topY + 0.045, spec.z);
    group.add(flameMesh);
    flameMeshes.push(flameMesh);

    const halo = new THREE.Sprite(haloMat);
    halo.position.set(spec.x, topY + 0.16, spec.z);
    halo.scale.set(0.75, 0.75, 1);
    group.add(halo);
    flameHalos.push(halo);
  });

  const flameLight = new THREE.PointLight(0xffb854, 4.2, 8.5, 1.6);
  flameLight.position.set(0, 2.25, 0.15);
  flameLight.visible = false;
  group.add(flameLight);

  // Rising wish smoke wisps
  const smokeGroup = new THREE.Group();
  const smokeMat = new THREE.MeshStandardMaterial({
    color: 0xe2d8f5,
    transparent: true,
    opacity: 0,
    roughness: 1,
    depthWrite: false,
  });
  const smokeGeo = new THREE.SphereGeometry(0.065, 8, 8);
  for (let i = 0; i < 6; i++) {
    const puff = new THREE.Mesh(smokeGeo, smokeMat);
    puff.scale.setScalar(0.8 + i * 0.18);
    puff.position.set((i % 2 === 0 ? 1 : -1) * 0.04 * i, 2.0 + i * 0.12, 0.06);
    smokeGroup.add(puff);
  }
  smokeGroup.visible = false;
  group.add(smokeGroup);

  addContactShadow(group, textures.contactShadow, 2.2, 2.2, 0.68);

  const hitProxy = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 2.4, 2.1),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitProxy.position.set(0, 1.15, 0);
  hitProxy.layers.set(1);
  hitProxy.userData = { isCake: true };
  group.add(hitProxy);

  return { group, flameMeshes, flameHalos, flameLight, smokeGroup, hitProxy };
}

export interface GiftBoxHandle {
  group: THREE.Group;
  lidGroup: THREE.Group;
  innerGlow: THREE.Sprite;
  hitProxy: THREE.Mesh;
  boxId: number;
}

// Shared reusable geometries across all 4 gift boxes (zero duplicate GPU buffers!)
let _sharedGiftGeos: {
  body: THREE.ExtrudeGeometry;
  bandX: THREE.BoxGeometry;
  bandZ: THREE.BoxGeometry;
  lid: THREE.ExtrudeGeometry;
  lidBandX: THREE.BoxGeometry;
  lidBandZ: THREE.BoxGeometry;
  loopLarge: THREE.TubeGeometry;
  loopSmall: THREE.TubeGeometry;
  tailL: THREE.TubeGeometry;
  tailR: THREE.TubeGeometry;
  knot: THREE.SphereGeometry;
  hit: THREE.BoxGeometry;
} | null = null;

function getSharedGiftGeos() {
  if (_sharedGiftGeos) return _sharedGiftGeos;
  const body = new THREE.ExtrudeGeometry(createRoundedRectShape(1.06, 1.06, 0.08), {
    depth: 0.86,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 2,
    curveSegments: 8,
  });
  body.center();

  const lid = new THREE.ExtrudeGeometry(createRoundedRectShape(1.18, 1.18, 0.09), {
    depth: 0.2,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.022,
    bevelSegments: 2,
    curveSegments: 8,
  });
  lid.center();

  const makeLoopGeo = (scale: number) =>
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.14, 0),
        new THREE.Vector3(0.26 * scale, 0.44 * scale, 0.06),
        new THREE.Vector3(0.46 * scale, 0.34 * scale, 0.02),
        new THREE.Vector3(0.32 * scale, 0.15, -0.02),
        new THREE.Vector3(0, 0.14, 0),
      ]),
      14,
      0.052,
      7,
      false,
    );

  const tailL = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.16, 0.02),
      new THREE.Vector3(-0.22, 0.21, 0.28),
      new THREE.Vector3(-0.42, 0.14, 0.48),
    ]),
    10,
    0.036,
    6,
    false,
  );
  const tailR = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.16, 0.02),
      new THREE.Vector3(0.22, 0.21, 0.28),
      new THREE.Vector3(0.42, 0.14, 0.48),
    ]),
    10,
    0.036,
    6,
    false,
  );

  _sharedGiftGeos = {
    body,
    bandX: new THREE.BoxGeometry(0.18, 0.91, 1.135),
    bandZ: new THREE.BoxGeometry(1.135, 0.91, 0.18),
    lid,
    lidBandX: new THREE.BoxGeometry(0.19, 0.252, 1.245),
    lidBandZ: new THREE.BoxGeometry(1.245, 0.252, 0.19),
    loopLarge: makeLoopGeo(1.0),
    loopSmall: makeLoopGeo(0.85),
    tailL,
    tailR,
    knot: new THREE.SphereGeometry(0.11, 12, 10),
    hit: new THREE.BoxGeometry(1.45, 1.6, 1.45),
  };
  return _sharedGiftGeos;
}

/**
 * Composite Ribbon-Tied 3D Gift Box sharing geometries across boxes with lightweight satin PBR.
 */
export function createGiftBox(
  boxId: number,
  boxColorHex: number,
  ribbonColorHex: number,
  textures: ProceduralTextureBundle,
): GiftBoxHandle {
  const group = new THREE.Group();
  const geos = getSharedGiftGeos();

  const boxMat = new THREE.MeshStandardMaterial({
    color: boxColorHex,
    roughness: 0.3,
    metalness: 0.12,
    emissive: boxColorHex,
    emissiveIntensity: 0.14,
  });

  const ribbonMat = new THREE.MeshStandardMaterial({
    color: ribbonColorHex,
    roughness: 0.22,
    metalness: 0.28,
    emissive: ribbonColorHex,
    emissiveIntensity: 0.18,
  });

  const bodyMesh = new THREE.Mesh(geos.body, boxMat);
  bodyMesh.rotation.x = -Math.PI / 2;
  bodyMesh.position.y = 0.46;
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  group.add(bodyMesh);

  const bandX = new THREE.Mesh(geos.bandX, ribbonMat);
  bandX.position.y = 0.46;
  const bandZ = new THREE.Mesh(geos.bandZ, ribbonMat);
  bandZ.position.y = 0.46;
  group.add(bandX, bandZ);

  const lidGroup = new THREE.Group();
  lidGroup.position.y = 0.94;
  group.add(lidGroup);

  const lidMesh = new THREE.Mesh(geos.lid, boxMat);
  lidMesh.rotation.x = -Math.PI / 2;
  lidMesh.castShadow = true;
  lidMesh.receiveShadow = true;
  lidGroup.add(lidMesh);

  lidGroup.add(new THREE.Mesh(geos.lidBandX, ribbonMat), new THREE.Mesh(geos.lidBandZ, ribbonMat));

  const addLoop = (geo: THREE.TubeGeometry, angleY: number) => {
    const m = new THREE.Mesh(geo, ribbonMat);
    m.rotation.y = angleY;
    lidGroup.add(m);
  };
  addLoop(geos.loopLarge, 0);
  addLoop(geos.loopLarge, Math.PI);
  addLoop(geos.loopSmall, Math.PI * 0.42);
  addLoop(geos.loopSmall, Math.PI * 1.42);

  lidGroup.add(new THREE.Mesh(geos.tailL, ribbonMat), new THREE.Mesh(geos.tailR, ribbonMat));

  const bowKnot = new THREE.Mesh(geos.knot, ribbonMat);
  bowKnot.position.set(0, 0.17, 0);
  bowKnot.scale.set(1.15, 0.88, 1.05);
  lidGroup.add(bowKnot);

  const innerGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.glowSprite,
      color: 0xffd166,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  innerGlow.position.set(0, 0.96, 0);
  innerGlow.scale.set(1.35, 1.35, 1);
  group.add(innerGlow);

  addContactShadow(group, textures.contactShadow, 1.65, 1.65, 0.62);

  const hitProxy = new THREE.Mesh(geos.hit, new THREE.MeshBasicMaterial({ visible: false }));
  hitProxy.position.set(0, 0.72, 0);
  hitProxy.layers.set(1);
  hitProxy.userData = { giftBoxId: boxId };
  group.add(hitProxy);

  return { group, lidGroup, innerGlow, hitProxy, boxId };
}

export interface VinylRecordHandle {
  group: THREE.Group;
  discGroup: THREE.Group;
  tonearmPivot: THREE.Group;
}

/**
 * Composite 3D Spinning Glossy Grooved Vinyl LP with lightweight metallic reflections & tonearm.
 */
export function createVinylRecord(textures: ProceduralTextureBundle): VinylRecordHandle {
  const group = new THREE.Group();
  const discGroup = new THREE.Group();
  group.add(discGroup);

  const edgeMat = new THREE.MeshStandardMaterial({
    color: 0x161224,
    roughness: 0.25,
    metalness: 0.35,
  });
  const topMat = new THREE.MeshStandardMaterial({
    map: textures.vinylGroove,
    roughness: 0.14,
    metalness: 0.36,
  });
  const discMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 1.75, 0.048, 44),
    [edgeMat, topMat, topMat],
  );
  discMesh.rotation.x = Math.PI / 2;
  discMesh.castShadow = true;
  discGroup.add(discMesh);

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf7cf86,
    metalness: 0.92,
    roughness: 0.15,
  });
  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.14, 14), goldMat);
  spindle.rotation.x = Math.PI / 2;
  spindle.position.z = 0.05;
  discGroup.add(spindle);

  const backRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.82, 0.025, 10, 44),
    new THREE.MeshStandardMaterial({
      color: 0xff6eb4,
      emissive: 0xff4fa3,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    }),
  );
  backRing.position.z = -0.04;
  group.add(backRing);

  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xe6dff0,
    metalness: 0.9,
    roughness: 0.18,
  });
  const tonearmPivot = new THREE.Group();
  tonearmPivot.position.set(1.92, 1.28, 0.12);
  group.add(tonearmPivot);

  const pivotBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.16, 18), silverMat);
  pivotBase.rotation.x = Math.PI / 2;
  tonearmPivot.add(pivotBase);

  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.18, 0.06),
    new THREE.Vector3(-0.18, -0.78, 0.08),
    new THREE.Vector3(-0.46, -1.62, 0.07),
    new THREE.Vector3(-0.68, -1.96, 0.05),
  ]);
  const armTube = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 18, 0.032, 8, false), silverMat);
  tonearmPivot.add(armTube);

  const cartridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.26, 0.09),
    new THREE.MeshStandardMaterial({
      color: 0xff5ca8,
      emissive: 0x70103a,
      emissiveIntensity: 0.38,
      roughness: 0.25,
      metalness: 0.35,
    }),
  );
  cartridge.position.set(-0.71, -2.02, 0.04);
  cartridge.rotation.z = -0.36;
  tonearmPivot.add(cartridge);

  return { group, discGroup, tonearmPivot };
}

export interface BloomingRoseHandle {
  group: THREE.Group;
  bloomGroup: THREE.Group;
  haloSprite: THREE.Sprite;
}

/**
 * Sculptural 3D Velvet Crimson-Magenta Blooming Rose with 26 layered petals
 * rendered via ONE single InstancedMesh (26 draw calls -> 1 draw call!).
 */
export function createBloomingRose(textures: ProceduralTextureBundle): BloomingRoseHandle {
  const group = new THREE.Group();
  const bloomGroup = new THREE.Group();
  bloomGroup.position.set(0, 0.62, 0);
  group.add(bloomGroup);

  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, 0);
  petalShape.bezierCurveTo(0.24, 0.08, 0.34, 0.38, 0.2, 0.62);
  petalShape.bezierCurveTo(0.08, 0.74, -0.08, 0.74, -0.2, 0.62);
  petalShape.bezierCurveTo(-0.34, 0.38, -0.24, 0.08, 0, 0);

  const petalGeo = new THREE.ExtrudeGeometry(petalShape, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.007,
    bevelSegments: 1,
    curveSegments: 8,
  });
  const pPos = petalGeo.attributes.position;
  for (let i = 0; i < pPos.count; i++) {
    const px = pPos.getX(i);
    const py = pPos.getY(i);
    const pz = pPos.getZ(i);
    const cup = -px * px * 1.45;
    const curl = py > 0.42 ? (py - 0.42) * (py - 0.42) * 1.35 : 0;
    pPos.setZ(i, pz + cup + curl);
  }
  petalGeo.computeVertexNormals();

  const petalMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x48061a,
    emissiveIntensity: 0.36,
    roughness: 0.44,
    metalness: 0.08,
  });

  // All 26 layered rose petals rendered in 1 InstancedMesh draw call!
  const rings = [
    { count: 5, radius: 0.07, tilt: 0.22, scale: 0.52, y: 0.06, hex: 0xb80f3c, offset: 0 },
    { count: 6, radius: 0.14, tilt: 0.44, scale: 0.72, y: 0.03, hex: 0xc91446, offset: 0.5 },
    { count: 7, radius: 0.21, tilt: 0.72, scale: 0.92, y: -0.01, hex: 0xe6205a, offset: 0.22 },
    { count: 8, radius: 0.27, tilt: 1.05, scale: 1.08, y: -0.05, hex: 0xff4280, offset: 0.65 },
  ];

  const totalPetals = 5 + 6 + 7 + 8;
  const petalsInst = new THREE.InstancedMesh(petalGeo, petalMat, totalPetals);
  const pivotObj = new THREE.Object3D();
  const childObj = new THREE.Object3D();
  pivotObj.add(childObj);
  const col = new THREE.Color();
  let idx = 0;

  rings.forEach((ring) => {
    col.setHex(ring.hex);
    for (let i = 0; i < ring.count; i++) {
      const angle = (i / ring.count) * Math.PI * 2 + ring.offset;
      pivotObj.position.set(0, ring.y, 0);
      pivotObj.rotation.set(0, angle, 0);
      childObj.position.set(0, 0, ring.radius);
      childObj.rotation.set(ring.tilt, 0, 0);
      childObj.scale.setScalar(ring.scale);
      pivotObj.updateMatrixWorld(true);
      petalsInst.setMatrixAt(idx, childObj.matrixWorld);
      petalsInst.setColorAt(idx, col);
      idx++;
    }
  });
  petalsInst.instanceMatrix.needsUpdate = true;
  if (petalsInst.instanceColor) petalsInst.instanceColor.needsUpdate = true;
  petalsInst.computeBoundingSphere();
  bloomGroup.add(petalsInst);

  // Glowing champagne-gold heart bud deep inside the rose
  const budCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 12, 10),
    new THREE.MeshStandardMaterial({
      color: 0xffd166,
      emissive: 0xff8c42,
      emissiveIntensity: 1.1,
      roughness: 0.3,
    }),
  );
  budCore.position.y = 0.22;
  bloomGroup.add(budCore);

  // Emerald calyx & 5 sepals cradling the bloom
  const stemMat = new THREE.MeshStandardMaterial({
    color: 0x2a7b4f,
    roughness: 0.52,
    metalness: 0.06,
    emissive: 0x0a2618,
    emissiveIntensity: 0.25,
  });
  const calyx = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), stemMat);
  calyx.scale.set(1, 0.72, 1);
  calyx.position.y = -0.1;
  bloomGroup.add(calyx);

  const sepalGeo = new THREE.ConeGeometry(0.08, 0.36, 5);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const sepal = new THREE.Mesh(sepalGeo, stemMat);
    sepal.position.set(Math.cos(a) * 0.22, -0.14, Math.sin(a) * 0.22);
    sepal.rotation.z = -Math.cos(a) * 1.1;
    sepal.rotation.x = Math.sin(a) * 1.1;
    bloomGroup.add(sepal);
  }

  // Graceful S-curved emerald stem
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.54, 0),
    new THREE.Vector3(0.06, 0.05, 0.04),
    new THREE.Vector3(-0.07, -0.58, -0.02),
    new THREE.Vector3(0.02, -1.28, 0.03),
  ]);
  const stemMesh = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 18, 0.048, 8, false), stemMat);
  stemMesh.castShadow = true;
  group.add(stemMesh);

  // Sculpted 3D rose leaves along the stem
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(0.16, 0.12, 0.2, 0.36, 0, 0.52);
  leafShape.bezierCurveTo(-0.2, 0.36, -0.16, 0.12, 0, 0);
  const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 1,
    curveSegments: 7,
  });
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x359660,
    emissive: 0x0c2e1c,
    emissiveIntensity: 0.24,
    roughness: 0.38,
    metalness: 0.08,
  });

  const leafPlacements = [
    { pos: [0.05, -0.05, 0.04], rot: [0.4, 0.3, -1.15], scale: 0.95 },
    { pos: [-0.04, -0.35, -0.02], rot: [0.35, -0.4, 1.18], scale: 1.05 },
    { pos: [-0.02, -0.72, 0.0], rot: [0.5, 1.2, -1.05], scale: 0.85 },
  ];
  leafPlacements.forEach((lp) => {
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.position.set(lp.pos[0], lp.pos[1], lp.pos[2]);
    leaf.rotation.set(lp.rot[0], lp.rot[1], lp.rot[2]);
    leaf.scale.setScalar(lp.scale);
    group.add(leaf);
  });

  // Soft warm crimson-pink glow halo behind the rose bloom
  const haloSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.glowSprite,
      color: 0xff5c94,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  haloSprite.position.set(0, 0.72, -0.35);
  haloSprite.scale.set(2.9, 2.9, 1);
  group.add(haloSprite);

  bloomGroup.rotation.x = 0.28;

  return { group, bloomGroup, haloSprite };
}

export interface FairyLightArchHandle {
  group: THREE.Group;
  bulbMaterials: THREE.MeshStandardMaterial[];
  bulbSprites: THREE.Sprite[];
}

/**
 * Draped multi-color fairy light garland arch framing the midnight stage.
 */
export function createFairyLightArch(textures: ProceduralTextureBundle): FairyLightArchHandle {
  const group = new THREE.Group();
  const bulbMaterials: THREE.MeshStandardMaterial[] = [];
  const bulbSprites: THREE.Sprite[] = [];

  const cableMat = new THREE.MeshStandardMaterial({
    color: 0x3b2c4e,
    roughness: 0.7,
    metalness: 0.3,
  });

  const postMat = new THREE.MeshStandardMaterial({
    color: 0xd9ae6c,
    metalness: 0.88,
    roughness: 0.24,
  });
  const postGeo = new THREE.CylinderGeometry(0.024, 0.036, 3.6, 10);
  const leftPost = new THREE.Mesh(postGeo, postMat);
  leftPost.position.set(-5.8, 1.8, -2.8);
  const rightPost = new THREE.Mesh(postGeo, postMat);
  rightPost.position.set(5.8, 1.8, -2.8);
  group.add(leftPost, rightPost);

  const wireCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-5.8, 3.45, -2.8),
    new THREE.Vector3(-2.9, 2.75, -3.05),
    new THREE.Vector3(0, 2.55, -3.15),
    new THREE.Vector3(2.9, 2.75, -3.05),
    new THREE.Vector3(5.8, 3.45, -2.8),
  ]);
  const wireMesh = new THREE.Mesh(new THREE.TubeGeometry(wireCurve, 32, 0.012, 5, false), cableMat);
  group.add(wireMesh);

  const initialColors = [0xff5ca8, 0xffd166, 0x9d6bff, 0x4ce8ff, 0xff8a65];
  const bulbGeo = new THREE.SphereGeometry(0.055, 8, 8);

  const count = 15;
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const p = wireCurve.getPoint(t);
    const colHex = initialColors[i % initialColors.length];

    const mat = new THREE.MeshStandardMaterial({
      color: colHex,
      emissive: colHex,
      emissiveIntensity: 2.2,
      roughness: 0.15,
    });
    bulbMaterials.push(mat);

    const bulb = new THREE.Mesh(bulbGeo, mat);
    bulb.position.set(p.x, p.y - 0.06, p.z);
    group.add(bulb);

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: textures.glowSprite,
        color: colHex,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    halo.position.set(p.x, p.y - 0.06, p.z);
    halo.scale.set(0.55, 0.55, 1);
    bulbSprites.push(halo);
    group.add(halo);
  }

  return { group, bulbMaterials, bulbSprites };
}

export interface SparkleFieldHandle {
  points: THREE.Points;
  update: (dt: number, elapsed: number) => void;
  setPalette: (hexes: number[]) => void;
  dispose: () => void;
}

/**
 * Refined subtle evening bokeh & golden firefly motes drifting softly through the midnight air.
 */
export function createSparkleField(glowSprite: THREE.CanvasTexture, count = 72): SparkleFieldHandle {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const baseAngles = new Float32Array(count);
  const radii = new Float32Array(count);
  const speeds = new Float32Array(count);

  const defaultPalette = [0xffa8cc, 0xd4b2ff, 0xffe4a8, 0xffc6de, 0x9de6ff];
  const scratchColor = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (i % 9) * 0.41;
    const r = 2.4 + (((i * 67) % 100) / 100) * 6.8;
    const y = 0.35 + (((i * 43) % 100) / 100) * 4.8;
    baseAngles[i] = a;
    radii[i] = r;
    speeds[i] = 0.07 + ((i * 17) % 10) * 0.016;

    positions[i * 3] = Math.cos(a) * r;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = Math.sin(a) * r - 1.2;

    scratchColor.setHex(defaultPalette[i % defaultPalette.length]);
    colors[i * 3] = scratchColor.r;
    colors[i * 3 + 1] = scratchColor.g;
    colors[i * 3 + 2] = scratchColor.b;
  }

  const posAttr = new THREE.BufferAttribute(positions, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', posAttr);
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.14,
    map: glowSprite,
    vertexColors: true,
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });

  const points = new THREE.Points(geo, mat);

  const update = (dt: number, elapsed: number) => {
    const safeDt = Math.min(dt, 0.05);
    for (let i = 0; i < count; i++) {
      const idx3 = i * 3;
      let y = positions[idx3 + 1] + speeds[i] * safeDt;
      if (y > 5.2) y = 0.2;
      const angle = baseAngles[i] + elapsed * 0.055 * (i % 2 === 0 ? 1 : -1);
      const r = radii[i];
      positions[idx3] = Math.cos(angle) * r;
      positions[idx3 + 1] = y;
      positions[idx3 + 2] = Math.sin(angle) * r - 0.8;
    }
    posAttr.needsUpdate = true;
  };

  const setPalette = (hexes: number[]) => {
    const colAttr = geo.attributes.color as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      scratchColor.setHex(hexes[i % hexes.length]);
      colors[i * 3] = scratchColor.r;
      colors[i * 3 + 1] = scratchColor.g;
      colors[i * 3 + 2] = scratchColor.b;
    }
    colAttr.needsUpdate = true;
  };

  return {
    points,
    update,
    setPalette,
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

export interface ConfettiSystem {
  mesh: THREE.InstancedMesh;
  burst: (origin: THREE.Vector3) => void;
  setPalette: (hexes: number[]) => void;
  update: (dt: number, elapsed: number) => void;
  dispose: () => void;
}

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

/**
 * InstancedMesh of delicate silk rose & blossom petals drifting gracefully through the midnight air.
 */
export function createConfettiSystem(count = 44): ConfettiSystem {
  const petalGeo = createDelicatePetalGeometry();

  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.42,
    metalness: 0.12,
    emissive: 0x301028,
    emissiveIntensity: 0.28,
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.InstancedMesh(petalGeo, mat, count);
  mesh.frustumCulled = false;

  const initialPalette = [0xff8fb8, 0xffd6e6, 0xffe09e, 0xd8a8ff, 0xff6b9d, 0xfff2e2];

  const basePos: THREE.Vector3[] = [];
  const curPos: THREE.Vector3[] = [];
  const vel: THREE.Vector3[] = [];
  const rotSpeed: THREE.Vector3[] = [];
  const scales: number[] = [];
  let burstTimer = 0;

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (i % 7) * 0.45;
    const radius = 2.8 + (((i * 53) % 100) / 100) * 4.8;
    const y = 0.65 + (((i * 29) % 100) / 100) * 3.8;
    const p = new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius - 1.3);
    basePos.push(p.clone());
    curPos.push(p.clone());
    vel.push(new THREE.Vector3());
    rotSpeed.push(new THREE.Vector3(0.3 + (i % 5) * 0.14, 0.35 + (i % 4) * 0.16, 0.22 + (i % 3) * 0.14));
    scales.push(0.65 + ((i * 19) % 10) * 0.065);

    _color.setHex(initialPalette[i % initialPalette.length]);
    mesh.setColorAt(i, _color);
    _dummy.position.copy(p);
    _dummy.scale.setScalar(scales[i]);
    _dummy.updateMatrix();
    mesh.setMatrixAt(i, _dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

  const setPalette = (hexes: number[]) => {
    for (let i = 0; i < count; i++) {
      _color.setHex(hexes[i % hexes.length]);
      mesh.setColorAt(i, _color);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  };

  const burst = (origin: THREE.Vector3) => {
    burstTimer = 4.5;
    for (let i = 0; i < count; i++) {
      curPos[i].copy(origin);
      const theta = Math.random() * Math.PI * 2;
      const up = 2.1 + Math.random() * 3.6;
      const spread = 1.0 + Math.random() * 3.2;
      vel[i].set(Math.cos(theta) * spread, up, Math.sin(theta) * spread);
    }
  };

  const update = (dt: number, elapsed: number) => {
    const safeDt = Math.min(dt, 0.05);
    if (burstTimer > 0) {
      burstTimer = Math.max(0, burstTimer - safeDt);
      for (let i = 0; i < count; i++) {
        vel[i].y -= 2.35 * safeDt;
        vel[i].multiplyScalar(1 - 0.95 * safeDt);
        curPos[i].addScaledVector(vel[i], safeDt);
        curPos[i].x += Math.sin(elapsed * 2.4 + i) * 0.32 * safeDt;
        if (curPos[i].y < 0.06) {
          curPos[i].y = 0.06;
          vel[i].y *= -0.2;
          vel[i].x *= 0.55;
          vel[i].z *= 0.55;
        }
        _dummy.position.copy(curPos[i]);
        _dummy.rotation.set(
          elapsed * rotSpeed[i].x * 2.2,
          elapsed * rotSpeed[i].y * 2.2,
          elapsed * rotSpeed[i].z * 2.2,
        );
        _dummy.scale.setScalar(scales[i] * (0.95 + Math.min(1, burstTimer) * 0.25));
        _dummy.updateMatrix();
        mesh.setMatrixAt(i, _dummy.matrix);
      }
    } else {
      for (let i = 0; i < count; i++) {
        const bp = basePos[i];
        curPos[i].x = THREE.MathUtils.damp(curPos[i].x, bp.x + Math.sin(elapsed * 0.42 + i) * 0.32, 1.4, safeDt);
        curPos[i].y = THREE.MathUtils.damp(curPos[i].y, bp.y + Math.cos(elapsed * 0.52 + i * 0.7) * 0.26, 1.4, safeDt);
        curPos[i].z = THREE.MathUtils.damp(curPos[i].z, bp.z + Math.sin(elapsed * 0.35 + i * 1.1) * 0.22, 1.4, safeDt);
        _dummy.position.copy(curPos[i]);
        _dummy.rotation.set(
          elapsed * rotSpeed[i].x,
          elapsed * rotSpeed[i].y,
          elapsed * rotSpeed[i].z,
        );
        _dummy.scale.setScalar(scales[i]);
        _dummy.updateMatrix();
        mesh.setMatrixAt(i, _dummy.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  };

  return {
    mesh,
    burst,
    setPalette,
    update,
    dispose: () => {
      petalGeo.dispose();
      mat.dispose();
    },
  };
}
