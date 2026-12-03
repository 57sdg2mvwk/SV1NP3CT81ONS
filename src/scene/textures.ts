import * as THREE from 'three';
import { ORIGIN_HUBS, OriginHubId } from '../types/inspection';

export interface InspectionTextures {
  cartonLabel: THREE.CanvasTexture;
  qcSeal: THREE.CanvasTexture;
  conveyorScale: THREE.CanvasTexture;
  containerStencil: THREE.CanvasTexture;
  productFaceplate: THREE.CanvasTexture;
  gantryLogo: THREE.CanvasTexture;
  qcMonitorScreen: THREE.CanvasTexture;
  chinaFlag: THREE.CanvasTexture;
  exportFlagCloths: THREE.CanvasTexture[];
  exportRoutePlaques: THREE.CanvasTexture[];
  inspectorTabletScreen: THREE.CanvasTexture;
  inspectorClipboardSheet: THREE.CanvasTexture;
  updateCartonHub: (hubId: OriginHubId) => void;
  dispose: () => void;
}

function drawCartonLabelCanvas(ctx: CanvasRenderingContext2D, width: number, height: number, hubId: OriginHubId) {
  const hub = ORIGIN_HUBS.find((h) => h.id === hubId) ?? ORIGIN_HUBS[0];

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, width - 20, height - 20);

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(10, 10, width - 20, 62);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('ORIGEN VERIFICADO', 28, 49);

  ctx.fillStyle = '#93C5FD';
  ctx.font = '600 20px "IBM Plex Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(hub.portCode, width - 28, 48);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#475569';
  ctx.font = '600 16px "IBM Plex Mono", monospace';
  ctx.fillText('CONTROL DE CALIDAD', 28, 106);

  ctx.fillStyle = '#0F172A';
  ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${hub.city.toUpperCase()} · CHINA`, 28, 138);

  ctx.fillStyle = '#334155';
  ctx.font = '500 18px "IBM Plex Mono", monospace';
  ctx.fillText(`${hub.lotCode}  |  AQL 2.5  |  24 PCS`, 28, 174);

  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(28, 194);
  ctx.lineTo(width - 28, 194);
  ctx.stroke();

  const barWidths = [4, 2, 6, 3, 2, 5, 2, 4, 7, 2, 3, 5, 2, 6, 3, 2, 4, 2, 6, 4, 2, 5, 3, 2, 6, 2, 4, 3, 5, 2, 4, 2, 6, 3];
  let bx = 28;
  ctx.fillStyle = '#0F172A';
  for (let i = 0; i < barWidths.length && bx < width - 120; i++) {
    const w = barWidths[i] * 1.45;
    if (i % 2 === 0) {
      ctx.fillRect(bx, 212, w, 58);
    }
    bx += w + 3.2;
  }

  const rx = width - 92;
  const ry = 212;
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 3;
  ctx.strokeRect(rx, ry, 64, 58);
  ctx.beginPath();
  ctx.moveTo(rx + 20, ry + 44);
  ctx.lineTo(rx + 20, ry + 16);
  ctx.lineTo(rx + 12, ry + 24);
  ctx.moveTo(rx + 20, ry + 16);
  ctx.lineTo(rx + 28, ry + 24);
  ctx.moveTo(rx + 44, ry + 44);
  ctx.lineTo(rx + 44, ry + 16);
  ctx.lineTo(rx + 36, ry + 24);
  ctx.moveTo(rx + 44, ry + 16);
  ctx.lineTo(rx + 52, ry + 24);
  ctx.stroke();
}

function createQcSealCanvasTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 512);

  ctx.fillStyle = '#ECFDF5';
  ctx.beginPath();
  ctx.arc(256, 256, 232, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(256, 256, 224, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#10B981';
  ctx.lineWidth = 5;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.arc(256, 256, 188, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(175, 222);
  ctx.lineTo(234, 282);
  ctx.lineTo(342, 166);
  ctx.stroke();

  ctx.fillStyle = '#065F46';
  ctx.font = '700 44px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('QC PASS', 256, 355);

  ctx.fillStyle = '#047857';
  ctx.font = '600 20px "IBM Plex Mono", monospace';
  ctx.fillText('ORIGEN CERTIFICADO', 256, 392);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createConveyorScaleTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#F1F5F9';
  ctx.fillRect(0, 0, 1024, 128);

  ctx.strokeStyle = '#64748B';
  for (let x = 24; x <= 1000; x += 16) {
    const isMajor = (x - 24) % 80 === 0;
    ctx.lineWidth = isMajor ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, isMajor ? 34 : 18);
    ctx.stroke();
  }

  ctx.strokeStyle = '#2563EB';
  ctx.lineWidth = 4;
  for (let x = 120; x < 920; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x - 14, 72);
    ctx.lineTo(x, 86);
    ctx.lineTo(x - 14, 100);
    ctx.stroke();
  }

  ctx.fillStyle = '#334155';
  ctx.font = '600 22px "IBM Plex Mono", monospace';
  ctx.fillText('INSPECCION DE ORIGEN · AQL 2.5 · CHINA', 36, 94);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createContainerStencilTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1E3A8A';
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, 484, 228);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 40px "IBM Plex Mono", monospace';
  ctx.fillText('EXP-CN 40HC', 36, 90);

  ctx.fillStyle = '#BFDBFE';
  ctx.font = '600 22px "IBM Plex Mono", monospace';
  ctx.fillText('FOB CHINA · ISO 2859-1', 36, 140);

  ctx.fillStyle = '#34D399';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('PRE-EMBARQUE CERTIFICADO', 36, 196);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createProductFaceplateTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1E293B';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.lineWidth = 2;
  for (let i = 64; i < 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  ctx.strokeStyle = '#3B82F6';
  ctx.lineWidth = 6;
  ctx.strokeRect(32, 32, 448, 448);

  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 42px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('UNIT QC-400', 64, 120);

  ctx.fillStyle = '#93C5FD';
  ctx.font = '500 24px "IBM Plex Mono", monospace';
  ctx.fillText('ORIGIN: CHINA · ISO 9001', 64, 168);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '600 22px "IBM Plex Mono", monospace';
  ctx.fillText('CE · RoHS · AQL 2.5', 64, 424);

  ctx.strokeStyle = '#60A5FA';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(368, 304, 44, 0, Math.PI * 2);
  ctx.moveTo(310, 304);
  ctx.lineTo(426, 304);
  ctx.moveTo(368, 246);
  ctx.lineTo(368, 362);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createGantryLogoTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1E293B';
  ctx.fillRect(0, 0, 512, 96);

  ctx.strokeStyle = '#60A5FA';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 48, 48);
  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(36, 48);
  ctx.lineTo(45, 57);
  ctx.lineTo(61, 39);
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 32px "IBM Plex Mono", monospace';
  ctx.fillText('CONTROL DE CALIDAD', 94, 59);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createQcMonitorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 340;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, 512, 340);

  ctx.fillStyle = '#1E293B';
  ctx.fillRect(0, 0, 512, 54);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('INSPECCION DE ORIGEN', 22, 35);

  ctx.fillStyle = '#34D399';
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('AQL 2.5 PASS', 490, 34);
  ctx.textAlign = 'left';

  ctx.strokeStyle = 'rgba(59, 130, 246, 0.22)';
  ctx.lineWidth = 1.5;
  for (let x = 24; x < 310; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 76);
    ctx.lineTo(x, 268);
    ctx.stroke();
  }
  for (let y = 76; y <= 268; y += 28) {
    ctx.beginPath();
    ctx.moveTo(24, y);
    ctx.lineTo(304, y);
    ctx.stroke();
  }

  ctx.strokeStyle = '#60A5FA';
  ctx.lineWidth = 3;
  ctx.strokeRect(86, 110, 156, 124);
  ctx.strokeStyle = '#34D399';
  ctx.beginPath();
  ctx.moveTo(138, 174);
  ctx.lineTo(156, 192);
  ctx.lineTo(192, 152);
  ctx.stroke();

  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 15px "IBM Plex Mono", monospace';
  ctx.fillText('ORIGEN', 330, 96);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('CHINA · CN', 330, 124);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 15px "IBM Plex Mono", monospace';
  ctx.fillText('TOLERANCIA', 330, 170);
  ctx.fillStyle = '#60A5FA';
  ctx.font = '600 20px "IBM Plex Mono", monospace';
  ctx.fillText('±0.02 mm', 330, 198);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 15px "IBM Plex Mono", monospace';
  ctx.fillText('SELLADO', 330, 244);
  ctx.fillStyle = '#34D399';
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('VERIFICADO', 330, 272);

  ctx.fillStyle = '#1E293B';
  ctx.fillRect(24, 292, 464, 24);
  ctx.fillStyle = '#2563EB';
  ctx.fillRect(24, 292, 380, 24);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function drawFivePointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  rotation: number,
) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = rotation + (i * Math.PI) / 5;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

function createChinaFlagTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 426;
  const ctx = canvas.getContext('2d')!;

  // Deep crimson calibrated for ACESFilmicToneMapping so red stays rich & true
  const grad = ctx.createLinearGradient(0, 0, 640, 426);
  grad.addColorStop(0, '#B91C1C');
  grad.addColorStop(1, '#991B1B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 640, 426);

  // Subtle woven fabric sheen lines
  ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
  for (let y = 0; y < 426; y += 6) {
    ctx.fillRect(0, y, 640, 2);
  }

  ctx.fillStyle = '#FACC15';
  drawFivePointStar(ctx, 110, 110, 52, 20, -Math.PI / 2);

  const smallStars: [number, number, number][] = [
    [208, 50, -0.35],
    [242, 92, -0.75],
    [242, 148, 0.1],
    [208, 190, 0.45],
  ];
  smallStars.forEach(([sx, sy, rot]) => {
    drawFivePointStar(ctx, sx, sy, 17, 6.8, rot);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

type ExportDestKind = 'usa' | 'eu' | 'mx';

function createDestFlagClothTexture(kind: ExportDestKind, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  if (kind === 'usa') {
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, 512, 320);
    const stripeH = 320 / 13;
    ctx.fillStyle = '#9F1239';
    for (let i = 0; i < 13; i += 2) {
      ctx.fillRect(0, i * stripeH, 512, stripeH);
    }
    ctx.fillStyle = '#1E3A8A';
    ctx.fillRect(0, 0, 224, stripeH * 7);
    ctx.fillStyle = '#FFFFFF';
    for (let r = 0; r < 5; r++) {
      const cols = r % 2 === 0 ? 6 : 5;
      const offsetX = r % 2 === 0 ? 20 : 38;
      for (let c = 0; c < cols; c++) {
        drawFivePointStar(ctx, offsetX + c * 36, 18 + r * 33, 7, 2.8, -Math.PI / 2);
      }
    }
  } else if (kind === 'eu') {
    ctx.fillStyle = '#0F308C';
    ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = '#FACC15';
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12;
      drawFivePointStar(
        ctx,
        256 + Math.cos(a) * 98,
        160 + Math.sin(a) * 98,
        17,
        6.8,
        -Math.PI / 2,
      );
    }
  } else {
    ctx.fillStyle = '#046A38';
    ctx.fillRect(0, 0, 171, 320);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(171, 0, 170, 320);
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(341, 0, 171, 320);

    // Stylized emblem crest at center
    ctx.strokeStyle = '#046A38';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(256, 176, 36, 0.2, Math.PI - 0.2);
    ctx.stroke();

    ctx.fillStyle = '#78350F';
    ctx.beginPath();
    ctx.ellipse(256, 152, 22, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#B45309';
    ctx.beginPath();
    ctx.arc(256, 128, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle textile weave shading
  ctx.fillStyle = 'rgba(15, 23, 42, 0.04)';
  for (let y = 0; y < 320; y += 6) {
    ctx.fillRect(0, y, 512, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createDestRoutePlaqueTexture(kind: ExportDestKind, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 144;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, 512, 144);

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 504, 136);

  // Left emerald QC status accent bar
  ctx.fillStyle = '#10B981';
  ctx.fillRect(18, 22, 10, 100);

  const route = kind === 'usa' ? 'CN → USA' : kind === 'eu' ? 'CN → EUR' : 'CN → MEX';
  const port =
    kind === 'usa' ? 'FOB LOS ANGELES · QC OK' : kind === 'eu' ? 'FOB ROTTERDAM · QC OK' : 'FOB MANZANILLO · QC OK';

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 44px "IBM Plex Mono", monospace';
  ctx.fillText(route, 46, 66);

  ctx.fillStyle = '#34D399';
  ctx.font = '600 22px "IBM Plex Mono", monospace';
  ctx.fillText(port, 46, 112);

  // Right verified check emblem
  ctx.strokeStyle = '#10B981';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(454, 58, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(442, 58);
  ctx.lineTo(451, 67);
  ctx.lineTo(467, 49);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createTabletScreenTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, 256, 320);

  ctx.fillStyle = '#1D4ED8';
  ctx.fillRect(0, 0, 256, 44);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 18px "IBM Plex Mono", monospace';
  ctx.fillText('QC SCAN LIVE', 16, 28);

  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 64, 208, 118);

  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(42, 134);
  ctx.lineTo(86, 112);
  ctx.lineTo(128, 146);
  ctx.lineTo(176, 92);
  ctx.lineTo(214, 108);
  ctx.stroke();

  ctx.fillStyle = '#34D399';
  ctx.fillRect(24, 204, 208, 32);
  ctx.fillStyle = '#064E3B';
  ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('AQL 2.5 · OK', 64, 226);

  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(24, 254, 150, 12);
  ctx.fillRect(24, 278, 192, 12);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createClipboardSheetTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 256, 320);

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(20, 24, 216, 28);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 14px "IBM Plex Mono", monospace';
  ctx.fillText('CHECKLIST ORIGEN CN', 32, 43);

  for (let i = 0; i < 5; i++) {
    const y = 78 + i * 42;
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(26, y + 6);
    ctx.lineTo(34, y + 14);
    ctx.lineTo(48, y - 2);
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.fillRect(62, y + 2, 156 - (i % 2) * 26, 9);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(62, y + 17, 120, 5);
  }

  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 4;
  ctx.strokeRect(136, 270, 96, 32);
  ctx.fillStyle = '#059669';
  ctx.font = '700 15px "IBM Plex Mono", monospace';
  ctx.fillText('APROBADO', 146, 291);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createInspectionTextures(maxAnisotropy: number): InspectionTextures {
  const labelCanvas = document.createElement('canvas');
  labelCanvas.width = 512;
  labelCanvas.height = 300;
  const labelCtx = labelCanvas.getContext('2d')!;
  drawCartonLabelCanvas(labelCtx, 512, 300, 'shenzhen');

  const cartonLabel = new THREE.CanvasTexture(labelCanvas);
  cartonLabel.colorSpace = THREE.SRGBColorSpace;
  cartonLabel.anisotropy = maxAnisotropy;
  cartonLabel.needsUpdate = true;

  const qcSeal = createQcSealCanvasTexture(maxAnisotropy);
  const conveyorScale = createConveyorScaleTexture(maxAnisotropy);
  const containerStencil = createContainerStencilTexture(maxAnisotropy);
  const productFaceplate = createProductFaceplateTexture(maxAnisotropy);
  const gantryLogo = createGantryLogoTexture(maxAnisotropy);
  const qcMonitorScreen = createQcMonitorTexture(maxAnisotropy);
  const chinaFlag = createChinaFlagTexture(maxAnisotropy);
  const exportFlagCloths = [
    createDestFlagClothTexture('usa', maxAnisotropy),
    createDestFlagClothTexture('eu', maxAnisotropy),
    createDestFlagClothTexture('mx', maxAnisotropy),
  ];
  const exportRoutePlaques = [
    createDestRoutePlaqueTexture('usa', maxAnisotropy),
    createDestRoutePlaqueTexture('eu', maxAnisotropy),
    createDestRoutePlaqueTexture('mx', maxAnisotropy),
  ];
  const inspectorTabletScreen = createTabletScreenTexture(maxAnisotropy);
  const inspectorClipboardSheet = createClipboardSheetTexture(maxAnisotropy);

  return {
    cartonLabel,
    qcSeal,
    conveyorScale,
    containerStencil,
    productFaceplate,
    gantryLogo,
    qcMonitorScreen,
    chinaFlag,
    exportFlagCloths,
    exportRoutePlaques,
    inspectorTabletScreen,
    inspectorClipboardSheet,
    updateCartonHub: (hubId: OriginHubId) => {
      drawCartonLabelCanvas(labelCtx, 512, 300, hubId);
      cartonLabel.needsUpdate = true;
    },
    dispose: () => {
      cartonLabel.dispose();
      qcSeal.dispose();
      conveyorScale.dispose();
      containerStencil.dispose();
      productFaceplate.dispose();
      gantryLogo.dispose();
      qcMonitorScreen.dispose();
      chinaFlag.dispose();
      exportFlagCloths.forEach((b) => b.dispose());
      exportRoutePlaques.forEach((b) => b.dispose());
      inspectorTabletScreen.dispose();
      inspectorClipboardSheet.dispose();
    },
  };
}
