import * as THREE from 'three';
import { InspectionTextures } from './textures';

export interface InspectionMaterials {
  aluminumFrame: THREE.MeshStandardMaterial;
  aluminumBrushed: THREE.MeshStandardMaterial;
  steelRoller: THREE.MeshStandardMaterial;
  graphiteHousing: THREE.MeshStandardMaterial;
  rubberFoot: THREE.MeshStandardMaterial;
  cartonOuter: THREE.MeshStandardMaterial;
  cartonInner: THREE.MeshStandardMaterial;
  cartonTape: THREE.MeshStandardMaterial;
  cartonStrap: THREE.MeshStandardMaterial;
  cartonLabel: THREE.MeshStandardMaterial;
  foamInsert: THREE.MeshStandardMaterial;
  productBody: THREE.MeshPhysicalMaterial;
  productFaceplate: THREE.MeshStandardMaterial;
  productAccent: THREE.MeshStandardMaterial;
  copperPin: THREE.MeshStandardMaterial;
  opticalGlass: THREE.MeshPhysicalMaterial;
  cobaltBeacon: THREE.MeshStandardMaterial;
  emeraldPass: THREE.MeshStandardMaterial;
  laserSheet: THREE.MeshBasicMaterial;
  laserCore: THREE.MeshBasicMaterial;
  caliperLine: THREE.LineBasicMaterial;
  palletWood: THREE.MeshStandardMaterial;
  containerCobalt: THREE.MeshStandardMaterial;
  containerSteel: THREE.MeshStandardMaterial;
  containerStencil: THREE.MeshStandardMaterial;
  qcSealDecal: THREE.MeshBasicMaterial;
  conveyorScalePlate: THREE.MeshStandardMaterial;
  gantryLogoPlate: THREE.MeshStandardMaterial;
  qcMonitorPlate: THREE.MeshBasicMaterial;
  chinaFlagMat: THREE.MeshStandardMaterial;
  exportFlagClothMats: THREE.MeshStandardMaterial[];
  exportRoutePlaqueMats: THREE.MeshBasicMaterial[];
  platformTile: THREE.MeshStandardMaterial;
  inspectorCoat: THREE.MeshStandardMaterial;
  inspectorShirtNavy: THREE.MeshStandardMaterial;
  inspectorTrousers: THREE.MeshStandardMaterial;
  inspectorSkin: THREE.MeshStandardMaterial;
  inspectorSkinWarm: THREE.MeshStandardMaterial;
  inspectorHairDark: THREE.MeshStandardMaterial;
  inspectorHairBrown: THREE.MeshStandardMaterial;
  inspectorEyeWhite: THREE.MeshStandardMaterial;
  inspectorEyeDark: THREE.MeshStandardMaterial;
  inspectorMouth: THREE.MeshStandardMaterial;
  inspectorHelmet: THREE.MeshStandardMaterial;
  inspectorVestCobalt: THREE.MeshStandardMaterial;
  inspectorVestEmerald: THREE.MeshStandardMaterial;
  inspectorReflective: THREE.MeshStandardMaterial;
  inspectorSafetyLens: THREE.MeshPhysicalMaterial;
  inspectorScreen: THREE.MeshBasicMaterial;
  inspectorClipboardPaper: THREE.MeshStandardMaterial;
  edgeDark: THREE.LineBasicMaterial;
  edgeLight: THREE.LineBasicMaterial;
  dispose: () => void;
}

export function createInspectionMaterials(
  textures: InspectionTextures,
  isSoftwareGl: boolean,
): InspectionMaterials {
  const aluminumFrame = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.55,
    roughness: 0.34,
  });

  const aluminumBrushed = new THREE.MeshPhysicalMaterial({
    color: 0xcbd5e1,
    metalness: 0.82,
    roughness: 0.22,
    anisotropy: 0.65,
  });

  const steelRoller = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.88,
    roughness: 0.2,
  });

  const graphiteHousing = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.45,
    roughness: 0.38,
  });

  const rubberFoot = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.05,
    roughness: 0.85,
  });

  const cartonOuter = new THREE.MeshStandardMaterial({
    color: 0xd8b180,
    metalness: 0.02,
    roughness: 0.84,
  });

  const cartonInner = new THREE.MeshStandardMaterial({
    color: 0xc39864,
    metalness: 0.02,
    roughness: 0.88,
    side: THREE.DoubleSide,
  });

  const cartonTape = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    metalness: 0.05,
    roughness: 0.45,
  });

  const cartonStrap = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    metalness: 0.1,
    roughness: 0.42,
  });

  const cartonLabel = new THREE.MeshStandardMaterial({
    map: textures.cartonLabel,
    metalness: 0.0,
    roughness: 0.72,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const foamInsert = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    metalness: 0.0,
    roughness: 0.92,
  });

  const productBody = new THREE.MeshPhysicalMaterial({
    color: 0x64748b,
    metalness: 0.85,
    roughness: 0.24,
    clearcoat: 0.35,
    clearcoatRoughness: 0.2,
  });

  const productFaceplate = new THREE.MeshStandardMaterial({
    map: textures.productFaceplate,
    metalness: 0.3,
    roughness: 0.35,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const productAccent = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    metalness: 0.25,
    roughness: 0.32,
  });

  const copperPin = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    metalness: 0.92,
    roughness: 0.18,
  });

  const opticalGlass = new THREE.MeshPhysicalMaterial({
    color: 0x93c5fd,
    metalness: 0.05,
    roughness: 0.06,
    transmission: isSoftwareGl ? 0 : 0.86,
    transparent: true,
    opacity: isSoftwareGl ? 0.52 : 1,
    ior: 1.52,
    thickness: 0.4,
    clearcoat: 1.0,
  });

  const cobaltBeacon = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.45,
    metalness: 0.15,
    roughness: 0.25,
  });

  const emeraldPass = new THREE.MeshStandardMaterial({
    color: 0x059669,
    emissive: 0x059669,
    emissiveIntensity: 0.35,
    metalness: 0.15,
    roughness: 0.28,
  });

  const laserSheet = new THREE.MeshBasicMaterial({
    color: 0x2563eb,
    transparent: true,
    opacity: 0.15,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const laserCore = new THREE.MeshBasicMaterial({
    color: 0x1d4ed8,
    transparent: true,
    opacity: 0.85,
  });

  const caliperLine = new THREE.LineBasicMaterial({
    color: 0x2563eb,
    transparent: true,
    opacity: 0.78,
  });

  const palletWood = new THREE.MeshStandardMaterial({
    color: 0xc99c6d,
    metalness: 0.02,
    roughness: 0.86,
  });

  const containerCobalt = new THREE.MeshStandardMaterial({
    color: 0x1e3a8a,
    metalness: 0.35,
    roughness: 0.46,
  });

  const containerSteel = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.68,
    roughness: 0.32,
  });

  const containerStencil = new THREE.MeshStandardMaterial({
    map: textures.containerStencil,
    metalness: 0.2,
    roughness: 0.5,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const qcSealDecal = new THREE.MeshBasicMaterial({
    map: textures.qcSeal,
    transparent: true,
    opacity: 1,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const conveyorScalePlate = new THREE.MeshStandardMaterial({
    map: textures.conveyorScale,
    metalness: 0.15,
    roughness: 0.55,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const gantryLogoPlate = new THREE.MeshStandardMaterial({
    map: textures.gantryLogo,
    metalness: 0.25,
    roughness: 0.4,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const qcMonitorPlate = new THREE.MeshBasicMaterial({
    map: textures.qcMonitorScreen,
  });

  const chinaFlagMat = new THREE.MeshStandardMaterial({
    map: textures.chinaFlag,
    roughness: 0.84,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  const exportFlagClothMats = textures.exportFlagCloths.map(
    (tex) =>
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.84,
        metalness: 0.0,
        side: THREE.DoubleSide,
      }),
  );

  const exportRoutePlaqueMats = textures.exportRoutePlaques.map(
    (tex) =>
      new THREE.MeshBasicMaterial({
        map: tex,
      }),
  );

  const platformTile = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    metalness: 0.04,
    roughness: 0.78,
  });

  const inspectorCoat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    metalness: 0.03,
    roughness: 0.76,
  });

  const inspectorShirtNavy = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.04,
    roughness: 0.72,
  });

  const inspectorTrousers = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.06,
    roughness: 0.78,
  });

  const inspectorSkin = new THREE.MeshStandardMaterial({
    color: 0xeac7a8,
    metalness: 0.01,
    roughness: 0.62,
  });

  const inspectorSkinWarm = new THREE.MeshStandardMaterial({
    color: 0xd9ad8b,
    metalness: 0.01,
    roughness: 0.62,
  });

  const inspectorHairDark = new THREE.MeshStandardMaterial({
    color: 0x1c1917,
    metalness: 0.08,
    roughness: 0.68,
  });

  const inspectorHairBrown = new THREE.MeshStandardMaterial({
    color: 0x3b2820,
    metalness: 0.06,
    roughness: 0.7,
  });

  const inspectorEyeWhite = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    metalness: 0.0,
    roughness: 0.28,
  });

  const inspectorEyeDark = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.1,
    roughness: 0.18,
  });

  const inspectorMouth = new THREE.MeshStandardMaterial({
    color: 0xb97c6d,
    metalness: 0.02,
    roughness: 0.56,
  });

  const inspectorHelmet = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    metalness: 0.1,
    roughness: 0.28,
  });

  const inspectorVestCobalt = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    metalness: 0.06,
    roughness: 0.62,
    side: THREE.DoubleSide,
  });

  const inspectorVestEmerald = new THREE.MeshStandardMaterial({
    color: 0x059669,
    metalness: 0.06,
    roughness: 0.62,
    side: THREE.DoubleSide,
  });

  const inspectorReflective = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.65,
    roughness: 0.22,
  });

  const inspectorSafetyLens = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    metalness: 0.05,
    roughness: 0.08,
    transparent: true,
    opacity: 0.36,
    clearcoat: 0.9,
  });

  const inspectorScreen = new THREE.MeshBasicMaterial({
    map: textures.inspectorTabletScreen,
  });

  const inspectorClipboardPaper = new THREE.MeshStandardMaterial({
    map: textures.inspectorClipboardSheet,
    metalness: 0.0,
    roughness: 0.8,
  });

  const edgeDark = new THREE.LineBasicMaterial({
    color: 0x334155,
    transparent: true,
    opacity: 0.22,
  });

  const edgeLight = new THREE.LineBasicMaterial({
    color: 0x64748b,
    transparent: true,
    opacity: 0.16,
  });

  const allMaterials: THREE.Material[] = [
    aluminumFrame,
    aluminumBrushed,
    steelRoller,
    graphiteHousing,
    rubberFoot,
    cartonOuter,
    cartonInner,
    cartonTape,
    cartonStrap,
    cartonLabel,
    foamInsert,
    productBody,
    productFaceplate,
    productAccent,
    copperPin,
    opticalGlass,
    cobaltBeacon,
    emeraldPass,
    laserSheet,
    laserCore,
    caliperLine,
    palletWood,
    containerCobalt,
    containerSteel,
    containerStencil,
    qcSealDecal,
    conveyorScalePlate,
    gantryLogoPlate,
    qcMonitorPlate,
    chinaFlagMat,
    platformTile,
    inspectorCoat,
    inspectorShirtNavy,
    inspectorTrousers,
    inspectorSkin,
    inspectorSkinWarm,
    inspectorHairDark,
    inspectorHairBrown,
    inspectorEyeWhite,
    inspectorEyeDark,
    inspectorMouth,
    inspectorHelmet,
    inspectorVestCobalt,
    inspectorVestEmerald,
    inspectorReflective,
    inspectorSafetyLens,
    inspectorScreen,
    inspectorClipboardPaper,
    ...exportFlagClothMats,
    ...exportRoutePlaqueMats,
    edgeDark,
    edgeLight,
  ];

  return {
    aluminumFrame,
    aluminumBrushed,
    steelRoller,
    graphiteHousing,
    rubberFoot,
    cartonOuter,
    cartonInner,
    cartonTape,
    cartonStrap,
    cartonLabel,
    foamInsert,
    productBody,
    productFaceplate,
    productAccent,
    copperPin,
    opticalGlass,
    cobaltBeacon,
    emeraldPass,
    laserSheet,
    laserCore,
    caliperLine,
    palletWood,
    containerCobalt,
    containerSteel,
    containerStencil,
    qcSealDecal,
    conveyorScalePlate,
    gantryLogoPlate,
    qcMonitorPlate,
    chinaFlagMat,
    exportFlagClothMats,
    exportRoutePlaqueMats,
    platformTile,
    inspectorCoat,
    inspectorShirtNavy,
    inspectorTrousers,
    inspectorSkin,
    inspectorSkinWarm,
    inspectorHairDark,
    inspectorHairBrown,
    inspectorEyeWhite,
    inspectorEyeDark,
    inspectorMouth,
    inspectorHelmet,
    inspectorVestCobalt,
    inspectorVestEmerald,
    inspectorReflective,
    inspectorSafetyLens,
    inspectorScreen,
    inspectorClipboardPaper,
    edgeDark,
    edgeLight,
    dispose: () => {
      allMaterials.forEach((m) => m.dispose());
    },
  };
}
