import { useCallback, useState } from "react";

export type PupilDelta = { x: number; y: number };

const FACTOR_X = 10;
const FACTOR_Y = 8;

export function useRoomPointer() {
  const [pupilDelta, setPupilDelta] = useState<PupilDelta>({ x: 0, y: 0 });

  const onRoomPointer = useCallback(
    (el: HTMLElement | null, clientX: number, clientY: number) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      const nx = (clientX - r.left) / r.width - 0.5;
      const ny = (clientY - r.top) / r.height - 0.5;
      setPupilDelta({
        x: nx * FACTOR_X,
        y: ny * FACTOR_Y,
      });
    },
    [],
  );

  return { pupilDelta, onRoomPointer };
}
