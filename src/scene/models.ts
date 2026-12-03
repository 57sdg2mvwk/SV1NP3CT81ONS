import * as THREE from 'three';
import { ArticulatedInspector, buildArticulatedInspector } from './inspectorModel';
import { InspectionMaterials } from './materials';

export interface InspectionStageRig {
  root: THREE.Group;
  rollers: THREE.Mesh[];
  chinaFlagMesh: THREE.Mesh;
  chinaFlagBaseZ: Float32Array;
  inspectors: {
    contentInspector: ArticulatedInspector;
    qaCoordinator: ArticulatedInspector;
    consoleEngineer: ArticulatedInspector;
    telemetryAdvisor: ArticulatedInspector;
    dispatchAuditor: ArticulatedInspector;
  };
  gantry: {
    group: THREE.Group;
    carriage: THREE.Group;
    beacon: THREE.Mesh;
    laserGroup: THREE.Group;
    calipers: THREE.LineSegments;
  };
  stampArch: {
    group: THREE.Group;
    beacon: THREE.Mesh;
    piston: THREE.Group;
  };
  carton: {
    group: THREE.Group;
    frontFlap: THREE.Group;
    backFlap: THREE.Group;
    leftFlap: THREE.Group;
    rightFlap: THREE.Group;
    straps: THREE.Group;
    qcSeal: THREE.Mesh;
    foamTray: THREE.Group;
    product: {
      group: THREE.Group;
      chassis: THREE.Mesh;
      topPlate: THREE.Mesh;
      bezel: THREE.Mesh;
      fins: THREE.Group;
      pins: THREE.Group;
    };
  };
  exportStations: {
    mastGroup: THREE.Group;
    clothMesh: THREE.Mesh;
    clothBaseZ: Float32Array;
    socketLed: THREE.Mesh;
    baseLocalY: number;
  }[];
  dispatchBay: {
    group: THREE.Group;
    pallet: THREE.Group;
    container: THREE.Group;
  };
  dispose: () => void;
}

export function buildInspectionStageRig(materials: InspectionMaterials): InspectionStageRig {
  const disposableGeometries: THREE.BufferGeometry[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(geo: T): T => {
    disposableGeometries.push(geo);
    return geo;
  };

  const addEdges = (
    mesh: THREE.Mesh,
    lineMat: THREE.LineBasicMaterial = materials.edgeDark,
    thresholdAngle = 20,
  ) => {
    const edges = trackGeo(new THREE.EdgesGeometry(mesh.geometry, thresholdAngle));
    const lines = new THREE.LineSegments(edges, lineMat);
    mesh.add(lines);
  };

  const root = new THREE.Group();

  // =========================================================================
  // 0. CLEAN ARCHITECTURAL INSPECTION ZONE DECK (Pure flat white-slate)
  // =========================================================================
  const zonePlateGeo = trackGeo(new THREE.BoxGeometry(7.9, 0.04, 3.35));
  const zonePlate = new THREE.Mesh(zonePlateGeo, materials.platformTile);
  zonePlate.position.set(0.5, -0.02, 0);
  addEdges(zonePlate, materials.edgeLight);
  root.add(zonePlate);

  // =========================================================================
  // 1. CONVEYOR INSPECTION PLINTH (Centered at x = -0.55, spans [-3.05, +1.95])
  // =========================================================================
  const conveyorGroup = new THREE.Group();
  conveyorGroup.position.set(-0.55, 0, 0);
  root.add(conveyorGroup);

  const deckLength = 5.0;
  const deckWidth = 1.6;

  const frameGeo = trackGeo(new THREE.BoxGeometry(deckLength, 0.18, deckWidth));
  const frameMesh = new THREE.Mesh(frameGeo, materials.aluminumFrame);
  frameMesh.position.y = 0.23;
  addEdges(frameMesh, materials.edgeDark);
  conveyorGroup.add(frameMesh);

  const subBaseGeo = trackGeo(new THREE.BoxGeometry(deckLength - 0.3, 0.08, deckWidth - 0.25));
  const subBaseMesh = new THREE.Mesh(subBaseGeo, materials.graphiteHousing);
  subBaseMesh.position.y = 0.1;
  addEdges(subBaseMesh, materials.edgeLight);
  conveyorGroup.add(subBaseMesh);

  const footGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 0.06, 20));
  const footOffsets: [number, number][] = [
    [-deckLength / 2 + 0.28, -deckWidth / 2 + 0.2],
    [deckLength / 2 - 0.28, -deckWidth / 2 + 0.2],
    [-deckLength / 2 + 0.28, deckWidth / 2 - 0.2],
    [deckLength / 2 - 0.28, deckWidth / 2 - 0.2],
  ];
  footOffsets.forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(footGeo, materials.rubberFoot);
    foot.position.set(fx, 0.03, fz);
    conveyorGroup.add(foot);
  });

  const railGeo = trackGeo(new THREE.BoxGeometry(deckLength, 0.14, 0.08));
  const backRail = new THREE.Mesh(railGeo, materials.aluminumBrushed);
  backRail.position.set(0, 0.38, -deckWidth / 2 + 0.04);
  addEdges(backRail, materials.edgeDark);
  conveyorGroup.add(backRail);

  const frontRail = new THREE.Mesh(railGeo, materials.aluminumBrushed);
  frontRail.position.set(0, 0.38, deckWidth / 2 - 0.04);
  addEdges(frontRail, materials.edgeDark);
  conveyorGroup.add(frontRail);

  const scalePlateGeo = trackGeo(new THREE.PlaneGeometry(deckLength - 0.4, 0.11));
  const scalePlate = new THREE.Mesh(scalePlateGeo, materials.conveyorScalePlate);
  scalePlate.position.set(0, 0.38, deckWidth / 2 + 0.002);
  conveyorGroup.add(scalePlate);

  // 18 Rotating stainless steel rollers
  const rollers: THREE.Mesh[] = [];
  const rollerGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.055, deckWidth - 0.2, 20));
  rollerGeo.rotateX(Math.PI / 2);
  const rollerCount = 18;
  for (let i = 0; i < rollerCount; i++) {
    const rx = -deckLength / 2 + 0.22 + (i / (rollerCount - 1)) * (deckLength - 0.44);
    const roller = new THREE.Mesh(rollerGeo, materials.steelRoller);
    roller.position.set(rx, 0.355, 0);
    conveyorGroup.add(roller);
    rollers.push(roller);
  }

  // =========================================================================
  // 1B. CHINA ORIGIN FLAG MONUMENT (Intake corner x = -2.85, z = -0.98)
  // =========================================================================
  const chinaMastGroup = new THREE.Group();
  chinaMastGroup.position.set(-2.85, 0, -0.98);
  root.add(chinaMastGroup);

  const mastPlinthGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.17, 0.06, 24));
  const mastPlinth = new THREE.Mesh(mastPlinthGeo, materials.graphiteHousing);
  mastPlinth.position.y = 0.03;
  addEdges(mastPlinth, materials.edgeLight);
  chinaMastGroup.add(mastPlinth);

  const mastCollarGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.11, 0.06, 24));
  const mastCollar = new THREE.Mesh(mastCollarGeo, materials.aluminumBrushed);
  mastCollar.position.y = 0.09;
  chinaMastGroup.add(mastCollar);

  const mastAccentGeo = trackGeo(new THREE.CylinderGeometry(0.084, 0.084, 0.018, 24));
  const mastAccent = new THREE.Mesh(mastAccentGeo, materials.cobaltBeacon);
  mastAccent.position.y = 0.068;
  chinaMastGroup.add(mastAccent);

  const mastPoleGeo = trackGeo(new THREE.CylinderGeometry(0.022, 0.03, 2.1, 18));
  const mastPole = new THREE.Mesh(mastPoleGeo, materials.aluminumBrushed);
  mastPole.position.y = 1.15;
  chinaMastGroup.add(mastPole);

  const finialGeo = trackGeo(new THREE.SphereGeometry(0.048, 16, 16));
  const finial = new THREE.Mesh(finialGeo, materials.copperPin);
  finial.position.y = 2.22;
  chinaMastGroup.add(finial);

  // Pole attachment rings
  const ringGeo = trackGeo(new THREE.TorusGeometry(0.028, 0.006, 8, 16));
  ringGeo.rotateX(Math.PI / 2);
  [1.64, 2.08].forEach((ry) => {
    const ring = new THREE.Mesh(ringGeo, materials.copperPin);
    ring.position.y = ry;
    chinaMastGroup.add(ring);
  });

  const chinaFlagGeo = trackGeo(new THREE.PlaneGeometry(0.82, 0.54, 22, 10));
  chinaFlagGeo.translate(0.41, 0, 0);
  const posAttr = chinaFlagGeo.attributes.position as THREE.BufferAttribute;
  const chinaFlagBaseZ = new Float32Array(posAttr.count);
  for (let i = 0; i < posAttr.count; i++) {
    chinaFlagBaseZ[i] = posAttr.getZ(i);
  }
  const chinaFlagMesh = new THREE.Mesh(chinaFlagGeo, materials.chinaFlagMat);
  chinaFlagMesh.position.set(0.024, 1.86, 0);
  chinaMastGroup.add(chinaFlagMesh);

  // =========================================================================
  // 2. STATION A: OPTICAL & LASER INSPECTION GANTRY (x = -1.10) + QC CONSOLE
  // =========================================================================
  const gantryGroup = new THREE.Group();
  gantryGroup.position.set(-1.1, 0.32, 0);
  root.add(gantryGroup);

  const pillarGeo = trackGeo(new THREE.BoxGeometry(0.14, 1.95, 0.14));
  const flangeGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.05, 0.24));

  [-deckWidth / 2 - 0.08, deckWidth / 2 + 0.08].forEach((pz) => {
    const pillar = new THREE.Mesh(pillarGeo, materials.aluminumBrushed);
    pillar.position.set(0, 0.975, pz);
    addEdges(pillar, materials.edgeDark);
    gantryGroup.add(pillar);

    const flange = new THREE.Mesh(flangeGeo, materials.graphiteHousing);
    flange.position.set(0, 0.025, pz);
    addEdges(flange, materials.edgeLight);
    gantryGroup.add(flange);
  });

  const bridgeGeo = trackGeo(new THREE.BoxGeometry(0.22, 0.16, deckWidth + 0.36));
  const bridge = new THREE.Mesh(bridgeGeo, materials.graphiteHousing);
  bridge.position.set(0, 1.92, 0);
  addEdges(bridge, materials.edgeLight);
  gantryGroup.add(bridge);

  const gantryPlateGeo = trackGeo(new THREE.PlaneGeometry(0.92, 0.155));
  const gantryPlatePos = new THREE.Mesh(gantryPlateGeo, materials.gantryLogoPlate);
  gantryPlatePos.rotation.y = Math.PI / 2;
  gantryPlatePos.position.set(0.114, 1.92, 0);
  gantryGroup.add(gantryPlatePos);

  const gantryPlateNeg = new THREE.Mesh(gantryPlateGeo, materials.gantryLogoPlate);
  gantryPlateNeg.rotation.y = -Math.PI / 2;
  gantryPlateNeg.position.set(-0.114, 1.92, 0);
  gantryGroup.add(gantryPlateNeg);

  const trackRailGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.04, deckWidth + 0.1));
  const trackRail = new THREE.Mesh(trackRailGeo, materials.steelRoller);
  trackRail.position.set(0, 1.82, 0);
  gantryGroup.add(trackRail);

  const beaconGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.05, 0.56));
  const beacon = new THREE.Mesh(beaconGeo, materials.cobaltBeacon);
  beacon.position.set(0, 2.025, 0);
  gantryGroup.add(beacon);

  const carriage = new THREE.Group();
  carriage.position.set(0, 1.76, 0);
  gantryGroup.add(carriage);

  const carriageBodyGeo = trackGeo(new THREE.BoxGeometry(0.36, 0.14, 0.54));
  const carriageBody = new THREE.Mesh(carriageBodyGeo, materials.aluminumFrame);
  addEdges(carriageBody, materials.edgeDark);
  carriage.add(carriageBody);

  const lensHousingGeo = trackGeo(new THREE.CylinderGeometry(0.065, 0.075, 0.12, 24));
  const lensGlassGeo = trackGeo(new THREE.CylinderGeometry(0.048, 0.048, 0.025, 24));
  [-0.16, 0.16].forEach((lz) => {
    const housing = new THREE.Mesh(lensHousingGeo, materials.graphiteHousing);
    housing.position.set(0, -0.11, lz);
    carriage.add(housing);

    const glass = new THREE.Mesh(lensGlassGeo, materials.opticalGlass);
    glass.position.set(0, -0.17, lz);
    carriage.add(glass);
  });

  const emitterGeo = trackGeo(new THREE.BoxGeometry(0.1, 0.08, 0.12));
  const emitter = new THREE.Mesh(emitterGeo, materials.productAccent);
  emitter.position.set(0, -0.09, 0);
  carriage.add(emitter);

  const laserGroup = new THREE.Group();
  laserGroup.position.set(0, -0.13, 0);
  carriage.add(laserGroup);

  const fanHeight = 0.54;
  const fanShape = new THREE.Shape();
  fanShape.moveTo(-0.04, 0);
  fanShape.lineTo(0.04, 0);
  fanShape.lineTo(0.38, -fanHeight);
  fanShape.lineTo(-0.38, -fanHeight);
  fanShape.closePath();
  const laserFanGeo = trackGeo(new THREE.ShapeGeometry(fanShape));
  laserFanGeo.rotateY(Math.PI / 2);
  const laserFanMesh = new THREE.Mesh(laserFanGeo, materials.laserSheet);
  laserGroup.add(laserFanMesh);

  const scanLineGeo = trackGeo(new THREE.BoxGeometry(0.018, 0.018, 0.76));
  const scanLine = new THREE.Mesh(scanLineGeo, materials.laserCore);
  scanLine.position.set(0, -fanHeight, 0);
  laserGroup.add(scanLine);

  const caliperBoxGeo = trackGeo(new THREE.BoxGeometry(0.64, 0.46, 0.64));
  const caliperEdges = trackGeo(new THREE.EdgesGeometry(caliperBoxGeo));
  const calipers = new THREE.LineSegments(caliperEdges, materials.caliperLine);
  calipers.position.set(0, 1.24, 0);
  calipers.scale.setScalar(0.001);
  calipers.visible = false;
  gantryGroup.add(calipers);

  // Side QC Diagnostic Monitor Stand behind Station A
  const consoleGroup = new THREE.Group();
  consoleGroup.position.set(-1.05, 0, -1.25);
  root.add(consoleGroup);

  const standBaseGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.18, 0.04, 24));
  const standBase = new THREE.Mesh(standBaseGeo, materials.graphiteHousing);
  standBase.position.y = 0.02;
  consoleGroup.add(standBase);

  const standPostGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.036, 1.05, 16));
  const standPost = new THREE.Mesh(standPostGeo, materials.aluminumBrushed);
  standPost.position.y = 0.54;
  consoleGroup.add(standPost);

  const monitorHousingGroup = new THREE.Group();
  monitorHousingGroup.position.set(0, 1.12, 0);
  monitorHousingGroup.rotation.set(-0.28, 0.25, 0);
  consoleGroup.add(monitorHousingGroup);

  const monBezelGeo = trackGeo(new THREE.BoxGeometry(0.72, 0.48, 0.045));
  const monBezel = new THREE.Mesh(monBezelGeo, materials.graphiteHousing);
  addEdges(monBezel, materials.edgeLight);
  monitorHousingGroup.add(monBezel);

  const monScreenGeo = trackGeo(new THREE.PlaneGeometry(0.66, 0.43));
  const monScreenFront = new THREE.Mesh(monScreenGeo, materials.qcMonitorPlate);
  monScreenFront.position.z = 0.024;
  monitorHousingGroup.add(monScreenFront);

  const monScreenBack = new THREE.Mesh(monScreenGeo, materials.qcMonitorPlate);
  monScreenBack.rotation.y = Math.PI;
  monScreenBack.position.z = -0.024;
  monitorHousingGroup.add(monScreenBack);

  // =========================================================================
  // 3. STATION B: VERTICAL PNEUMATIC QC STAMP PRESS ARCH (x = +0.55)
  // =========================================================================
  const stampArchGroup = new THREE.Group();
  stampArchGroup.position.set(0.55, 0.32, 0);
  root.add(stampArchGroup);

  const archPillarGeo = trackGeo(new THREE.BoxGeometry(0.11, 1.46, 0.11));
  [-deckWidth / 2 - 0.07, deckWidth / 2 + 0.07].forEach((az) => {
    const aPillar = new THREE.Mesh(archPillarGeo, materials.aluminumBrushed);
    aPillar.position.set(0, 0.73, az);
    addEdges(aPillar, materials.edgeDark);
    stampArchGroup.add(aPillar);

    const aFlange = new THREE.Mesh(flangeGeo, materials.graphiteHousing);
    aFlange.position.set(0, 0.025, az);
    addEdges(aFlange, materials.edgeLight);
    stampArchGroup.add(aFlange);
  });

  const archBridgeGeo = trackGeo(new THREE.BoxGeometry(0.18, 0.12, deckWidth + 0.28));
  const archBridge = new THREE.Mesh(archBridgeGeo, materials.graphiteHousing);
  archBridge.position.set(0, 1.46, 0);
  addEdges(archBridge, materials.edgeLight);
  stampArchGroup.add(archBridge);

  const archBeaconGeo = trackGeo(new THREE.BoxGeometry(0.1, 0.045, 0.42));
  const archBeacon = new THREE.Mesh(archBeaconGeo, materials.cobaltBeacon);
  archBeacon.position.set(0, 1.545, 0);
  stampArchGroup.add(archBeacon);

  const pressHousingGeo = trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 0.22, 24));
  const pressHousing = new THREE.Mesh(pressHousingGeo, materials.aluminumFrame);
  pressHousing.position.set(0, 1.32, 0);
  addEdges(pressHousing, materials.edgeDark);
  stampArchGroup.add(pressHousing);

  const stampPiston = new THREE.Group();
  stampPiston.position.set(0, 1.21, 0);
  stampArchGroup.add(stampPiston);

  const rodGeo = trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 0.24, 16));
  const rod = new THREE.Mesh(rodGeo, materials.steelRoller);
  rod.position.y = -0.06;
  stampPiston.add(rod);

  const stampHeadGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.18, 0.06, 24));
  const stampHead = new THREE.Mesh(stampHeadGeo, materials.emeraldPass);
  stampHead.position.y = -0.19;
  addEdges(stampHead, materials.edgeDark);
  stampPiston.add(stampHead);

  // =========================================================================
  // 4. EXPORT CARTON + HINGED FLAPS + INSPECTED HARDWARE PRODUCT
  // =========================================================================
  const cartonGroup = new THREE.Group();
  cartonGroup.position.set(-1.1, 0.41, 0);
  root.add(cartonGroup);

  const bw = 0.92;
  const bh = 0.68;
  const bd = 0.92;
  const wt = 0.028;

  const bottomGeo = trackGeo(new THREE.BoxGeometry(bw, wt, bd));
  const bottomMesh = new THREE.Mesh(bottomGeo, materials.cartonOuter);
  bottomMesh.position.y = wt / 2;
  addEdges(bottomMesh, materials.edgeDark);
  cartonGroup.add(bottomMesh);

  const fbWallGeo = trackGeo(new THREE.BoxGeometry(bw, bh, wt));
  const frontWall = new THREE.Mesh(fbWallGeo, materials.cartonOuter);
  frontWall.position.set(0, bh / 2, bd / 2 - wt / 2);
  addEdges(frontWall, materials.edgeDark);
  cartonGroup.add(frontWall);

  const backWall = new THREE.Mesh(fbWallGeo, materials.cartonOuter);
  backWall.position.set(0, bh / 2, -bd / 2 + wt / 2);
  addEdges(backWall, materials.edgeDark);
  cartonGroup.add(backWall);

  const lrWallGeo = trackGeo(new THREE.BoxGeometry(wt, bh, bd - wt * 2));
  const leftWall = new THREE.Mesh(lrWallGeo, materials.cartonOuter);
  leftWall.position.set(-bw / 2 + wt / 2, bh / 2, 0);
  addEdges(leftWall, materials.edgeDark);
  cartonGroup.add(leftWall);

  const rightWall = new THREE.Mesh(lrWallGeo, materials.cartonOuter);
  rightWall.position.set(bw / 2 - wt / 2, bh / 2, 0);
  addEdges(rightWall, materials.edgeDark);
  cartonGroup.add(rightWall);

  const innerFloorGeo = trackGeo(new THREE.PlaneGeometry(bw - wt * 2, bd - wt * 2));
  innerFloorGeo.rotateX(-Math.PI / 2);
  const innerFloor = new THREE.Mesh(innerFloorGeo, materials.cartonInner);
  innerFloor.position.y = wt + 0.002;
  cartonGroup.add(innerFloor);

  const labelGeo = trackGeo(new THREE.PlaneGeometry(0.66, 0.39));
  const labelMesh = new THREE.Mesh(labelGeo, materials.cartonLabel);
  labelMesh.position.set(0, bh * 0.52, bd / 2 + 0.003);
  cartonGroup.add(labelMesh);

  const flapThickness = 0.02;
  const frontFlapPivot = new THREE.Group();
  frontFlapPivot.position.set(0, bh, bd / 2 - wt / 2);
  cartonGroup.add(frontFlapPivot);
  const fbFlapGeo = trackGeo(new THREE.BoxGeometry(bw - 0.02, flapThickness, bd / 2 - 0.01));
  const frontFlapMesh = new THREE.Mesh(fbFlapGeo, materials.cartonOuter);
  frontFlapMesh.position.set(0, flapThickness / 2, -(bd / 4 - 0.005));
  addEdges(frontFlapMesh, materials.edgeDark);
  frontFlapPivot.add(frontFlapMesh);

  const backFlapPivot = new THREE.Group();
  backFlapPivot.position.set(0, bh, -bd / 2 + wt / 2);
  cartonGroup.add(backFlapPivot);
  const backFlapMesh = new THREE.Mesh(fbFlapGeo, materials.cartonOuter);
  backFlapMesh.position.set(0, flapThickness / 2, bd / 4 - 0.005);
  addEdges(backFlapMesh, materials.edgeDark);
  backFlapPivot.add(backFlapMesh);

  const leftFlapPivot = new THREE.Group();
  leftFlapPivot.position.set(-bw / 2 + wt / 2, bh - 0.018, 0);
  cartonGroup.add(leftFlapPivot);
  const lrFlapGeo = trackGeo(new THREE.BoxGeometry(bw / 2 - 0.04, flapThickness, bd - 0.06));
  const leftFlapMesh = new THREE.Mesh(lrFlapGeo, materials.cartonInner);
  leftFlapMesh.position.set(bw / 4 - 0.02, flapThickness / 2, 0);
  addEdges(leftFlapMesh, materials.edgeDark);
  leftFlapPivot.add(leftFlapMesh);

  const rightFlapPivot = new THREE.Group();
  rightFlapPivot.position.set(bw / 2 - wt / 2, bh - 0.018, 0);
  cartonGroup.add(rightFlapPivot);
  const rightFlapMesh = new THREE.Mesh(lrFlapGeo, materials.cartonInner);
  rightFlapMesh.position.set(-(bw / 4 - 0.02), flapThickness / 2, 0);
  addEdges(rightFlapMesh, materials.edgeDark);
  rightFlapPivot.add(rightFlapMesh);

  const strapsGroup = new THREE.Group();
  cartonGroup.add(strapsGroup);
  const topStripGeo = trackGeo(new THREE.BoxGeometry(0.036, 0.012, bd + 0.02));
  const sideStripGeo = trackGeo(new THREE.BoxGeometry(0.036, bh + 0.02, 0.012));
  [-0.25, 0.25].forEach((sx) => {
    const topStrip = new THREE.Mesh(topStripGeo, materials.cartonStrap);
    topStrip.position.set(sx, bh + 0.022, 0);
    strapsGroup.add(topStrip);

    const fStrip = new THREE.Mesh(sideStripGeo, materials.cartonStrap);
    fStrip.position.set(sx, bh / 2 + 0.01, bd / 2 + 0.008);
    strapsGroup.add(fStrip);

    const bStrip = new THREE.Mesh(sideStripGeo, materials.cartonStrap);
    bStrip.position.set(sx, bh / 2 + 0.01, -bd / 2 - 0.008);
    strapsGroup.add(bStrip);
  });

  const qcSealGeo = trackGeo(new THREE.CircleGeometry(0.18, 32));
  qcSealGeo.rotateX(-Math.PI / 2);
  const qcSeal = new THREE.Mesh(qcSealGeo, materials.qcSealDecal);
  qcSeal.position.set(0, bh + 0.03, 0);
  qcSeal.scale.setScalar(0.001);
  qcSeal.visible = false;
  cartonGroup.add(qcSeal);

  const foamTray = new THREE.Group();
  foamTray.position.set(0, wt, 0);
  cartonGroup.add(foamTray);
  const foamBlockGeo = trackGeo(new THREE.BoxGeometry(bw - wt * 2.4, 0.16, bd - wt * 2.4));
  const foamBlock = new THREE.Mesh(foamBlockGeo, materials.foamInsert);
  foamBlock.position.y = 0.08;
  addEdges(foamBlock, materials.edgeLight);
  foamTray.add(foamBlock);

  const productGroup = new THREE.Group();
  productGroup.position.set(0, 0.22, 0);
  cartonGroup.add(productGroup);

  const chassisGeo = trackGeo(new THREE.BoxGeometry(0.46, 0.18, 0.46));
  const chassis = new THREE.Mesh(chassisGeo, materials.productBody);
  chassis.position.y = 0.09;
  addEdges(chassis, materials.edgeDark);
  productGroup.add(chassis);

  const bezelGeo = trackGeo(new THREE.BoxGeometry(0.48, 0.035, 0.48));
  const bezel = new THREE.Mesh(bezelGeo, materials.productAccent);
  bezel.position.y = 0.185;
  addEdges(bezel, materials.edgeDark);
  productGroup.add(bezel);

  const topPlateGeo = trackGeo(new THREE.BoxGeometry(0.4, 0.02, 0.4));
  const topPlate = new THREE.Mesh(topPlateGeo, materials.productFaceplate);
  topPlate.position.y = 0.21;
  productGroup.add(topPlate);

  const finsGroup = new THREE.Group();
  finsGroup.position.y = 0.09;
  productGroup.add(finsGroup);
  const finGeo = trackGeo(new THREE.BoxGeometry(0.5, 0.022, 0.34));
  for (let i = -1; i <= 1; i++) {
    const fin = new THREE.Mesh(finGeo, materials.aluminumBrushed);
    fin.position.y = i * 0.045;
    finsGroup.add(fin);
  }

  const pinsGroup = new THREE.Group();
  pinsGroup.position.set(0, 0.09, 0.245);
  productGroup.add(pinsGroup);
  const pinGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.06, 12));
  pinGeo.rotateX(Math.PI / 2);
  [-0.12, -0.04, 0.04, 0.12].forEach((px) => {
    const pin = new THREE.Mesh(pinGeo, materials.copperPin);
    pin.position.x = px;
    pinsGroup.add(pin);
  });

  // =========================================================================
  // 5. EXPORT PALLET & CUTAWAY MARINE CONTAINER BAY (Symmetrically centered at x = +3.10)
  // =========================================================================
  const dispatchBayGroup = new THREE.Group();
  dispatchBayGroup.position.set(3.1, 0, 0);
  root.add(dispatchBayGroup);

  const palletGroup = new THREE.Group();
  dispatchBayGroup.add(palletGroup);

  const palletW = 1.96;
  const slatGeo = trackGeo(new THREE.BoxGeometry(palletW, 0.032, 0.22));
  [-0.74, -0.37, 0, 0.37, 0.74].forEach((sz) => {
    const slat = new THREE.Mesh(slatGeo, materials.palletWood);
    slat.position.set(0, 0.145, sz);
    addEdges(slat, materials.edgeDark);
    palletGroup.add(slat);
  });

  const blockGeo = trackGeo(new THREE.BoxGeometry(0.2, 0.095, 0.2));
  [-0.82, 0, 0.82].forEach((bx) => {
    [-0.74, 0, 0.74].forEach((bz) => {
      const block = new THREE.Mesh(blockGeo, materials.palletWood);
      block.position.set(bx, 0.08, bz);
      addEdges(block, materials.edgeDark);
      palletGroup.add(block);
    });
  });

  const runnerGeo = trackGeo(new THREE.BoxGeometry(palletW, 0.03, 0.2));
  [-0.74, 0, 0.74].forEach((rz) => {
    const runner = new THREE.Mesh(runnerGeo, materials.palletWood);
    runner.position.set(0, 0.015, rz);
    addEdges(runner, materials.edgeDark);
    palletGroup.add(runner);
  });

  // Symmetrically aligned certified cartons on back row (±0.46 in X, -0.46 in Z)
  const staticCartonGeo = trackGeo(new THREE.BoxGeometry(0.86, 0.64, 0.86));
  const staticSealGeo = trackGeo(new THREE.CircleGeometry(0.16, 24));
  staticSealGeo.rotateX(-Math.PI / 2);

  [
    [0.46, 0.48, -0.46],
    [-0.46, 0.48, -0.46],
  ].forEach(([cx, cy, cz]) => {
    const cMesh = new THREE.Mesh(staticCartonGeo, materials.cartonOuter);
    cMesh.position.set(cx, cy, cz);
    addEdges(cMesh, materials.edgeDark);
    palletGroup.add(cMesh);

    const sMesh = new THREE.Mesh(staticSealGeo, materials.qcSealDecal);
    sMesh.position.set(cx, cy + 0.324, cz);
    palletGroup.add(sMesh);
  });

  const containerGroup = new THREE.Group();
  containerGroup.position.set(0, 0, 0);
  dispatchBayGroup.add(containerGroup);

  const contDepth = 2.24;
  const contHeight = 2.18;
  const contWidth = 2.24;
  const cutawayWallH = 0.96;

  const backPanelGeo = trackGeo(new THREE.BoxGeometry(contWidth, cutawayWallH, 0.07));
  const backPanel = new THREE.Mesh(backPanelGeo, materials.containerCobalt);
  backPanel.position.set(0, cutawayWallH / 2, -contDepth / 2);
  addEdges(backPanel, materials.edgeLight);
  containerGroup.add(backPanel);

  const ribGeo = trackGeo(new THREE.BoxGeometry(0.08, cutawayWallH - 0.14, 0.04));
  for (let rx = -0.88; rx <= 0.9; rx += 0.22) {
    const rib = new THREE.Mesh(ribGeo, materials.containerCobalt);
    rib.position.set(rx, cutawayWallH / 2, -contDepth / 2 + 0.045);
    containerGroup.add(rib);
  }

  const rightPanelGeo = trackGeo(new THREE.BoxGeometry(0.07, cutawayWallH, contDepth));
  const rightPanel = new THREE.Mesh(rightPanelGeo, materials.containerCobalt);
  rightPanel.position.set(contWidth / 2, cutawayWallH / 2, 0);
  addEdges(rightPanel, materials.edgeLight);
  containerGroup.add(rightPanel);

  const stencilGeo = trackGeo(new THREE.PlaneGeometry(1.18, 0.59));
  const stencilOuter = new THREE.Mesh(stencilGeo, materials.containerStencil);
  stencilOuter.rotation.y = Math.PI / 2;
  stencilOuter.position.set(contWidth / 2 + 0.04, cutawayWallH / 2, 0);
  containerGroup.add(stencilOuter);

  const stencilInner = new THREE.Mesh(stencilGeo, materials.containerStencil);
  stencilInner.rotation.y = -Math.PI / 2;
  stencilInner.position.set(contWidth / 2 - 0.04, cutawayWallH / 2, 0);
  containerGroup.add(stencilInner);

  const postGeo = trackGeo(new THREE.BoxGeometry(0.11, contHeight, 0.11));
  [
    [-contWidth / 2, -contDepth / 2],
    [contWidth / 2, -contDepth / 2],
    [contWidth / 2, contDepth / 2],
    [-contWidth / 2, contDepth / 2],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(postGeo, materials.containerSteel);
    post.position.set(px, contHeight / 2, pz);
    addEdges(post, materials.edgeLight);
    containerGroup.add(post);
  });

  const fbHeaderGeo = trackGeo(new THREE.BoxGeometry(contWidth + 0.11, 0.11, 0.11));
  [-contDepth / 2, contDepth / 2].forEach((hz) => {
    const header = new THREE.Mesh(fbHeaderGeo, materials.containerSteel);
    header.position.set(0, contHeight, hz);
    addEdges(header, materials.edgeLight);
    containerGroup.add(header);
  });

  const lrHeaderGeo = trackGeo(new THREE.BoxGeometry(0.11, 0.11, contDepth + 0.11));
  [-contWidth / 2, contWidth / 2].forEach((hx) => {
    const header = new THREE.Mesh(lrHeaderGeo, materials.containerSteel);
    header.position.set(hx, contHeight, 0);
    addEdges(header, materials.edgeLight);
    containerGroup.add(header);
  });

  // =========================================================================
  // 6. ENTERPRISE EXPORT DESTINATION FLAG ARRAY (Anchored on Container Frame)
  // =========================================================================
  const exportHeaderGeo = trackGeo(new THREE.BoxGeometry(2.18, 0.075, 0.16));
  const exportHeader = new THREE.Mesh(exportHeaderGeo, materials.graphiteHousing);
  exportHeader.position.set(0, contHeight + 0.075, -contDepth / 2);
  addEdges(exportHeader, materials.edgeLight);
  containerGroup.add(exportHeader);

  const exportStations: InspectionStageRig['exportStations'] = [];
  const socketBaseGeo = trackGeo(new THREE.CylinderGeometry(0.062, 0.074, 0.08, 18));
  const socketLedGeo = trackGeo(new THREE.CylinderGeometry(0.065, 0.065, 0.022, 18));
  const destPoleGeo = trackGeo(new THREE.CylinderGeometry(0.016, 0.02, 0.9, 14));
  const destFinialGeo = trackGeo(new THREE.SphereGeometry(0.032, 14, 14));
  const destRingGeo = trackGeo(new THREE.TorusGeometry(0.02, 0.0045, 8, 14));
  destRingGeo.rotateX(Math.PI / 2);
  const plaqueFrameGeo = trackGeo(new THREE.BoxGeometry(0.55, 0.165, 0.026));
  const plaqueFaceGeo = trackGeo(new THREE.PlaneGeometry(0.52, 0.145));

  const socketXOffsets = [-0.82, -0.14, 0.54];

  materials.exportFlagClothMats.forEach((clothMat, idx) => {
    const sx = socketXOffsets[idx];

    // Fixed socket anchored onto the container header bar
    const socket = new THREE.Mesh(socketBaseGeo, materials.aluminumBrushed);
    socket.position.set(sx, contHeight + 0.14, -contDepth / 2);
    containerGroup.add(socket);

    const socketLed = new THREE.Mesh(socketLedGeo, materials.cobaltBeacon);
    socketLed.position.set(sx, contHeight + 0.18, -contDepth / 2);
    containerGroup.add(socketLed);

    // Telescoping Flag Mast Group
    const baseLocalY = contHeight + 0.16;
    const mastGroup = new THREE.Group();
    mastGroup.position.set(sx, baseLocalY, -contDepth / 2);
    containerGroup.add(mastGroup);

    const destPole = new THREE.Mesh(destPoleGeo, materials.aluminumBrushed);
    destPole.position.y = 0.45;
    mastGroup.add(destPole);

    const destFinial = new THREE.Mesh(destFinialGeo, materials.copperPin);
    destFinial.position.y = 0.92;
    mastGroup.add(destFinial);

    [0.52, 0.85].forEach((ry) => {
      const dRing = new THREE.Mesh(destRingGeo, materials.copperPin);
      dRing.position.y = ry;
      mastGroup.add(dRing);
    });

    // Subdivided 3D waving destination flag cloth (flush within container frame)
    const flagGeo = trackGeo(new THREE.PlaneGeometry(0.56, 0.35, 16, 8));
    flagGeo.translate(0.28, 0, 0);
    const fPos = flagGeo.attributes.position as THREE.BufferAttribute;
    const clothBaseZ = new Float32Array(fPos.count);
    for (let i = 0; i < fPos.count; i++) {
      clothBaseZ[i] = fPos.getZ(i);
    }
    const clothMesh = new THREE.Mesh(flagGeo, clothMat);
    clothMesh.position.set(0.018, 0.685, 0);
    mastGroup.add(clothMesh);

    // Double-sided dark-slate Route Plaque mounted cleanly on mast below the flag
    const plaqueGroup = new THREE.Group();
    plaqueGroup.position.set(0.275, 0.29, 0);
    mastGroup.add(plaqueGroup);

    const plaqueFrame = new THREE.Mesh(plaqueFrameGeo, materials.graphiteHousing);
    addEdges(plaqueFrame, materials.edgeLight);
    plaqueGroup.add(plaqueFrame);

    const plaqueFront = new THREE.Mesh(plaqueFaceGeo, materials.exportRoutePlaqueMats[idx]);
    plaqueFront.position.z = 0.015;
    plaqueGroup.add(plaqueFront);

    const plaqueBack = new THREE.Mesh(plaqueFaceGeo, materials.exportRoutePlaqueMats[idx]);
    plaqueBack.rotation.y = Math.PI;
    plaqueBack.position.z = -0.015;
    plaqueGroup.add(plaqueBack);

    exportStations.push({
      mastGroup,
      clothMesh,
      clothBaseZ,
      socketLed,
      baseLocalY,
    });
  });

  // =========================================================================
  // 7. HIGH-CRAFT HUMAN QUALITY CONTROL TEAM (Inspecting & Conversing)
  // =========================================================================
  const contentInspector = buildArticulatedInspector(materials, trackGeo, addEdges, {
    vestMaterial: materials.inspectorVestCobalt,
    shirtMaterial: materials.inspectorCoat,
    skinMaterial: materials.inspectorSkin,
    hairMaterial: materials.inspectorHairDark,
    headwear: 'helmet',
    propKind: 'scanner',
    stanceMirror: 1,
  });
  contentInspector.group.position.set(-1.62, 0, 1.22);
  contentInspector.group.rotation.y = Math.PI - 0.36;
  root.add(contentInspector.group);

  const qaCoordinator = buildArticulatedInspector(materials, trackGeo, addEdges, {
    vestMaterial: materials.inspectorVestEmerald,
    shirtMaterial: materials.inspectorShirtNavy,
    skinMaterial: materials.inspectorSkinWarm,
    hairMaterial: materials.inspectorHairBrown,
    headwear: 'hair',
    propKind: 'tablet',
    stanceMirror: -1,
  });
  qaCoordinator.group.position.set(-0.34, 0, 1.22);
  qaCoordinator.group.rotation.y = Math.PI + 0.56;
  root.add(qaCoordinator.group);

  const consoleEngineer = buildArticulatedInspector(materials, trackGeo, addEdges, {
    vestMaterial: materials.inspectorVestCobalt,
    shirtMaterial: materials.inspectorCoat,
    skinMaterial: materials.inspectorSkinWarm,
    hairMaterial: materials.inspectorHairDark,
    headwear: 'helmet',
    propKind: 'console',
    stanceMirror: 1,
  });
  consoleEngineer.group.position.set(-1.74, 0, -1.24);
  consoleEngineer.group.rotation.y = 1.18;
  root.add(consoleEngineer.group);

  const telemetryAdvisor = buildArticulatedInspector(materials, trackGeo, addEdges, {
    vestMaterial: materials.inspectorVestCobalt,
    shirtMaterial: materials.inspectorShirtNavy,
    skinMaterial: materials.inspectorSkin,
    hairMaterial: materials.inspectorHairBrown,
    headwear: 'hair',
    propKind: 'console',
    stanceMirror: -1,
  });
  telemetryAdvisor.group.position.set(-0.36, 0, -1.24);
  telemetryAdvisor.group.rotation.y = -0.95;
  root.add(telemetryAdvisor.group);

  const dispatchAuditor = buildArticulatedInspector(materials, trackGeo, addEdges, {
    vestMaterial: materials.inspectorVestEmerald,
    shirtMaterial: materials.inspectorCoat,
    skinMaterial: materials.inspectorSkin,
    hairMaterial: materials.inspectorHairDark,
    headwear: 'helmet',
    propKind: 'clipboard',
    stanceMirror: -1,
  });
  dispatchAuditor.group.position.set(1.38, 0, 1.22);
  dispatchAuditor.group.rotation.y = Math.PI + 0.36;
  root.add(dispatchAuditor.group);

  return {
    root,
    rollers,
    chinaFlagMesh,
    chinaFlagBaseZ,
    inspectors: {
      contentInspector,
      qaCoordinator,
      consoleEngineer,
      telemetryAdvisor,
      dispatchAuditor,
    },
    gantry: {
      group: gantryGroup,
      carriage,
      beacon,
      laserGroup,
      calipers,
    },
    stampArch: {
      group: stampArchGroup,
      beacon: archBeacon,
      piston: stampPiston,
    },
    carton: {
      group: cartonGroup,
      frontFlap: frontFlapPivot,
      backFlap: backFlapPivot,
      leftFlap: leftFlapPivot,
      rightFlap: rightFlapPivot,
      straps: strapsGroup,
      qcSeal,
      foamTray,
      product: {
        group: productGroup,
        chassis,
        topPlate,
        bezel,
        fins: finsGroup,
        pins: pinsGroup,
      },
    },
    exportStations,
    dispatchBay: {
      group: dispatchBayGroup,
      pallet: palletGroup,
      container: containerGroup,
    },
    dispose: () => {
      disposableGeometries.forEach((g) => g.dispose());
    },
  };
}
