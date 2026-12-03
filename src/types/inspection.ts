export type InspectionPhaseId = 'sampling' | 'scanning' | 'sealing' | 'loading';

export type CameraPresetId = 'isometric' | 'scanner' | 'product' | 'container';

export type OriginHubId = 'shenzhen' | 'ningbo' | 'yiwu';

export interface InspectionPhaseInfo {
  id: InspectionPhaseId;
  index: string;
  label: string;
  title: string;
  summary: string;
  standard: string;
  startSec: number;
  endSec: number;
  midpointSec: number;
}

export const CYCLE_DURATION_SEC = 16;

export const INSPECTION_PHASES: InspectionPhaseInfo[] = [
  {
    id: 'sampling',
    index: '01',
    label: 'Muestreo AQL',
    title: 'Recepción de lote y apertura de muestra',
    summary:
      'Selección aleatoria en línea de fábrica conforme a muestreo estadístico y verificación de embalaje primario.',
    standard: 'ISO 2859-1 · Nivel II',
    startSec: 0,
    endSec: 3.5,
    midpointSec: 2.2,
  },
  {
    id: 'scanning',
    index: '02',
    label: 'Escaneo Óptico',
    title: 'Inspección dimensional y funcional por láser',
    summary:
      'Lectura óptica de tolerancias mecánicas, acabado superficial, conectores y etiquetado normativo de exportación.',
    standard: 'Tolerancia ±0.05 mm',
    startSec: 3.5,
    endSec: 8.0,
    midpointSec: 5.8,
  },
  {
    id: 'sealing',
    index: '03',
    label: 'Sellado QC',
    title: 'Certificación de conformidad y precinto de origen',
    summary:
      'Cierre de caja de exportación, flejado reforzado y aplicación física del sello verificado de liberación de lote.',
    standard: 'AQL 2.5 · Aprobado',
    startSec: 8.0,
    endSec: 11.8,
    midpointSec: 10.2,
  },
  {
    id: 'loading',
    index: '04',
    label: 'Embarque CN',
    title: 'Paletizado y estiba en contenedor de salida',
    summary:
      'Transferencia directa de mercancía liberada hacia paleta de exportación y contenedor marítimo sellado en origen.',
    standard: "Contenedor 40' HC",
    startSec: 11.8,
    endSec: 16.0,
    midpointSec: 13.8,
  },
];

export interface OriginHubInfo {
  id: OriginHubId;
  city: string;
  region: string;
  portCode: string;
  lotCode: string;
}

export const ORIGIN_HUBS: OriginHubInfo[] = [
  {
    id: 'shenzhen',
    city: 'Shenzhen',
    region: 'Guangdong · CN',
    portCode: 'CNSZX',
    lotCode: 'LOT-SZ-8842',
  },
  {
    id: 'ningbo',
    city: 'Ningbo',
    region: 'Zhejiang · CN',
    portCode: 'CNNGB',
    lotCode: 'LOT-NB-4190',
  },
  {
    id: 'yiwu',
    city: 'Yiwu',
    region: 'Zhejiang · CN',
    portCode: 'CNYIW',
    lotCode: 'LOT-YW-6035',
  },
];

export interface CameraPresetInfo {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export const CAMERA_PRESETS: CameraPresetInfo[] = [
  {
    id: 'isometric',
    label: 'Isométrica',
    position: [6.4, 5.1, 6.8],
    target: [0.15, 0.7, 0],
  },
  {
    id: 'scanner',
    label: 'Pórtico Óptico',
    position: [2.8, 3.2, 4.4],
    target: [0, 1.05, 0],
  },
  {
    id: 'product',
    label: 'Detalle Producto',
    position: [-2.1, 2.35, 3.1],
    target: [0, 1.15, 0],
  },
  {
    id: 'container',
    label: 'Zona Contenedor',
    position: [5.4, 3.3, 4.8],
    target: [2.4, 0.85, 0],
  },
];

export interface ScenePlaybackSnapshot {
  cycleTime: number;
  normalizedProgress: number;
  activePhase: InspectionPhaseId;
  activeHub: OriginHubId;
  isPlaying: boolean;
}
