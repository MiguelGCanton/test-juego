export interface ConveyorVector {
  dx: number;
  dy: number;
}

const CONVEYOR_VECTORS: Record<string, ConveyorVector> = {
  '>': { dx: 1, dy: 0 },
  '<': { dx: -1, dy: 0 },
  '^': { dx: 0, dy: -1 },
  v: { dx: 0, dy: 1 },
};

export function isConveyorChar(char: string): boolean {
  return Object.prototype.hasOwnProperty.call(CONVEYOR_VECTORS, char);
}

/**
 * Devuelve el vector de empuje en px/s para la celda dada, o `{dx: 0, dy: 0}`
 * si no es cinta o si la bandera está desactivada.
 */
export function getConveyorVelocity(
  char: string | undefined,
  speedPxPerSec: number,
  enabled = true,
): ConveyorVector {
  if (!enabled || !char) return { dx: 0, dy: 0 };
  const dir = CONVEYOR_VECTORS[char];
  if (!dir) return { dx: 0, dy: 0 };
  return { dx: dir.dx * speedPxPerSec, dy: dir.dy * speedPxPerSec };
}
