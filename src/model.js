import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const HAIR_COLOURS = {
  base: 0x27211d,
  warm: 0x3a2a21,
  soft: 0x41352e,
  glossy: 0x1f1b18,
  light: 0x5a4637,
};

const SKIN = 0xd7a47f;
const SKIN_SHADOW = 0xb97c5e;
const LINE = 0x151515;

function clamp(value, min = 0, max = 1) {
  return Math.max(min, Math.min(max, value));
}

function lerp(a, b, amount) {
  return a + (b - a) * amount;
}

function toUnit(value) {
  return clamp((Number(value) || 0) / 100);
}

function hashString(input) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function disposeObject(object) {
  object.traverse((child) => {
    if (child.geometry) child.geometry.dispose();
    if (child.material) {
      if (Array.isArray(child.material)) {
        child.material.forEach((material) => material.dispose());
      } else {
        child.material.dispose();
      }
    }
  });
}

export class HairPreview3D {
  constructor(container) {
    this.container = container;
    this.style = null;
    this.params = {};
    this.queued = false;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf7f5ef);

    this.camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    this.camera.position.set(0, 0.18, 4.45);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.className = "three-canvas";
    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = false;
    this.controls.minDistance = 3.0;
    this.controls.maxDistance = 6.0;
    this.controls.target.set(0, 0.05, 0);

    this.modelRoot = new THREE.Group();
    this.scene.add(this.modelRoot);

    this.setupLights();
    this.resize();

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.container);
    window.addEventListener("resize", () => this.resize());

    this.animate = this.animate.bind(this);
    this.animate();
  }

  setupLights() {
    const hemi = new THREE.HemisphereLight(0xffffff, 0x8b7660, 1.25);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffffff, 2.1);
    key.position.set(2.8, 3.6, 3.8);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0x8fc6c0, 0.85);
    rim.position.set(-3.2, 2.4, -2.6);
    this.scene.add(rim);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(1.35, 80),
      new THREE.MeshStandardMaterial({ color: 0xe8e0d2, roughness: 0.9 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.28;
    floor.receiveShadow = true;
    this.scene.add(floor);
  }

  resize() {
    const rect = this.container.getBoundingClientRect();
    const width = Math.max(320, Math.floor(rect.width));
    const height = Math.max(360, Math.floor(rect.height || width * 1.08));
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  animate() {
    requestAnimationFrame(this.animate);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  setStyle(style, params = style.controls) {
    this.style = style;
    this.params = { ...style.controls, ...params };
    this.rebuild();
  }

  updateParams(params) {
    this.params = { ...this.params, ...params };
    if (this.queued) return;
    this.queued = true;
    requestAnimationFrame(() => {
      this.queued = false;
      this.rebuild();
    });
  }

  capture() {
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement.toDataURL("image/png");
  }

  rebuild() {
    if (!this.style) return;
    disposeObject(this.modelRoot);
    this.scene.remove(this.modelRoot);

    const root = new THREE.Group();
    root.rotation.y = -0.08;
    this.modelRoot = root;
    this.scene.add(root);

    const values = this.normalisedValues();
    this.fitModelToFrame(root, values);
    this.createHead(root, values);
    this.createHair(root, values);
    this.createFaceDetails(root, values);
  }

  normalisedValues() {
    return {
      overall: toUnit(this.params.overallLength),
      side: toUnit(this.params.sideLength),
      top: toUnit(this.params.topVolume),
      layers: toUnit(this.params.layers),
      curl: toUnit(this.params.curl),
      fringe: toUnit(this.params.fringe),
    };
  }

  fitModelToFrame(root, values) {
    const family = this.style.model.family;
    const longFamilies = new Set([
      "long",
      "layeredLong",
      "longMid",
      "layersMid",
      "flipOut",
      "waves",
      "curls",
      "pony",
      "bun",
      "halfUp",
    ]);
    const lengthFit = clamp((values.overall - 0.52) / 0.48);
    const familyFit = longFamilies.has(family) ? 0.16 : 0;
    const scale = lerp(1, 0.78, clamp(lengthFit + familyFit, 0, 1));
    root.scale.setScalar(scale);
    root.position.y = lerp(0, 0.12, clamp(lengthFit + familyFit, 0, 1));
  }

  createHead(root) {
    const skinMaterial = new THREE.MeshStandardMaterial({
      color: SKIN,
      roughness: 0.62,
      metalness: 0.02,
    });
    const blushMaterial = new THREE.MeshStandardMaterial({
      color: SKIN_SHADOW,
      roughness: 0.7,
    });

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.28, 0.58, 32), skinMaterial);
    neck.position.set(0, -0.78, -0.01);
    neck.castShadow = true;
    root.add(neck);

    const head = this.ellipsoid([0.62, 0.84, 0.56], [0, 0.05, 0], skinMaterial, 40, 24);
    head.castShadow = true;
    root.add(head);

    const nose = this.ellipsoid([0.075, 0.115, 0.12], [0, 0.09, 0.56], blushMaterial, 18, 12);
    root.add(nose);

    const leftEar = this.ellipsoid([0.085, 0.17, 0.05], [-0.61, 0.03, -0.03], skinMaterial, 18, 12);
    const rightEar = leftEar.clone();
    rightEar.position.x = 0.61;
    root.add(leftEar, rightEar);

    const shoulderMaterial = new THREE.MeshStandardMaterial({
      color: 0x2f4a4d,
      roughness: 0.82,
    });
    const shoulders = this.ellipsoid([0.92, 0.22, 0.42], [0, -1.17, -0.04], shoulderMaterial, 32, 12);
    shoulders.castShadow = true;
    root.add(shoulders);
  }

  createFaceDetails(root) {
    const eyeMaterial = new THREE.MeshStandardMaterial({ color: LINE, roughness: 0.4 });
    const browMaterial = new THREE.MeshStandardMaterial({ color: 0x2b221e, roughness: 0.5 });

    const leftEye = this.ellipsoid([0.035, 0.018, 0.015], [-0.18, 0.22, 0.54], eyeMaterial, 12, 8);
    const rightEye = leftEye.clone();
    rightEye.position.x = 0.18;
    root.add(leftEye, rightEye);

    const leftBrow = this.makeRoundedBar(0.18, 0.018, 0.018, browMaterial);
    leftBrow.position.set(-0.18, 0.34, 0.54);
    leftBrow.rotation.z = 0.12;
    const rightBrow = leftBrow.clone();
    rightBrow.position.x = 0.18;
    rightBrow.rotation.z = -0.12;
    root.add(leftBrow, rightBrow);

    if (!["beard", "shave"].includes(this.style.model.family) && this.style.gender === "men" && this.params.overallLength < 35) {
      this.addBeard(root, 0.18);
    }
  }

  createHair(root, values) {
    const family = this.style.model.family;
    const accent = this.style.model.accent || "";
    const colour = this.pickHairColour(family, accent);
    const hairMaterial = new THREE.MeshStandardMaterial({
      color: colour,
      roughness: family === "slickBack" || accent === "sleek" ? 0.32 : 0.58,
      metalness: family === "slickBack" || accent === "sleek" ? 0.05 : 0,
    });
    const strandMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(colour).offsetHSL(0, 0, 0.08),
      roughness: 0.75,
    });

    const hair = new THREE.Group();
    root.add(hair);

    switch (family) {
      case "buzz":
        this.addShortCap(hair, values, hairMaterial, 0.35);
        break;
      case "fade":
      case "short":
      case "lineUp":
        this.addShortCap(hair, values, hairMaterial, family === "lineUp" ? 0.72 : 0.58);
        break;
      case "sidePart":
        this.addSidePart(hair, values, hairMaterial, strandMaterial);
        break;
      case "pompadour":
        this.addPompadour(hair, values, hairMaterial, strandMaterial);
        break;
      case "slickBack":
        this.addSlickBack(hair, values, hairMaterial, strandMaterial);
        break;
      case "quiff":
        this.addQuiff(hair, values, hairMaterial, strandMaterial);
        break;
      case "middlePart":
        this.addMiddlePart(hair, values, hairMaterial, strandMaterial);
        break;
      case "fringe":
        this.addTexturedFringe(hair, values, hairMaterial, strandMaterial);
        break;
      case "mullet":
        this.addMullet(hair, values, hairMaterial, strandMaterial);
        break;
      case "wolf":
        this.addWolf(hair, values, hairMaterial, strandMaterial);
        break;
      case "curls":
        this.addCurlyHair(hair, values, hairMaterial, strandMaterial);
        break;
      case "pixie":
        this.addPixie(hair, values, hairMaterial, strandMaterial);
        break;
      case "bob":
      case "bluntBob":
      case "layeredBob":
      case "frenchBob":
      case "fringeBob":
      case "sideFringe":
        this.addBob(hair, values, hairMaterial, strandMaterial);
        break;
      case "curtain":
        this.addCurtain(hair, values, hairMaterial, strandMaterial);
        break;
      case "longMid":
      case "layersMid":
      case "flipOut":
      case "long":
      case "layeredLong":
      case "waves":
        this.addLongHair(hair, values, hairMaterial, strandMaterial);
        break;
      case "pony":
      case "bun":
      case "halfUp":
        this.addTiedStyle(hair, values, hairMaterial, strandMaterial);
        break;
      case "beard":
      case "shave":
        this.addShortCap(hair, values, hairMaterial, 0.5);
        break;
      default:
        this.addShortCap(hair, values, hairMaterial, 0.55);
    }

    if (family === "lineUp") this.addLineUpMarks(hair);
    if (family === "beard") this.addBeard(root, 0.78);
    if (family === "shave") this.addBeard(root, 0.08);
  }

  pickHairColour(family, accent) {
    if (accent === "sleek" || family === "slickBack") return HAIR_COLOURS.glossy;
    if (["frenchBob", "french", "eggRoll"].includes(accent)) return HAIR_COLOURS.warm;
    if (["air", "soft", "faceFrame"].includes(accent)) return HAIR_COLOURS.soft;
    if (["waves", "loose"].includes(accent)) return HAIR_COLOURS.light;
    return HAIR_COLOURS.base;
  }

  addShortCap(group, v, material, density = 0.55) {
    const topHeight = lerp(0.05, 0.28, v.top) + lerp(0.02, 0.16, v.overall) * density;
    const sideBulk = lerp(0.13, 0.28, 1 - v.side) + lerp(0.01, 0.08, v.overall);
    const cap = this.ellipsoid([0.62, 0.18 + topHeight, 0.57], [0, 0.69 + topHeight * 0.25, -0.01], material);
    const left = this.ellipsoid([sideBulk, 0.42 - v.side * 0.16, 0.30], [-0.52, 0.31 - v.side * 0.04, -0.02], material, 28, 16);
    const right = left.clone();
    right.position.x = 0.52;
    const back = this.ellipsoid([0.48, 0.32 + v.overall * 0.14, 0.12], [0, 0.31, -0.48], material, 28, 14);
    group.add(cap, left, right, back);

    if (this.style.model.family === "fade") {
      const fadeLineY = lerp(0.04, 0.38, v.side);
      const fade = this.makeRoundedBar(1.05, 0.018, 0.018, material);
      fade.position.set(0, fadeLineY, 0.48);
      fade.rotation.x = -0.06;
      group.add(fade);
    }

    this.addTexture(group, v, material, Math.round(12 + v.layers * 18), 0.22);
  }

  addSidePart(group, v, material, strandMaterial) {
    this.addShortCap(group, v, material, 0.75);
    const sweep = this.ellipsoid([0.44, 0.18 + v.top * 0.26, 0.34], [0.16, 0.84 + v.top * 0.1, 0.17], material);
    sweep.rotation.z = -0.18;
    group.add(sweep);

    const part = this.makeRoundedBar(0.54, 0.018, 0.018, new THREE.MeshStandardMaterial({ color: 0x876b58, roughness: 0.7 }));
    part.position.set(-0.16, 0.89, 0.22);
    part.rotation.set(0.34, -0.1, 1.1);
    group.add(part);
    this.addTexture(group, v, strandMaterial, 22, 0.18);
  }

  addPompadour(group, v, material, strandMaterial) {
    this.addShortCap(group, v, material, 0.7);
    const roll = this.ellipsoid([0.44, 0.30 + v.top * 0.42, 0.28], [0, 0.9 + v.top * 0.18, 0.35], material, 40, 22);
    roll.rotation.x = -0.24;
    const crown = this.ellipsoid([0.46, 0.2 + v.top * 0.22, 0.33], [0, 0.78 + v.top * 0.1, -0.05], material);
    group.add(crown, roll);
    this.addSweptStrands(group, v, strandMaterial, 24, "back");
  }

  addSlickBack(group, v, material, strandMaterial) {
    this.addShortCap(group, v, material, 0.62);
    const swept = this.ellipsoid([0.52, 0.16 + v.top * 0.18, 0.54], [0, 0.83 + v.top * 0.07, -0.1], material, 40, 18);
    swept.rotation.x = 0.14;
    group.add(swept);
    this.addSweptStrands(group, v, strandMaterial, 32, "back");
  }

  addQuiff(group, v, material, strandMaterial) {
    this.addShortCap(group, v, material, 0.72);
    const quiff = this.ellipsoid([0.38, 0.28 + v.top * 0.34, 0.24], [0.05, 0.9 + v.top * 0.12, 0.34], material);
    quiff.rotation.set(-0.18, 0.08, -0.14);
    group.add(quiff);
    this.addSweptStrands(group, v, strandMaterial, 26, "side");
  }

  addMiddlePart(group, v, material, strandMaterial) {
    this.addShortCap(group, v, material, 0.78);
    const left = this.ellipsoid([0.26, 0.24 + v.fringe * 0.14, 0.21], [-0.2, 0.62, 0.42], material, 28, 14);
    left.rotation.set(-0.36, 0.12, -0.22);
    const right = left.clone();
    right.position.x = 0.2;
    right.rotation.z = 0.22;
    const gap = this.makeRoundedBar(0.38, 0.014, 0.014, new THREE.MeshStandardMaterial({ color: 0x8e6e5b, roughness: 0.75 }));
    gap.position.set(0, 0.84, 0.37);
    gap.rotation.x = 0.42;
    group.add(left, right, gap);
    this.addSweptStrands(group, v, strandMaterial, 24, "curtain");
  }

  addTexturedFringe(group, v, material, strandMaterial) {
    this.addShortCap(group, v, material, 0.9);
    const fringe = this.ellipsoid([0.46, 0.18 + v.fringe * 0.2, 0.18 + v.fringe * 0.16], [0, 0.54 - v.fringe * 0.06, 0.48], material, 34, 18);
    fringe.rotation.x = -0.4;
    group.add(fringe);
    this.addTexture(group, v, strandMaterial, 30 + Math.round(v.layers * 18), 0.34);
    if (v.curl > 0.15) this.addCurlStrands(group, v, strandMaterial, 16, 0.2);
  }

  addMullet(group, v, material, strandMaterial) {
    this.addShortCap(group, v, material, 0.8);
    const backDrop = this.ellipsoid([0.38, 0.34 + v.overall * 0.52, 0.15], [0, -0.05 - v.overall * 0.18, -0.5], material, 32, 18);
    const tail = this.ellipsoid([0.28, 0.28 + v.layers * 0.36, 0.12], [0, -0.46 - v.overall * 0.18, -0.44], material, 24, 14);
    group.add(backDrop, tail);
    this.addTexture(group, v, strandMaterial, 28 + Math.round(v.layers * 22), 0.28);
  }

  addWolf(group, v, material, strandMaterial) {
    this.addShortCap(group, v, material, 1.05);
    const sides = [
      this.ellipsoid([0.2, 0.52 + v.overall * 0.24, 0.22], [-0.48, 0.02, 0.04], material, 24, 16),
      this.ellipsoid([0.2, 0.52 + v.overall * 0.24, 0.22], [0.48, 0.02, 0.04], material, 24, 16),
      this.ellipsoid([0.34, 0.42 + v.overall * 0.42, 0.15], [0, -0.24, -0.48], material, 28, 16),
    ];
    group.add(...sides);
    this.addTexture(group, v, strandMaterial, 36 + Math.round(v.layers * 28), 0.32);
    if (v.curl > 0.12) this.addCurlStrands(group, v, strandMaterial, 18, 0.18);
  }

  addCurlyHair(group, v, material, strandMaterial) {
    const cap = this.ellipsoid([0.66, 0.26 + v.top * 0.42, 0.62], [0, 0.77 + v.top * 0.14, 0], material, 40, 22);
    const left = this.ellipsoid([0.22 + v.overall * 0.12, 0.42 + v.overall * 0.24, 0.28], [-0.54, 0.2, 0.02], material);
    const right = left.clone();
    right.position.x = 0.54;
    group.add(cap, left, right);
    this.addCurlStrands(group, v, strandMaterial, 42 + Math.round(v.curl * 34), 0.32 + v.curl * 0.2);
  }

  addPixie(group, v, material, strandMaterial) {
    const cap = this.ellipsoid([0.6, 0.22 + v.top * 0.2, 0.56], [0, 0.69 + v.top * 0.09, 0], material);
    const fringe = this.ellipsoid([0.34, 0.12 + v.fringe * 0.14, 0.16], [-0.08, 0.56, 0.48], material, 28, 12);
    fringe.rotation.set(-0.32, 0.1, -0.18);
    group.add(cap, fringe);
    this.addTexture(group, v, strandMaterial, 28 + Math.round(v.layers * 22), 0.28);
  }

  addBob(group, v, material, strandMaterial) {
    const family = this.style.model.family;
    const isBlunt = family === "bluntBob";
    const isFrench = family === "frenchBob";
    const length = lerp(0.48, 0.88, v.overall);
    const cap = this.ellipsoid([0.62, 0.2 + v.top * 0.14, 0.58], [0, 0.69, 0], material);
    const left = this.ellipsoid([0.2, length, 0.25], [-0.46, 0.08 - length * 0.24, 0.14], material, 30, 18);
    const right = left.clone();
    right.position.x = 0.46;
    const back = this.ellipsoid([0.5, length * 0.86, 0.16], [0, -0.02 - length * 0.24, -0.43], material, 30, 16);
    group.add(cap, left, right, back);

    if (isBlunt) {
      const line = this.makeRoundedBar(0.96, 0.04, 0.04, material);
      line.position.set(0, -0.36 - length * 0.16, 0.18);
      group.add(line);
    }

    const needsFringe = ["frenchBob", "fringeBob", "sideFringe"].includes(family);
    if (needsFringe || v.fringe > 0.3) {
      const fringeWidth = family === "sideFringe" ? 0.36 : 0.48;
      const fringe = this.ellipsoid([fringeWidth, 0.14 + v.fringe * 0.18, 0.14], [family === "sideFringe" ? -0.1 : 0, 0.49 - v.fringe * 0.04, 0.48], material, 30, 14);
      fringe.rotation.set(-0.38, 0.05, family === "sideFringe" ? -0.28 : 0);
      group.add(fringe);
    }

    if (!isBlunt || isFrench) {
      this.addTexture(group, v, strandMaterial, 26 + Math.round(v.layers * 26), 0.22);
    }
  }

  addCurtain(group, v, material, strandMaterial) {
    this.addLongHair(group, v, material, strandMaterial, 0.78);
    const left = this.ellipsoid([0.18, 0.48 + v.fringe * 0.24, 0.16], [-0.24, 0.28, 0.46], material, 26, 14);
    left.rotation.set(-0.22, 0.08, -0.22);
    const right = left.clone();
    right.position.x = 0.24;
    right.rotation.z = 0.22;
    const part = this.makeRoundedBar(0.38, 0.014, 0.014, new THREE.MeshStandardMaterial({ color: 0x9b725d, roughness: 0.76 }));
    part.position.set(0, 0.8, 0.42);
    part.rotation.x = 0.44;
    group.add(left, right, part);
  }

  addLongHair(group, v, material, strandMaterial, lengthMultiplier = 1) {
    const family = this.style.model.family;
    const wave = family === "waves" || family === "flipOut";
    const layerBoost = family === "layeredLong" || family === "layersMid" ? 0.18 : 0;
    const length = lerp(0.8, 1.68, v.overall) * lengthMultiplier;
    const sideLength = length * lerp(0.72, 1.05, v.side);
    const cap = this.ellipsoid([0.62, 0.2 + v.top * 0.16, 0.59], [0, 0.69 + v.top * 0.06, 0], material);
    const back = this.ellipsoid([0.52, length + layerBoost, 0.18], [0, 0.16 - length * 0.52, -0.45], material, 34, 18);
    const left = this.ellipsoid([0.21, sideLength, 0.22], [-0.47, 0.16 - sideLength * 0.5, 0.05], material, 30, 18);
    const right = left.clone();
    right.position.x = 0.47;
    group.add(cap, back, left, right);

    if (family === "flipOut") {
      const leftFlip = this.ellipsoid([0.22, 0.12, 0.2], [-0.48, -0.62, 0.22], material, 20, 10);
      const rightFlip = leftFlip.clone();
      rightFlip.position.x = 0.48;
      group.add(leftFlip, rightFlip);
    }

    if (wave || v.curl > 0.2) {
      this.addCurlStrands(group, v, strandMaterial, 34 + Math.round(v.curl * 34), wave ? 0.28 : 0.2);
    } else {
      this.addSweptStrands(group, v, strandMaterial, 24 + Math.round(v.layers * 24), "down");
    }
  }

  addTiedStyle(group, v, material, strandMaterial) {
    const family = this.style.model.family;
    const high = this.style.model.accent === "high";
    const cap = this.ellipsoid([0.61, 0.18 + v.top * 0.14, 0.57], [0, 0.68 + v.top * 0.05, 0], material);
    const pulled = this.ellipsoid([0.54, 0.12, 0.48], [0, 0.56, -0.15], material, 30, 12);
    group.add(cap, pulled);

    if (family === "bun") {
      const bun = this.ellipsoid([0.34 + v.overall * 0.12, 0.34 + v.overall * 0.1, 0.32], [0, high ? 0.82 : 0.48, -0.68], material, 36, 20);
      group.add(bun);
    } else if (family === "halfUp") {
      const knot = this.ellipsoid([0.22, 0.18, 0.18], [0, 0.62, -0.62], material, 24, 12);
      group.add(knot);
      this.addLongHair(group, v, material, strandMaterial, 0.9);
    } else {
      const anchorY = high ? 0.58 : 0.12;
      const pony = this.ellipsoid([0.18 + v.overall * 0.06, 0.78 + v.overall * 0.58, 0.16], [0, anchorY - 0.55 - v.overall * 0.2, -0.72], material, 24, 18);
      pony.rotation.x = high ? -0.24 : 0.08;
      const tie = this.makeRoundedBar(0.32, 0.04, 0.04, new THREE.MeshStandardMaterial({ color: 0x735f5a, roughness: 0.6 }));
      tie.position.set(0, anchorY, -0.58);
      group.add(pony, tie);
    }

    if (v.fringe > 0.18) {
      const pieces = this.ellipsoid([0.18, 0.32 + v.fringe * 0.16, 0.08], [-0.34, 0.2, 0.44], material, 18, 10);
      const piecesRight = pieces.clone();
      piecesRight.position.x = 0.34;
      group.add(pieces, piecesRight);
    }
    this.addSweptStrands(group, v, strandMaterial, 20, "back");
  }

  addBeard(root, amount) {
    const beardMaterial = new THREE.MeshStandardMaterial({
      color: amount < 0.15 ? 0x2d2420 : 0x241e1b,
      roughness: 0.7,
      transparent: amount < 0.2,
      opacity: amount < 0.2 ? 0.35 : 1,
    });
    const beard = this.ellipsoid([0.42, 0.18 + amount * 0.22, 0.1], [0, -0.33 - amount * 0.06, 0.51], beardMaterial, 30, 14);
    const chin = this.ellipsoid([0.22, 0.12 + amount * 0.18, 0.08], [0, -0.48 - amount * 0.08, 0.44], beardMaterial, 22, 12);
    const leftSide = this.ellipsoid([0.07 + amount * 0.04, 0.24, 0.06], [-0.36, -0.18, 0.42], beardMaterial, 16, 10);
    const rightSide = leftSide.clone();
    rightSide.position.x = 0.36;
    root.add(beard, chin, leftSide, rightSide);
  }

  addLineUpMarks(group) {
    const mat = new THREE.MeshStandardMaterial({ color: 0xf2d6c3, roughness: 0.8 });
    const front = this.makeRoundedBar(0.62, 0.018, 0.012, mat);
    front.position.set(0, 0.57, 0.55);
    const left = this.makeRoundedBar(0.24, 0.014, 0.012, mat);
    left.position.set(-0.42, 0.35, 0.34);
    left.rotation.z = Math.PI / 2;
    const right = left.clone();
    right.position.x = 0.42;
    group.add(front, left, right);
  }

  addTexture(group, v, material, count, spread = 0.22) {
    const rng = mulberry32(hashString(`${this.style.id}-texture`));
    for (let i = 0; i < count; i += 1) {
      const angle = lerp(-2.65, -0.5, rng());
      const x = Math.cos(angle) * lerp(0.12, 0.54, rng());
      const z = Math.sin(angle) * lerp(0.08, 0.44, rng()) + 0.2;
      const y = lerp(0.58, 0.93, rng());
      const length = lerp(0.12, 0.28 + spread, rng()) * lerp(0.65, 1.2, v.layers);
      const points = [
        new THREE.Vector3(x, y, z),
        new THREE.Vector3(x + lerp(-0.05, 0.05, rng()), y - length * 0.5, z + lerp(0.02, 0.1, rng())),
        new THREE.Vector3(x + lerp(-0.08, 0.08, rng()), y - length, z + lerp(0.02, 0.16, rng())),
      ];
      group.add(this.tube(points, 0.006 + v.layers * 0.004, material));
    }
  }

  addSweptStrands(group, v, material, count, direction) {
    const rng = mulberry32(hashString(`${this.style.id}-${direction}`));
    for (let i = 0; i < count; i += 1) {
      const side = lerp(-0.42, 0.42, rng());
      const frontZ = lerp(0.34, 0.53, rng());
      const start = new THREE.Vector3(side, lerp(0.72, 0.96, rng()), frontZ);
      const endZ = direction === "back" ? lerp(-0.34, -0.08, rng()) : direction === "down" ? lerp(-0.1, 0.08, rng()) : lerp(0.06, 0.28, rng());
      const endY = direction === "down" ? lerp(-0.65, -0.18, rng()) : lerp(0.58, 0.82, rng());
      const endX = direction === "side" ? side + lerp(0.12, 0.28, rng()) : side + lerp(-0.06, 0.06, rng());
      const mid = new THREE.Vector3((start.x + endX) / 2, lerp(start.y, endY, 0.48) + 0.08 * v.top, lerp(start.z, endZ, 0.5));
      group.add(this.tube([start, mid, new THREE.Vector3(endX, endY, endZ)], 0.007 + v.layers * 0.004, material));
    }
  }

  addCurlStrands(group, v, material, count, amplitude = 0.28) {
    const rng = mulberry32(hashString(`${this.style.id}-curl`));
    const curlTightness = lerp(1.2, 4.6, v.curl);
    const radius = lerp(0.006, 0.013, v.curl);
    for (let i = 0; i < count; i += 1) {
      const side = rng() < 0.5 ? -1 : 1;
      const xBase = side * lerp(0.12, 0.54, rng());
      const zBase = lerp(-0.18, 0.42, rng());
      const yStart = lerp(0.76, 0.98, rng());
      const drop = lerp(0.28, 0.9 + v.overall * 0.44, rng());
      const phase = rng() * Math.PI * 2;
      const points = [];
      for (let j = 0; j < 8; j += 1) {
        const t = j / 7;
        const wave = Math.sin(t * Math.PI * curlTightness + phase) * amplitude * v.curl;
        points.push(
          new THREE.Vector3(
            xBase + wave * 0.15 * side,
            yStart - drop * t,
            zBase + Math.cos(t * Math.PI * curlTightness + phase) * amplitude * 0.12,
          ),
        );
      }
      group.add(this.tube(points, radius, material));
    }
  }

  makeRoundedBar(width, height, depth, material) {
    const group = new THREE.Group();
    const center = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
    const left = new THREE.Mesh(new THREE.SphereGeometry(height / 2, 12, 8), material);
    const right = left.clone();
    left.position.x = -width / 2;
    right.position.x = width / 2;
    group.add(center, left, right);
    return group;
  }

  ellipsoid(scale, position, material, widthSegments = 32, heightSegments = 18) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, widthSegments, heightSegments), material);
    mesh.scale.set(scale[0], scale[1], scale[2]);
    mesh.position.set(position[0], position[1], position[2]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  tube(points, radius, material) {
    const curve = new THREE.CatmullRomCurve3(points);
    const geometry = new THREE.TubeGeometry(curve, 12, radius, 8, false);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    return mesh;
  }
}
