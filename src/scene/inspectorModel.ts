import * as THREE from 'three';
import { InspectionMaterials } from './materials';

export type InspectorPropKind = 'scanner' | 'console' | 'clipboard' | 'tablet';
export type InspectorHeadwear = 'helmet' | 'hair';

export interface ArticulatedInspector {
  group: THREE.Group;
  hips: THREE.Group;
  torso: THREE.Group;
  neck: THREE.Group;
  head: THREE.Group;
  mouth: THREE.Mesh;
  leftBrow: THREE.Mesh;
  rightBrow: THREE.Mesh;
  leftShoulder: THREE.Group;
  leftElbow: THREE.Group;
  rightShoulder: THREE.Group;
  rightElbow: THREE.Group;
  scannerRay?: THREE.Mesh;
}

export interface InspectorBuildOptions {
  vestMaterial: THREE.MeshStandardMaterial;
  shirtMaterial?: THREE.MeshStandardMaterial;
  skinMaterial?: THREE.MeshStandardMaterial;
  hairMaterial?: THREE.MeshStandardMaterial;
  headwear?: InspectorHeadwear;
  propKind: InspectorPropKind;
  stanceMirror?: 1 | -1;
}

export function buildArticulatedInspector(
  materials: InspectionMaterials,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  addEdges: (mesh: THREE.Mesh, mat?: THREE.LineBasicMaterial) => void,
  options: InspectorBuildOptions,
): ArticulatedInspector {
  const skinMat = options.skinMaterial ?? materials.inspectorSkin;
  const shirtMat = options.shirtMaterial ?? materials.inspectorCoat;
  const hairMat = options.hairMaterial ?? materials.inspectorHairDark;
  const headwear = options.headwear ?? 'helmet';
  const mirror = options.stanceMirror ?? 1;

  const group = new THREE.Group();

  // =========================================================================
  // 1. LOWER BODY: NATURAL GROUNDED STANCE (y = 0 .. 0.88)
  // =========================================================================
  const buildLeg = (side: -1 | 1, strideZ: number, yawAngle: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.1, 0, strideZ);
    legPivot.rotation.y = yawAngle;
    group.add(legPivot);

    // Sculpted enterprise work shoe: sole + rounded toe + heel collar
    const soleGeo = trackGeo(new THREE.BoxGeometry(0.1, 0.025, 0.22));
    const sole = new THREE.Mesh(soleGeo, materials.rubberFoot);
    sole.position.set(0, 0.0125, 0.03);
    legPivot.add(sole);

    const upperShoeGeo = trackGeo(new THREE.BoxGeometry(0.092, 0.052, 0.14));
    const upperShoe = new THREE.Mesh(upperShoeGeo, materials.graphiteHousing);
    upperShoe.position.set(0, 0.048, -0.005);
    legPivot.add(upperShoe);

    const toeCapGeo = trackGeo(new THREE.SphereGeometry(0.047, 14, 12));
    toeCapGeo.scale(0.98, 0.65, 1.32);
    const toeCap = new THREE.Mesh(toeCapGeo, materials.graphiteHousing);
    toeCap.position.set(0, 0.042, 0.075);
    legPivot.add(toeCap);

    // Tapered calf + ankle cuff (y = 0.06 .. 0.45)
    const calfGeo = trackGeo(new THREE.CylinderGeometry(0.058, 0.046, 0.39, 18));
    const calf = new THREE.Mesh(calfGeo, materials.inspectorTrousers);
    calf.position.set(0, 0.255, 0);
    legPivot.add(calf);

    // Subtle knee contour
    const kneeGeo = trackGeo(new THREE.SphereGeometry(0.058, 14, 12));
    const knee = new THREE.Mesh(kneeGeo, materials.inspectorTrousers);
    knee.position.set(0, 0.45, 0.004);
    legPivot.add(knee);

    // Tapered thigh (y = 0.45 .. 0.86)
    const thighGeo = trackGeo(new THREE.CylinderGeometry(0.072, 0.058, 0.41, 18));
    const thigh = new THREE.Mesh(thighGeo, materials.inspectorTrousers);
    thigh.position.set(0, 0.655, 0);
    legPivot.add(thigh);
  };

  // Natural weight-shifted stance rather than parallel robotic cylinders
  buildLeg(-1, mirror * 0.025, -0.07);
  buildLeg(1, -mirror * 0.025, 0.08);

  // Hips / Pelvis + Belt
  const hips = new THREE.Group();
  hips.position.set(0, 0.87, 0);
  group.add(hips);

  const pelvisGeo = trackGeo(new THREE.CylinderGeometry(0.155, 0.165, 0.14, 22));
  pelvisGeo.scale(1.12, 1, 0.72);
  const pelvis = new THREE.Mesh(pelvisGeo, materials.inspectorTrousers);
  pelvis.position.y = -0.01;
  hips.add(pelvis);

  const beltGeo = trackGeo(new THREE.CylinderGeometry(0.158, 0.158, 0.036, 22));
  beltGeo.scale(1.13, 1, 0.73);
  const belt = new THREE.Mesh(beltGeo, materials.graphiteHousing);
  belt.position.y = 0.052;
  hips.add(belt);

  const buckleGeo = trackGeo(new THREE.BoxGeometry(0.05, 0.04, 0.018));
  const buckle = new THREE.Mesh(buckleGeo, materials.steelRoller);
  buckle.position.set(0, 0.052, 0.115);
  hips.add(buckle);

  // =========================================================================
  // 2. SCULPTED TAILORED TORSO, SHIRT COLLAR, LANYARD & REFLECTIVE QC VEST
  // =========================================================================
  const torso = new THREE.Group();
  torso.position.set(0, 0.06, 0);
  hips.add(torso);

  // Smooth anatomical Lathe profile for shirt/jacket torso (waist -> ribcage -> shoulders)
  const torsoProfile = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.155, 0.01),
    new THREE.Vector2(0.15, 0.12),
    new THREE.Vector2(0.172, 0.28),
    new THREE.Vector2(0.188, 0.4),
    new THREE.Vector2(0.145, 0.465),
    new THREE.Vector2(0.062, 0.48),
  ];
  const shirtGeo = trackGeo(new THREE.LatheGeometry(torsoProfile, 24));
  shirtGeo.scale(1.06, 1, 0.68);
  const shirt = new THREE.Mesh(shirtGeo, shirtMat);
  torso.add(shirt);

  // Crisp folded shirt collar
  const collarGeo = trackGeo(new THREE.TorusGeometry(0.072, 0.018, 10, 22));
  collarGeo.rotateX(Math.PI / 2 + 0.16);
  const collar = new THREE.Mesh(collarGeo, shirtMat);
  collar.position.set(0, 0.468, 0.008);
  torso.add(collar);

  // Tailored open-front High-Vis Enterprise QC Vest
  const vestProfile = [
    new THREE.Vector2(0.162, 0.025),
    new THREE.Vector2(0.158, 0.13),
    new THREE.Vector2(0.18, 0.29),
    new THREE.Vector2(0.194, 0.4),
    new THREE.Vector2(0.154, 0.448),
  ];
  const vestGeo = trackGeo(new THREE.LatheGeometry(vestProfile, 24, Math.PI * 0.12, Math.PI * 1.76));
  vestGeo.scale(1.06, 1, 0.69);
  const vest = new THREE.Mesh(vestGeo, options.vestMaterial);
  torso.add(vest);

  // Reflective safety trim band around waist
  const waistTrimGeo = trackGeo(new THREE.CylinderGeometry(0.164, 0.162, 0.032, 24, 1, true));
  waistTrimGeo.scale(1.07, 1, 0.7);
  const waistTrim = new THREE.Mesh(waistTrimGeo, materials.inspectorReflective);
  waistTrim.position.y = 0.125;
  torso.add(waistTrim);

  // Shoulder reflective straps
  const strapGeo = trackGeo(new THREE.BoxGeometry(0.038, 0.02, 0.2));
  [-0.105, 0.105].forEach((sx) => {
    const strap = new THREE.Mesh(strapGeo, materials.inspectorReflective);
    strap.position.set(sx, 0.432, 0);
    torso.add(strap);
  });

  // Lanyard + QC Inspector ID badge on chest
  const lanyardGeo = trackGeo(new THREE.TorusGeometry(0.068, 0.006, 8, 20, Math.PI));
  const lanyard = new THREE.Mesh(lanyardGeo, materials.graphiteHousing);
  lanyard.rotation.x = 0.45;
  lanyard.rotation.z = Math.PI;
  lanyard.position.set(0, 0.42, 0.095);
  torso.add(lanyard);

  const badgeGeo = trackGeo(new THREE.BoxGeometry(0.052, 0.072, 0.008));
  const badge = new THREE.Mesh(badgeGeo, materials.inspectorHelmet);
  badge.position.set(0, 0.305, 0.13);
  addEdges(badge, materials.edgeDark);
  torso.add(badge);

  const badgeBarGeo = trackGeo(new THREE.BoxGeometry(0.044, 0.014, 0.01));
  const badgeBar = new THREE.Mesh(badgeBarGeo, options.vestMaterial);
  badgeBar.position.set(0, 0.326, 0.131);
  torso.add(badgeBar);

  // =========================================================================
  // 3. SCULPTED NECK, EXPRESSIVE HUMAN HEAD & FACIAL FEATURES
  // =========================================================================
  const neck = new THREE.Group();
  neck.position.set(0, 0.47, 0.005);
  torso.add(neck);

  const neckCylGeo = trackGeo(new THREE.CylinderGeometry(0.045, 0.052, 0.085, 16));
  const neckMesh = new THREE.Mesh(neckCylGeo, skinMat);
  neckMesh.position.y = 0.042;
  neck.add(neckMesh);

  const head = new THREE.Group();
  head.position.set(0, 0.145, 0.008);
  neck.add(head);

  // Cranium + sculpted lower jaw/chin for realistic human head silhouette
  const craniumGeo = trackGeo(new THREE.SphereGeometry(0.105, 24, 20));
  craniumGeo.scale(0.88, 1.05, 0.96);
  const cranium = new THREE.Mesh(craniumGeo, skinMat);
  cranium.position.set(0, 0.02, -0.004);
  head.add(cranium);

  const jawGeo = trackGeo(new THREE.SphereGeometry(0.078, 20, 16));
  jawGeo.scale(0.86, 0.95, 0.92);
  const jaw = new THREE.Mesh(jawGeo, skinMat);
  jaw.position.set(0, -0.042, 0.015);
  head.add(jaw);

  // Ears
  const earGeo = trackGeo(new THREE.SphereGeometry(0.022, 10, 10));
  earGeo.scale(0.45, 1.15, 0.75);
  [-0.094, 0.094].forEach((ex) => {
    const ear = new THREE.Mesh(earGeo, skinMat);
    ear.position.set(ex, 0.0, -0.008);
    head.add(ear);
  });

  // Sculpted nose bridge & tip
  const noseGeo = trackGeo(new THREE.ConeGeometry(0.015, 0.042, 10));
  noseGeo.rotateX(Math.PI * 0.42);
  const nose = new THREE.Mesh(noseGeo, skinMat);
  nose.position.set(0, -0.008, 0.1);
  head.add(nose);

  // Eyes (sclera + dark iris)
  const scleraGeo = trackGeo(new THREE.SphereGeometry(0.014, 12, 12));
  scleraGeo.scale(1.15, 0.85, 0.65);
  const irisGeo = trackGeo(new THREE.SphereGeometry(0.008, 10, 10));
  const browGeo = trackGeo(new THREE.BoxGeometry(0.028, 0.006, 0.01));

  [-0.033, 0.033].forEach((ex) => {
    const sclera = new THREE.Mesh(scleraGeo, materials.inspectorEyeWhite);
    sclera.position.set(ex, 0.014, 0.088);
    head.add(sclera);

    const iris = new THREE.Mesh(irisGeo, materials.inspectorEyeDark);
    iris.position.set(ex, 0.014, 0.095);
    head.add(iris);
  });

  const leftBrow = new THREE.Mesh(browGeo, hairMat);
  leftBrow.position.set(-0.033, 0.032, 0.092);
  leftBrow.rotation.z = 0.08;
  head.add(leftBrow);

  const rightBrow = new THREE.Mesh(browGeo, hairMat);
  rightBrow.position.set(0.033, 0.032, 0.092);
  rightBrow.rotation.z = -0.08;
  head.add(rightBrow);

  // Expressive animated mouth for natural conversation cadence
  const mouthGeo = trackGeo(new THREE.CapsuleGeometry(0.006, 0.022, 6, 10));
  mouthGeo.rotateZ(Math.PI / 2);
  const mouth = new THREE.Mesh(mouthGeo, materials.inspectorMouth);
  mouth.position.set(0, -0.05, 0.088);
  head.add(mouth);

  // Clear polycarbonate safety glasses (subtle frame + translucent lens)
  const frameBarGeo = trackGeo(new THREE.BoxGeometry(0.168, 0.007, 0.01));
  const frameBar = new THREE.Mesh(frameBarGeo, materials.graphiteHousing);
  frameBar.position.set(0, 0.026, 0.104);
  head.add(frameBar);

  const lensGeo = trackGeo(new THREE.BoxGeometry(0.156, 0.034, 0.008));
  const safetyLens = new THREE.Mesh(lensGeo, materials.inspectorSafetyLens);
  safetyLens.position.set(0, 0.012, 0.104);
  head.add(safetyLens);

  const templeGeo = trackGeo(new THREE.BoxGeometry(0.006, 0.006, 0.11));
  [-0.084, 0.084].forEach((tx) => {
    const temple = new THREE.Mesh(templeGeo, materials.graphiteHousing);
    temple.position.set(tx, 0.022, 0.05);
    head.add(temple);
  });

  // Natural hair base (visible at nape/temples even under helmet)
  const backHairGeo = trackGeo(
    new THREE.SphereGeometry(0.108, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.62),
  );
  backHairGeo.scale(0.91, 1.02, 0.99);
  const backHair = new THREE.Mesh(backHairGeo, hairMat);
  backHair.rotation.x = -0.38;
  backHair.position.set(0, 0.028, -0.012);
  head.add(backHair);

  if (headwear === 'helmet') {
    // Contoured industrial safety helmet + curved peak + crown ridge
    const helmetGeo = trackGeo(
      new THREE.SphereGeometry(0.122, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.54),
    );
    helmetGeo.scale(0.96, 1.0, 1.04);
    const helmet = new THREE.Mesh(helmetGeo, materials.inspectorHelmet);
    helmet.position.set(0, 0.032, -0.002);
    head.add(helmet);

    const ridgeGeo = trackGeo(new THREE.BoxGeometry(0.024, 0.022, 0.16));
    const ridge = new THREE.Mesh(ridgeGeo, materials.inspectorHelmet);
    ridge.position.set(0, 0.145, -0.005);
    head.add(ridge);

    const brimGeo = trackGeo(new THREE.CylinderGeometry(0.116, 0.122, 0.012, 20, 1, false, -0.8, 1.6));
    const brim = new THREE.Mesh(brimGeo, materials.inspectorHelmet);
    brim.position.set(0, 0.044, 0.032);
    brim.rotation.x = 0.14;
    head.add(brim);
  } else {
    // Full sculpted natural hairstyle + wireless QC comms earpiece
    const topHairGeo = trackGeo(new THREE.SphereGeometry(0.108, 22, 16));
    topHairGeo.scale(0.92, 0.72, 1.02);
    const topHair = new THREE.Mesh(topHairGeo, hairMat);
    topHair.position.set(0, 0.072, 0.005);
    head.add(topHair);

    const sideSweepGeo = trackGeo(new THREE.SphereGeometry(0.052, 14, 12));
    sideSweepGeo.scale(1.15, 0.52, 1.2);
    const sideSweep = new THREE.Mesh(sideSweepGeo, hairMat);
    sideSweep.position.set(-0.035, 0.082, 0.052);
    sideSweep.rotation.z = 0.22;
    head.add(sideSweep);

    // Compact QC supervisor headset earpiece + boom mic
    const earCupGeo = trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.016, 14));
    earCupGeo.rotateZ(Math.PI / 2);
    const earCup = new THREE.Mesh(earCupGeo, materials.graphiteHousing);
    earCup.position.set(0.104, 0.0, -0.008);
    head.add(earCup);

    const boomGeo = trackGeo(new THREE.CylinderGeometry(0.003, 0.003, 0.085, 8));
    boomGeo.rotateX(Math.PI / 2);
    const boom = new THREE.Mesh(boomGeo, materials.graphiteHousing);
    boom.position.set(0.088, -0.026, 0.036);
    boom.rotation.y = -0.35;
    boom.rotation.x = 0.25;
    head.add(boom);
  }

  // =========================================================================
  // 4. ARTICULATED ARMS, WRISTS & SCULPTED HANDS + PROPS
  // =========================================================================
  const shoulderSphereGeo = trackGeo(new THREE.SphereGeometry(0.048, 14, 14));
  const upperArmGeo = trackGeo(new THREE.CylinderGeometry(0.044, 0.037, 0.24, 16));
  const elbowSphereGeo = trackGeo(new THREE.SphereGeometry(0.038, 14, 14));
  const forearmGeo = trackGeo(new THREE.CylinderGeometry(0.036, 0.029, 0.22, 16));
  const wristGeo = trackGeo(new THREE.CylinderGeometry(0.025, 0.024, 0.024, 12));
  const palmGeo = trackGeo(new THREE.BoxGeometry(0.03, 0.056, 0.046));
  const fingerBlockGeo = trackGeo(new THREE.BoxGeometry(0.026, 0.038, 0.042));
  const thumbGeo = trackGeo(new THREE.CapsuleGeometry(0.008, 0.022, 4, 8));

  const createArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.222, 0.405, 0);
    torso.add(shoulder);

    const shoulderJoint = new THREE.Mesh(shoulderSphereGeo, shirtMat);
    shoulder.add(shoulderJoint);

    const upper = new THREE.Mesh(upperArmGeo, shirtMat);
    upper.position.y = -0.125;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.y = -0.25;
    shoulder.add(elbow);

    const elbowJoint = new THREE.Mesh(elbowSphereGeo, shirtMat);
    elbow.add(elbowJoint);

    // Sleeves rolled neatly mid-forearm, revealing realistic human forearm & wrist
    const forearm = new THREE.Mesh(forearmGeo, skinMat);
    forearm.position.y = -0.115;
    elbow.add(forearm);

    const cuffGeo = trackGeo(new THREE.CylinderGeometry(0.038, 0.036, 0.07, 16));
    const cuff = new THREE.Mesh(cuffGeo, shirtMat);
    cuff.position.y = -0.04;
    elbow.add(cuff);

    const wrist = new THREE.Mesh(wristGeo, skinMat);
    wrist.position.y = -0.232;
    elbow.add(wrist);

    const handGroup = new THREE.Group();
    handGroup.position.set(0, -0.26, 0);
    elbow.add(handGroup);

    const palm = new THREE.Mesh(palmGeo, skinMat);
    handGroup.add(palm);

    const fingers = new THREE.Mesh(fingerBlockGeo, skinMat);
    fingers.position.set(-side * 0.004, -0.038, 0.008);
    fingers.rotation.z = side * 0.14;
    handGroup.add(fingers);

    const thumb = new THREE.Mesh(thumbGeo, skinMat);
    thumb.position.set(-side * 0.016, 0.005, 0.026);
    thumb.rotation.x = 0.45;
    handGroup.add(thumb);

    return { shoulder, elbow, handGroup };
  };

  const leftArm = createArm(-1);
  const rightArm = createArm(1);

  let scannerRay: THREE.Mesh | undefined;

  if (options.propKind === 'scanner' || options.propKind === 'tablet') {
    // Left hand holds illuminated QC inspection tablet angled naturally
    const tabletFrameGeo = trackGeo(new THREE.BoxGeometry(0.21, 0.016, 0.27));
    const tabletFrame = new THREE.Mesh(tabletFrameGeo, materials.graphiteHousing);
    tabletFrame.position.set(0.04, -0.27, 0.04);
    tabletFrame.rotation.x = 1.0;
    leftArm.elbow.add(tabletFrame);

    const tabletScreenGeo = trackGeo(new THREE.PlaneGeometry(0.18, 0.235));
    tabletScreenGeo.rotateX(-Math.PI / 2);
    const tabletScreen = new THREE.Mesh(tabletScreenGeo, materials.inspectorScreen);
    tabletScreen.position.y = 0.01;
    tabletFrame.add(tabletScreen);
  }

  if (options.propKind === 'scanner') {
    // Right hand holds handheld optical content/barcode scanner aligned along forearm (-Y)
    const probeHandleGeo = trackGeo(new THREE.BoxGeometry(0.036, 0.042, 0.082));
    const probeHandle = new THREE.Mesh(probeHandleGeo, materials.graphiteHousing);
    probeHandle.position.set(0, -0.26, -0.015);
    rightArm.elbow.add(probeHandle);

    const probeHeadGeo = trackGeo(new THREE.BoxGeometry(0.048, 0.115, 0.048));
    const probeHead = new THREE.Mesh(probeHeadGeo, materials.productAccent);
    probeHead.position.set(0, -0.3, 0.012);
    rightArm.elbow.add(probeHead);

    const rayGeo = trackGeo(new THREE.CylinderGeometry(0.007, 0.046, 0.62, 12));
    rayGeo.translate(0, -0.34, 0);
    scannerRay = new THREE.Mesh(rayGeo, materials.laserSheet);
    scannerRay.position.set(0, -0.35, 0.012);
    scannerRay.visible = false;
    rightArm.elbow.add(scannerRay);
  } else if (options.propKind === 'clipboard') {
    // Left hand holds QC audit clipboard with textured checklist
    const boardGeo = trackGeo(new THREE.BoxGeometry(0.22, 0.014, 0.29));
    const board = new THREE.Mesh(boardGeo, materials.aluminumBrushed);
    board.position.set(0.035, -0.27, 0.04);
    board.rotation.x = 1.0;
    leftArm.elbow.add(board);

    const sheetGeo = trackGeo(new THREE.PlaneGeometry(0.185, 0.245));
    sheetGeo.rotateX(-Math.PI / 2);
    const sheet = new THREE.Mesh(sheetGeo, materials.inspectorClipboardPaper);
    sheet.position.y = 0.009;
    board.add(sheet);

    const clipGeo = trackGeo(new THREE.BoxGeometry(0.085, 0.016, 0.028));
    const clip = new THREE.Mesh(clipGeo, materials.emeraldPass);
    clip.position.set(0, 0.014, -0.115);
    board.add(clip);

    // Right hand holds inspection pen
    const penGeo = trackGeo(new THREE.CylinderGeometry(0.005, 0.004, 0.13, 8));
    penGeo.rotateX(Math.PI / 2);
    const pen = new THREE.Mesh(penGeo, materials.productAccent);
    pen.position.set(0, -0.265, 0.045);
    rightArm.elbow.add(pen);
  }

  return {
    group,
    hips,
    torso,
    neck,
    head,
    mouth,
    leftBrow,
    rightBrow,
    leftShoulder: leftArm.shoulder,
    leftElbow: leftArm.elbow,
    rightShoulder: rightArm.shoulder,
    rightElbow: rightArm.elbow,
    scannerRay,
  };
}
