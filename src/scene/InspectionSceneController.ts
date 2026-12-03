import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CYCLE_DURATION_SEC,
  INSPECTION_PHASES,
  InspectionPhaseId,
  ORIGIN_HUBS,
  ScenePlaybackSnapshot,
} from '../types/inspection';
import { createInspectionMaterials, InspectionMaterials } from './materials';
import { buildInspectionStageRig, InspectionStageRig } from './models';
import { createInspectionTextures, InspectionTextures } from './textures';

// Module-scope reusable math helpers (zero GC in render loop)
const _lookTarget = new THREE.Vector3(0, 0, 0);
const _boundingBox = new THREE.Box3();
const _boundingCenter = new THREE.Vector3();
const _boundingSphere = new THREE.Sphere();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function easeInOutCubic(t: number): number {
  const x = THREE.MathUtils.clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  const x = THREE.MathUtils.clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

function smoothStepRange(val: number, start: number, end: number): number {
  return THREE.MathUtils.clamp((val - start) / (end - start), 0, 1);
}

export interface SceneControllerCallbacks {
  onSnapshot?: (snapshot: ScenePlaybackSnapshot) => void;
  onContextLost?: (lost: boolean) => void;
}

export class InspectionSceneController {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private envRenderTarget: THREE.WebGLRenderTarget;
  private textures: InspectionTextures;
  private materials: InspectionMaterials;
  private rig: InspectionStageRig;
  private isSoftwareGl: boolean;
  private callbacks: SceneControllerCallbacks;

  private clock = new THREE.Clock();
  private frameId = 0;
  private disposed = false;
  private resizeObserver: ResizeObserver;

  private fitDistance = 15.0;
  private cycleTime = 0.6;
  private totalElapsed = 0;
  private hubIndex = 0;
  private rollerSpeed = 0;
  private lastUiNotify = 0;

  constructor(container: HTMLElement, callbacks: SceneControllerCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);
    this.renderer.setClearColor(0xffffff, 1);
    this.renderer.shadowMap.enabled = false;

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xffffff);

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRenderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    this.camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    this.setupLighting();

    const maxAnisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createInspectionTextures(maxAnisotropy);
    this.materials = createInspectionMaterials(this.textures, this.isSoftwareGl);
    this.rig = buildInspectionStageRig(this.materials);
    this.scene.add(this.rig.root);

    // Center rig around world origin (0, 0, 0) & compute bounding sphere
    this.rig.root.updateMatrixWorld(true);
    _boundingBox.setFromObject(this.rig.root);
    _boundingBox.getCenter(_boundingCenter);
    this.rig.root.position.set(-_boundingCenter.x, -_boundingCenter.y * 0.92, -_boundingCenter.z);
    this.rig.root.updateMatrixWorld(true);
    _boundingBox.setFromObject(this.rig.root);
    _boundingBox.getBoundingSphere(_boundingSphere);

    this.updateFitDistance(width / height);

    const initialAzimuth = 0.85;
    const initialElevation = 0.42;
    const horizDist = Math.cos(initialElevation) * this.fitDistance;
    this.camera.position.set(
      Math.cos(initialAzimuth) * horizDist,
      Math.sin(initialElevation) * this.fitDistance,
      Math.sin(initialAzimuth) * horizDist,
    );

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(_lookTarget);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = false;
    this.controls.enableZoom = true;
    this.controls.minDistance = this.fitDistance * 0.58;
    this.controls.maxDistance = this.fitDistance * 1.65;
    this.controls.minPolarAngle = 0.2;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.04;
    this.controls.autoRotate = !this.isSoftwareGl;
    this.controls.autoRotateSpeed = 1.25;
    this.controls.update();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    this.applyStageChoreography(this.cycleTime, 0);
    this.tick();
  }

  private updateFitDistance(aspect: number): void {
    const vFov = THREE.MathUtils.degToRad(this.camera.fov);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * Math.max(aspect, 0.25));
    const limitingHalfFov = Math.min(vFov / 2, hFov / 2);
    this.fitDistance = (_boundingSphere.radius / Math.sin(limitingHalfFov)) * 1.18;
  }

  private setupLighting(): void {
    const hemi = new THREE.HemisphereLight(0xffffff, 0xe2e8f0, 0.92);
    hemi.position.set(0, 10, 0);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffdf8, 1.35);
    keyLight.position.set(6, 9, 7);
    keyLight.castShadow = false;
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xeff6ff, 0.72);
    fillLight.position.set(-7, 5, 4);
    fillLight.castShadow = false;
    this.scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xf8fafc, 0.65);
    rimLight.position.set(0, 6, -8);
    rimLight.castShadow = false;
    this.scene.add(rimLight);
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.callbacks.onContextLost?.(true);
  };

  private handleContextRestored = () => {
    this.callbacks.onContextLost?.(false);
  };

  private handleResize(): void {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    const aspect = width / height;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.updateFitDistance(aspect);
    this.controls.minDistance = this.fitDistance * 0.58;
    this.controls.maxDistance = this.fitDistance * 1.65;
    if (this.camera.position.length() < this.fitDistance) {
      this.camera.position.setLength(this.fitDistance);
    }
  }

  private getCurrentPhaseId(t: number): InspectionPhaseId {
    for (const phase of INSPECTION_PHASES) {
      if (t >= phase.startSec && t < phase.endSec) {
        return phase.id;
      }
    }
    return 'loading';
  }

  private applyStageChoreography(t: number, delta: number): void {
    const {
      carton,
      gantry,
      stampArch,
      rollers,
      chinaFlagMesh,
      chinaFlagBaseZ,
      exportStations,
      inspectors,
    } = this.rig;

    // -----------------------------------------------------------------------
    // 1. WAVING CHINA ORIGIN FLAG CLOTH ANIMATION
    // -----------------------------------------------------------------------
    const flagPos = chinaFlagMesh.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < flagPos.count; i++) {
      const fx = flagPos.getX(i);
      const wave =
        Math.sin(fx * 6.2 - this.totalElapsed * 4.2) * (0.048 * (fx / 0.82)) +
        Math.cos(flagPos.getY(i) * 4.2 - this.totalElapsed * 2.8) * (0.014 * (fx / 0.82));
      flagPos.setZ(i, chinaFlagBaseZ[i] + wave);
    }
    flagPos.needsUpdate = true;

    // -----------------------------------------------------------------------
    // 2. 3-STATION CARTON TRAVEL (Intake -> Station A Scan -> Station B Stamp -> Pallet)
    // -----------------------------------------------------------------------
    let cartonX = -1.1;
    let cartonY = 0.41;
    let cartonZ = 0;
    let conveyorActive = 0;

    if (t < 1.8) {
      const p = easeOutCubic(smoothStepRange(t, 0, 1.8));
      cartonX = THREE.MathUtils.lerp(-2.55, -1.1, p);
      conveyorActive = 1 - p * 0.55;
    } else if (t < 8.4) {
      cartonX = -1.1;
      conveyorActive = 0;
    } else if (t < 9.8) {
      const p = easeInOutCubic(smoothStepRange(t, 8.4, 9.8));
      cartonX = THREE.MathUtils.lerp(-1.1, 0.55, p);
      conveyorActive = 1;
    } else if (t < 11.5) {
      cartonX = 0.55;
      conveyorActive = 0;
    } else if (t < 14.2) {
      const p = easeInOutCubic(smoothStepRange(t, 11.5, 14.2));
      cartonX = THREE.MathUtils.lerp(0.55, 2.64, p);
      cartonZ = THREE.MathUtils.lerp(0, 0.46, smoothStepRange(t, 12.4, 14.2));
      const dropP = easeInOutCubic(smoothStepRange(t, 12.8, 14.2));
      cartonY = THREE.MathUtils.lerp(0.41, 0.165, dropP);
      conveyorActive = 1;
    } else {
      cartonX = 2.64;
      cartonZ = 0.46;
      cartonY = 0.165;
      conveyorActive = 0;
    }

    let cartonScale = 1;
    if (t < 0.35) {
      cartonScale = easeOutCubic(smoothStepRange(t, 0, 0.35));
    } else if (t > 15.4) {
      cartonScale = 1 - easeInOutCubic(smoothStepRange(t, 15.4, 16.0));
    }
    carton.group.scale.setScalar(Math.max(cartonScale, 0.001));
    carton.group.position.set(cartonX, cartonY, cartonZ);

    this.rollerSpeed = THREE.MathUtils.damp(this.rollerSpeed, conveyorActive * 4.5, 6, delta);
    if (this.rollerSpeed > 0.01) {
      for (let i = 0; i < rollers.length; i++) {
        rollers[i].rotation.z -= this.rollerSpeed * delta;
      }
    }

    // -----------------------------------------------------------------------
    // 3. HINGED TOP FLAPS (Open at Station A, fold shut before transfer to B)
    // -----------------------------------------------------------------------
    let flapOpenFactor = 0;
    if (t >= 1.6 && t < 3.1) {
      flapOpenFactor = easeInOutCubic(smoothStepRange(t, 1.6, 3.1));
    } else if (t >= 3.1 && t < 7.2) {
      flapOpenFactor = 1;
    } else if (t >= 7.2 && t < 8.4) {
      flapOpenFactor = 1 - easeInOutCubic(smoothStepRange(t, 7.2, 8.4));
    }

    carton.frontFlap.rotation.x = flapOpenFactor * 2.05;
    carton.backFlap.rotation.x = -flapOpenFactor * 2.05;
    carton.leftFlap.rotation.z = flapOpenFactor * 1.92;
    carton.rightFlap.rotation.z = -flapOpenFactor * 1.92;

    // -----------------------------------------------------------------------
    // 4. PRODUCT LIFT & INTERNAL QA SUB-ASSEMBLY SEPARATION AT STATION A
    // -----------------------------------------------------------------------
    let productLift = 0;
    let microExplode = 0;
    if (t >= 2.6 && t < 3.8) {
      productLift = easeOutCubic(smoothStepRange(t, 2.6, 3.8)) * 0.8;
    } else if (t >= 3.8 && t < 6.6) {
      productLift = 0.8 + Math.sin((t - 3.8) * 2.2) * 0.02;
      const scanMid = Math.sin(smoothStepRange(t, 3.9, 6.5) * Math.PI);
      microExplode = scanMid * 0.3;
    } else if (t >= 6.6 && t < 7.5) {
      productLift = (1 - easeInOutCubic(smoothStepRange(t, 6.6, 7.5))) * 0.8;
    }

    carton.product.group.position.y = 0.22 + productLift;
    carton.product.bezel.position.y = 0.185 + microExplode * 0.16;
    carton.product.topPlate.position.y = 0.21 + microExplode * 0.32;
    carton.product.pins.position.z = 0.245 + microExplode * 0.16;

    // -----------------------------------------------------------------------
    // 5. STATION A OPTICAL LASER SCAN & DIMENSIONAL CALIPERS
    // -----------------------------------------------------------------------
    const isScanning = t >= 3.4 && t <= 7.0;
    if (isScanning) {
      const scanPhase = (t - 3.4) / 3.6;
      gantry.carriage.position.z = Math.sin(scanPhase * Math.PI * 3) * 0.28;
      gantry.laserGroup.visible = true;
      gantry.laserGroup.rotation.z = Math.sin(scanPhase * Math.PI * 6) * 0.12;
      gantry.calipers.visible = true;
      gantry.calipers.scale.setScalar(easeOutCubic(Math.min(scanPhase * 4, 1)));
    } else {
      gantry.carriage.position.z = THREE.MathUtils.damp(gantry.carriage.position.z, 0, 8, delta);
      gantry.laserGroup.visible = false;
      gantry.calipers.visible = false;
    }

    // -----------------------------------------------------------------------
    // 6. STATION B STRAPS, VERTICAL PNEUMATIC STAMP PRESS & QC PASS SEAL
    // -----------------------------------------------------------------------
    const strapsVisible = t >= 9.6 && t < 15.8;
    carton.straps.visible = strapsVisible;
    if (strapsVisible) {
      const strapScale = easeOutCubic(smoothStepRange(t, 9.6, 10.0));
      carton.straps.scale.set(1, strapScale, 1);
    }

    let pistonDrop = 0;
    if (t >= 10.0 && t < 11.2) {
      const pressWave = Math.sin(smoothStepRange(t, 10.0, 11.2) * Math.PI);
      pistonDrop = pressWave * 0.2;
    }
    stampArch.piston.position.y = 1.21 - pistonDrop;

    const sealStamped = t >= 10.6 && t < 15.8;
    carton.qcSeal.visible = sealStamped;
    if (sealStamped) {
      carton.qcSeal.scale.setScalar(easeOutCubic(smoothStepRange(t, 10.6, 10.9)));
    }

    const passActive = t >= 10.6 && t < 14.8;
    gantry.beacon.material = passActive ? this.materials.emeraldPass : this.materials.cobaltBeacon;
    stampArch.beacon.material = passActive
      ? this.materials.emeraldPass
      : this.materials.cobaltBeacon;

    // -----------------------------------------------------------------------
    // 7. ENTERPRISE EXPORT DESTINATION FLAG STATIONS (3D Cloth Wave + Telescopic Lift)
    // -----------------------------------------------------------------------
    exportStations.forEach((station, idx) => {
      const { mastGroup, clothMesh, clothBaseZ, socketLed, baseLocalY } = station;

      // Continuous realistic 3D wind ripple on every destination flag
      const cPos = clothMesh.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < cPos.count; i++) {
        const fx = cPos.getX(i);
        const wave =
          Math.sin(fx * 7.2 - this.totalElapsed * 4.0 + idx * 1.1) * (0.036 * (fx / 0.56)) +
          Math.cos(cPos.getY(i) * 4.5 - this.totalElapsed * 2.7 + idx) * (0.01 * (fx / 0.56));
        cPos.setZ(i, clothBaseZ[i] + wave);
      }
      cPos.needsUpdate = true;

      // Telescope smoothly upward & illuminate emerald socket upon QC PASS container loading
      const triggerStart = 11.4 + idx * 0.55;
      const isReleased = t >= triggerStart && t <= 15.7;
      let targetLift = 0;
      if (isReleased) {
        if (t < triggerStart + 0.55) {
          targetLift = easeOutCubic(smoothStepRange(t, triggerStart, triggerStart + 0.55));
        } else if (t > 15.2) {
          targetLift = 1 - easeInOutCubic(smoothStepRange(t, 15.2, 15.75));
        } else {
          targetLift = 1;
        }
      }

      const currentScaleY = THREE.MathUtils.damp(mastGroup.scale.y, 0.78 + targetLift * 0.24, 6, delta);
      mastGroup.scale.set(0.88 + targetLift * 0.12, currentScaleY, 1);
      mastGroup.position.y = baseLocalY + targetLift * 0.12;
      socketLed.material = targetLift > 0.35 ? this.materials.emeraldPass : this.materials.cobaltBeacon;
    });

    // -----------------------------------------------------------------------
    // 8. HIGH-CRAFT HUMAN INSPECTORS: INSPECTION + NATURAL CONVERSATION
    // -----------------------------------------------------------------------
    const {
      contentInspector,
      qaCoordinator,
      consoleEngineer,
      telemetryAdvisor,
      dispatchAuditor,
    } = inspectors;

    const animateHumanDialogue = (
      person: typeof contentInspector,
      phaseOffset: number,
      isSpeaking: boolean,
      isListeningNod: boolean,
      deltaTime: number,
    ) => {
      const breath = Math.sin(this.totalElapsed * 2.1 + phaseOffset);
      // Subtle grounded breathing & weight shift
      person.hips.position.y = 0.87 + breath * 0.004;
      person.hips.rotation.z = Math.sin(this.totalElapsed * 0.9 + phaseOffset) * 0.015;
      person.neck.rotation.x = THREE.MathUtils.damp(
        person.neck.rotation.x,
        isListeningNod ? Math.sin(this.totalElapsed * 5.2 + phaseOffset) * 0.07 + 0.04 : 0.02,
        6,
        deltaTime,
      );

      // Expressive mouth cadence & subtle brow lift during active speech
      const speechWave = isSpeaking
        ? 0.65 +
          Math.abs(
            Math.sin(this.totalElapsed * 11.5 + phaseOffset) *
              Math.cos(this.totalElapsed * 4.3 + phaseOffset),
          ) *
            1.65
        : 0.65;
      person.mouth.scale.y = THREE.MathUtils.damp(person.mouth.scale.y, speechWave, 14, deltaTime);
      person.mouth.scale.x = THREE.MathUtils.damp(
        person.mouth.scale.x,
        isSpeaking ? 0.92 + Math.sin(this.totalElapsed * 7.0) * 0.08 : 1.0,
        12,
        deltaTime,
      );
      const browLift = isSpeaking ? 0.032 + Math.max(0, Math.sin(this.totalElapsed * 3.8 + phaseOffset)) * 0.005 : 0.032;
      person.leftBrow.position.y = browLift;
      person.rightBrow.position.y = browLift;
    };

    // --- 8A. CONTENT INSPECTOR (Station A front-left: scans product -> discusses with Coordinator)
    const cInspectActive = t >= 2.2 && t <= 6.2;
    const cScanBeamActive = t >= 3.6 && t <= 6.0;
    const cConversing = t > 6.2 && t <= 9.5;
    const cSpeaking = t > 6.3 && t <= 7.8;

    animateHumanDialogue(contentInspector, 0.0, cSpeaking, cConversing && !cSpeaking, delta);

    contentInspector.torso.rotation.y = THREE.MathUtils.damp(
      contentInspector.torso.rotation.y,
      cConversing ? -0.82 : 0.0,
      4.5,
      delta,
    );
    contentInspector.torso.rotation.x = THREE.MathUtils.damp(
      contentInspector.torso.rotation.x,
      cInspectActive ? 0.1 : cConversing ? 0.04 : 0.02,
      5,
      delta,
    );
    contentInspector.head.rotation.y = THREE.MathUtils.damp(
      contentInspector.head.rotation.y,
      cConversing
        ? -0.35 + Math.sin(this.totalElapsed * 1.9) * 0.06
        : cInspectActive
          ? Math.sin(this.totalElapsed * 1.7) * 0.1
          : -0.1,
      5,
      delta,
    );
    contentInspector.head.rotation.x = THREE.MathUtils.damp(
      contentInspector.head.rotation.x,
      cInspectActive ? -0.06 : cConversing ? 0.02 : 0.06,
      5,
      delta,
    );
    // Left arm holds tablet; tilts slightly toward colleague during discussion
    contentInspector.leftShoulder.rotation.x = THREE.MathUtils.damp(
      contentInspector.leftShoulder.rotation.x,
      cConversing ? -0.62 : -0.52,
      5,
      delta,
    );
    contentInspector.leftShoulder.rotation.z = THREE.MathUtils.damp(
      contentInspector.leftShoulder.rotation.z,
      cConversing ? 0.18 : 0.04,
      5,
      delta,
    );
    contentInspector.leftElbow.rotation.x = -0.82;
    // Right arm scans product, then gestures naturally while explaining results
    contentInspector.rightShoulder.rotation.x = THREE.MathUtils.damp(
      contentInspector.rightShoulder.rotation.x,
      cScanBeamActive
        ? -1.32 + Math.sin(this.totalElapsed * 5.0) * 0.06
        : cSpeaking
          ? -0.78 + Math.sin(this.totalElapsed * 4.4) * 0.16
          : -0.28,
      6,
      delta,
    );
    contentInspector.rightShoulder.rotation.z = THREE.MathUtils.damp(
      contentInspector.rightShoulder.rotation.z,
      cSpeaking ? -0.18 : -0.05,
      5,
      delta,
    );
    contentInspector.rightElbow.rotation.x = THREE.MathUtils.damp(
      contentInspector.rightElbow.rotation.x,
      cScanBeamActive ? -0.38 : cSpeaking ? -0.72 + Math.cos(this.totalElapsed * 4.4) * 0.12 : -0.58,
      6,
      delta,
    );
    if (contentInspector.scannerRay) {
      contentInspector.scannerRay.visible = cScanBeamActive;
    }

    // --- 8B. QA COORDINATOR (Station A/B bridge: observes -> converses with Inspector -> coordinates Auditor)
    const qaConversingWithInspector = t > 6.2 && t <= 9.5;
    const qaSpeakingInspector = t > 7.7 && t <= 9.4;
    const qaCoordinatingAuditor = t > 9.5 && t <= 12.6;
    const qaSpeakingAuditor = t > 9.6 && t <= 11.0;

    animateHumanDialogue(
      qaCoordinator,
      1.7,
      qaSpeakingInspector || qaSpeakingAuditor,
      (qaConversingWithInspector && !qaSpeakingInspector) || (qaCoordinatingAuditor && !qaSpeakingAuditor),
      delta,
    );

    qaCoordinator.torso.rotation.y = THREE.MathUtils.damp(
      qaCoordinator.torso.rotation.y,
      qaConversingWithInspector ? 0.68 : qaCoordinatingAuditor ? -1.48 : 0.04,
      4.2,
      delta,
    );
    qaCoordinator.torso.rotation.x = THREE.MathUtils.damp(
      qaCoordinator.torso.rotation.x,
      cInspectActive ? 0.08 : 0.03,
      5,
      delta,
    );
    qaCoordinator.head.rotation.y = THREE.MathUtils.damp(
      qaCoordinator.head.rotation.y,
      qaConversingWithInspector
        ? 0.32 + Math.sin(this.totalElapsed * 2.1) * 0.06
        : qaCoordinatingAuditor
          ? -0.45
          : 0.12,
      5,
      delta,
    );
    qaCoordinator.head.rotation.x = THREE.MathUtils.damp(
      qaCoordinator.head.rotation.x,
      cInspectActive ? -0.05 : 0.02,
      5,
      delta,
    );
    qaCoordinator.leftShoulder.rotation.x = -0.5;
    qaCoordinator.leftShoulder.rotation.z = 0.05;
    qaCoordinator.leftElbow.rotation.x = -0.82;
    qaCoordinator.rightShoulder.rotation.x = THREE.MathUtils.damp(
      qaCoordinator.rightShoulder.rotation.x,
      qaSpeakingInspector || qaSpeakingAuditor
        ? -0.86 + Math.sin(this.totalElapsed * 4.8) * 0.18
        : cInspectActive
          ? -0.58
          : -0.24,
      6,
      delta,
    );
    qaCoordinator.rightShoulder.rotation.z = THREE.MathUtils.damp(
      qaCoordinator.rightShoulder.rotation.z,
      qaSpeakingInspector || qaSpeakingAuditor ? -0.2 : -0.04,
      5,
      delta,
    );
    qaCoordinator.rightElbow.rotation.x = THREE.MathUtils.damp(
      qaCoordinator.rightElbow.rotation.x,
      qaSpeakingInspector || qaSpeakingAuditor ? -0.68 : -0.48,
      6,
      delta,
    );

    // --- 8C. CONSOLE ENGINEER & TELEMETRY ADVISOR (Back pair conversing across QC Monitor)
    const backTalkingEng = t >= 4.0 && t <= 7.2;
    const backTalkingAdv = t > 7.2 && t <= 10.6;
    const backPointingMonitor = t >= 2.0 && t <= 6.2;

    animateHumanDialogue(consoleEngineer, 3.1, backTalkingEng, backTalkingAdv, delta);
    consoleEngineer.torso.rotation.y = THREE.MathUtils.damp(
      consoleEngineer.torso.rotation.y,
      backTalkingEng || backTalkingAdv ? 0.28 : 0.0,
      4.5,
      delta,
    );
    consoleEngineer.head.rotation.y = THREE.MathUtils.damp(
      consoleEngineer.head.rotation.y,
      backTalkingEng || backTalkingAdv ? 0.25 : -0.12,
      4.5,
      delta,
    );
    consoleEngineer.leftShoulder.rotation.x = -0.26;
    consoleEngineer.leftElbow.rotation.x = -0.45;
    consoleEngineer.rightShoulder.rotation.x = THREE.MathUtils.damp(
      consoleEngineer.rightShoulder.rotation.x,
      backPointingMonitor
        ? -0.92 + Math.sin(this.totalElapsed * 2.6) * 0.08
        : backTalkingEng
          ? -0.74 + Math.sin(this.totalElapsed * 4.6) * 0.14
          : -0.25,
      5.5,
      delta,
    );
    consoleEngineer.rightElbow.rotation.x = THREE.MathUtils.damp(
      consoleEngineer.rightElbow.rotation.x,
      backPointingMonitor ? -0.42 : -0.6,
      5.5,
      delta,
    );

    animateHumanDialogue(telemetryAdvisor, 4.4, backTalkingAdv, backTalkingEng, delta);
    telemetryAdvisor.torso.rotation.y = THREE.MathUtils.damp(
      telemetryAdvisor.torso.rotation.y,
      backTalkingEng || backTalkingAdv ? -0.34 : 0.08,
      4.5,
      delta,
    );
    telemetryAdvisor.head.rotation.y = THREE.MathUtils.damp(
      telemetryAdvisor.head.rotation.y,
      backTalkingEng || backTalkingAdv ? -0.28 : 0.18,
      4.5,
      delta,
    );
    telemetryAdvisor.leftShoulder.rotation.x = THREE.MathUtils.damp(
      telemetryAdvisor.leftShoulder.rotation.x,
      backTalkingAdv ? -0.78 + Math.sin(this.totalElapsed * 4.2) * 0.14 : -0.26,
      5.5,
      delta,
    );
    telemetryAdvisor.leftElbow.rotation.x = -0.58;
    telemetryAdvisor.rightShoulder.rotation.x = THREE.MathUtils.damp(
      telemetryAdvisor.rightShoulder.rotation.x,
      passActive ? -0.72 : -0.28,
      5,
      delta,
    );
    telemetryAdvisor.rightElbow.rotation.x = -0.52;

    // --- 8D. DISPATCH AUDITOR (Station B & Container front-right: converses with Coordinator -> tracks dispatch)
    const auditorConversing = t >= 9.6 && t <= 12.2;
    const auditorSpeaking = t >= 10.8 && t <= 12.2;
    const watchingDispatch = t > 12.2;
    const loggingPass = t >= 10.4 && t <= 12.0;

    animateHumanDialogue(dispatchAuditor, 5.2, auditorSpeaking, auditorConversing && !auditorSpeaking, delta);
    dispatchAuditor.torso.rotation.y = THREE.MathUtils.damp(
      dispatchAuditor.torso.rotation.y,
      auditorConversing ? 0.85 : watchingDispatch ? -0.92 : 0.06,
      4.2,
      delta,
    );
    dispatchAuditor.torso.rotation.x = 0.03;
    dispatchAuditor.head.rotation.y = THREE.MathUtils.damp(
      dispatchAuditor.head.rotation.y,
      auditorConversing ? 0.32 : watchingDispatch ? -0.38 : 0.14,
      4.5,
      delta,
    );
    dispatchAuditor.leftShoulder.rotation.x = -0.48;
    dispatchAuditor.leftElbow.rotation.x = -0.85;
    dispatchAuditor.rightShoulder.rotation.x = THREE.MathUtils.damp(
      dispatchAuditor.rightShoulder.rotation.x,
      loggingPass
        ? -0.78 + Math.sin(this.totalElapsed * 7.2) * 0.08
        : auditorSpeaking
          ? -0.68 + Math.sin(this.totalElapsed * 4.5) * 0.12
          : -0.22,
      6,
      delta,
    );
    dispatchAuditor.rightElbow.rotation.x = THREE.MathUtils.damp(
      dispatchAuditor.rightElbow.rotation.x,
      loggingPass ? -0.75 : -0.4,
      6,
      delta,
    );
  }

  private notifySnapshot(force = false): void {
    const now = performance.now();
    if (!force && now - this.lastUiNotify < 65) return;
    this.lastUiNotify = now;

    this.callbacks.onSnapshot?.({
      cycleTime: this.cycleTime,
      normalizedProgress: this.cycleTime / CYCLE_DURATION_SEC,
      activePhase: this.getCurrentPhaseId(this.cycleTime),
      activeHub: ORIGIN_HUBS[this.hubIndex].id,
      isPlaying: true,
    });
  }

  private scheduleNextFrame(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(() => this.tick());
    } else {
      this.frameId = requestAnimationFrame(() => this.tick());
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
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

  private tick(): void {
    if (this.disposed) return;
    const rawDelta = this.clock.getDelta();
    const delta = Math.min(rawDelta, 0.05);

    this.totalElapsed += delta;
    const nextCycle = this.cycleTime + delta;
    if (nextCycle >= CYCLE_DURATION_SEC) {
      this.cycleTime = nextCycle % CYCLE_DURATION_SEC;
      this.hubIndex = (this.hubIndex + 1) % ORIGIN_HUBS.length;
      this.textures.updateCartonHub(ORIGIN_HUBS[this.hubIndex].id);
    } else {
      this.cycleTime = nextCycle;
    }

    this.controls.update();
    this.applyStageChoreography(this.cycleTime, delta);
    this.renderer.render(this.scene, this.camera);
    this.notifySnapshot(false);
    this.scheduleNextFrame();
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.resizeObserver.disconnect();

    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);

    this.controls.dispose();
    this.rig.dispose();
    this.materials.dispose();
    this.textures.dispose();
    this.envRenderTarget.dispose();
    this.renderer.dispose();

    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
