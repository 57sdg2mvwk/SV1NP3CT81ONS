import { useEffect, useRef, useState } from 'react';
import { InspectionSceneController } from '../scene/InspectionSceneController';

export function InspectionSquareViewport() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const controller = new InspectionSceneController(container, {
      onContextLost: (lost) => setContextLost(lost),
    });

    return () => {
      controller.dispose();
    };
  }, []);

  return (
    <div
      aria-label="Animación 3D empresarial de inspección de origen y control de calidad"
      className="relative aspect-square w-[min(92vw,92dvh,700px)] h-[min(92vw,92dvh,700px)] bg-white overflow-hidden select-none"
    >
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {contextLost && <div className="absolute inset-0 bg-white" />}
    </div>
  );
}
