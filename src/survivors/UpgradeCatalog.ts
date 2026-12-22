export type UpgradeId =
  | 'speed'
  | 'craftSpeed'
  | 'corpseCapacity'
  | 'patienceAura'
  | 'magnet'
  | 'autoHeal'
  | 'cleanBoost'
  | 'disposalBonus'
  | 'npcRepel'
  | 'reviveChance';

export interface UpgradeDefinition {
  readonly id: UpgradeId;
  readonly name: string;
  readonly tagline: string;
  readonly effectText: string;
  readonly emoji: string;
  readonly accentColor: number;
  readonly maxLevel: number;
}

export const UPGRADE_CATALOG: readonly UpgradeDefinition[] = [
  {
    id: 'speed',
    name: 'Café Triple Espresso',
    tagline: '¡Pulso a 200 bpm, cero sueño!',
    effectText: '+18% velocidad al correr y dash más rápido.',
    emoji: '☕',
    accentColor: 0xf39c12,
    maxLevel: 5,
  },
  {
    id: 'craftSpeed',
    name: 'Manos de Cirujano Ninja',
    tagline: 'Cortas vendas antes de verlas.',
    effectText: '+30% velocidad en medicinas, triaje y tratamientos.',
    emoji: '🥷',
    accentColor: 0x9b59b6,
    maxLevel: 5,
  },
  {
    id: 'corpseCapacity',
    name: 'Carretilla de Cadáveres',
    tagline: '¡Oferta 2x1 rumbo al crematorio!',
    effectText: 'Carga +1 cadáver apilado a la vez sin soltarlos.',
    emoji: '💀',
    accentColor: 0xe74c3c,
    maxLevel: 4,
  },
  {
    id: 'patienceAura',
    name: 'Aura de Calma Zen',
    tagline: 'Música de elevador 24/7 en la sala.',
    effectText: 'Los pacientes pierden 18% menos paciencia.',
    emoji: '🧘',
    accentColor: 0x2ec4b6,
    maxLevel: 4,
  },
  {
    id: 'magnet',
    name: 'Imán de Suministros',
    tagline: '¿Quién necesita caminar por ítems?',
    effectText: 'Atrae objetos del suelo y otorga +25% XP en todo.',
    emoji: '🧲',
    accentColor: 0x3498db,
    maxLevel: 4,
  },
  {
    id: 'autoHeal',
    name: 'Desfibrilador Turbo',
    tagline: '¡BZZT! Todavía respira, jefe.',
    effectText: 'Cada 10 s recarga paciencia a todos los pacientes en cama.',
    emoji: '⚡',
    accentColor: 0xffc857,
    maxLevel: 4,
  },
  {
    id: 'cleanBoost',
    name: 'Escoba Supersónica',
    tagline: 'Cero demandas laborales por resbalones.',
    effectText: 'Limpia camas/charcos mucho más rápido y no resbalas.',
    emoji: '🧹',
    accentColor: 0x1abc9c,
    maxLevel: 3,
  },
  {
    id: 'disposalBonus',
    name: 'Incinerador Express',
    tagline: 'Reciclaje hospitalario certificado.',
    effectText: '+120 pts y +35 XP extra por cada cuerpo desechado.',
    emoji: '🔥',
    accentColor: 0xff5722,
    maxLevel: 4,
  },
  {
    id: 'npcRepel',
    name: 'Bata Blindada',
    tagline: '¡Quítate del paso, becario!',
    effectText: 'Empuja NPCs torpes y acelera la camilla +25%.',
    emoji: '🛡️',
    accentColor: 0x5dade2,
    maxLevel: 3,
  },
  {
    id: 'reviveChance',
    name: 'Pócima de Lázaro',
    tagline: '¡Oye, aún no me toca irme!',
    effectText: '+22% probabilidad de salvar a un paciente al llegar a 0.',
    emoji: '🧪',
    accentColor: 0x2ecc71,
    maxLevel: 4,
  },
];

export function getUpgradeById(id: UpgradeId): UpgradeDefinition | undefined {
  return UPGRADE_CATALOG.find((u) => u.id === id);
}
