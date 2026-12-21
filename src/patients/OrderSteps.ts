import type { Patient } from './Patient';

export type OrderStepStatus = 'done' | 'current' | 'pending';

export interface OrderStep {
  readonly id: string;
  readonly label: string;
  readonly stationChar: string;
  readonly status: OrderStepStatus;
}

/**
 * Devuelve la secuencia ordenada de pasos estilo Overcooked para tratar a un paciente (T-80b).
 */
export function getOrderSteps(patient: Patient): readonly OrderStep[] {
  const id = patient.ailment.id;
  const st = patient.state;

  if (id === 'herida' || id === 'fiebre') {
    const prepLabel = id === 'herida' ? 'G→K' : 'P→J';
    const prepChar = id === 'herida' ? 'K' : 'J';
    const s0: OrderStepStatus = st === 'Esperando' ? 'current' : 'done';
    const s1: OrderStepStatus = st === 'Esperando' ? 'pending' : st === 'Triado' ? 'current' : 'done';
    const s2: OrderStepStatus = st === 'Alta' ? 'done' : st === 'EnCama' ? 'current' : 'pending';
    return [
      { id: 'triage', label: 'R', stationChar: 'R', status: s0 },
      { id: 'prep', label: prepLabel, stationChar: prepChar, status: s1 },
      { id: 'bed', label: 'B', stationChar: 'B', status: s2 },
    ];
  }

  if (id === 'fractura') {
    const onStretcher = st === 'EnCamilla';
    const inBed = st === 'EnCama';
    const doneAll = st === 'Alta';
    const s0: OrderStepStatus = doneAll || onStretcher || inBed || patient.xrayCompleted ? 'done' : 'current';
    const s1: OrderStepStatus = doneAll || patient.xrayCompleted ? 'done' : onStretcher ? 'current' : 'pending';
    const s2: OrderStepStatus = doneAll || inBed ? 'done' : patient.xrayCompleted ? 'current' : 'pending';
    const s3: OrderStepStatus = doneAll ? 'done' : inBed ? 'current' : 'pending';
    return [
      { id: 'stretcher', label: 'T', stationChar: 'T', status: s0 },
      { id: 'xray', label: 'X', stationChar: 'X', status: s1 },
      { id: 'bed', label: 'B', stationChar: 'B', status: s2 },
      { id: 'treat', label: 'G→K→B', stationChar: 'K', status: s3 },
    ];
  }

  // cirugia
  const onStretcher = st === 'EnCamilla';
  const doneAll = st === 'Alta';
  const s0: OrderStepStatus = doneAll || onStretcher ? 'done' : 'current';
  const s1: OrderStepStatus = doneAll ? 'done' : onStretcher ? 'current' : 'pending';
  const s2: OrderStepStatus = doneAll ? 'done' : 'pending';
  return [
    { id: 'stretcher', label: 'T', stationChar: 'T', status: s0 },
    { id: 'surgery', label: 'N+A→Q', stationChar: 'Q', status: s1 },
    { id: 'exit', label: 'E', stationChar: 'E', status: s2 },
  ];
}
