import type { ItemType } from '../items/ItemType';
import type { Interactable } from '../world/Interactable';

export interface HintPlayerLike {
  carriedItem: { type: ItemType } | null;
}

/**
 * Devuelve una instrucción contextual corta en español para la estación frente al jugador.
 */
export function getInteractHint(interactable: Interactable, player: HintPlayerLike): string {
  const type = (interactable as { type?: string }).type ?? '';
  const carried = player.carriedItem?.type ?? null;

  switch (type) {
    case 'G':
      return carried ? 'Manos llenas · deja tu ítem primero' : 'Dispensador de Gasas · AGARRAR para tomar (llévalas a [K])';
    case 'P':
      return carried ? 'Manos llenas · deja tu ítem primero' : 'Farmacia (Viales) · AGARRAR para tomar (llévalo a [J])';
    case 'N':
      return carried ? 'Manos llenas · deja tu ítem primero' : 'Anestesia · AGARRAR para llevar a Cirugía [Q]';
    case 'M':
      return 'Armario Limpieza · USAR cambia Sábanas/Mopa · AGARRAR toma';
    case 'C':
      return carried ? 'Encimera · AGARRAR para apoyar ítem' : 'Encimera · AGARRAR para recoger ítem';
    case 'H':
      return 'Nevera · pausa la caducidad · AGARRAR para guardar/sacar';
    case 'Z':
      return carried === 'desfibrilador'
        ? 'No puedes tirar el Desfibrilador · devuélvelo a [F]'
        : 'Contenedor de Residuos · AGARRAR para tirar ítems caducados';
    case 'K': {
      const stored = (interactable as { storedItem?: { type: ItemType } | null }).storedItem;
      if (stored?.type === 'gasas') return 'Mesa de Curación · mantén USAR para preparar Venda';
      if (stored?.type === 'venda') return 'Venda lista · AGARRAR para recoger y llevar a la cama [B]';
      return carried === 'gasas'
        ? 'Mesa de Curación · AGARRAR para dejar Gasas'
        : 'Mesa de Curación · trae Gasas [G] para hacer Venda';
    }
    case 'J': {
      const stored = (interactable as { storedItem?: { type: ItemType } | null }).storedItem;
      if (stored?.type === 'vial') return 'Preparación · mantén USAR para cargar Jeringa';
      if (stored?.type === 'jeringa') return 'Jeringa lista · AGARRAR para recoger y llevar a la cama [B]';
      return carried === 'vial'
        ? 'Preparación · AGARRAR para dejar Vial'
        : 'Preparación · trae Vial [P] para hacer Jeringa';
    }
    case 'L':
      return 'Lavabo · deja Instrumental sucio y mantén USAR para enjuagar';
    case 'A':
      return 'Autoclave · mete Instrumental enjuagado para esterilizar (8 s)';
    case 'R':
      return 'Triaje · mantén USAR para asignar cama al siguiente paciente';
    case 'B': {
      const bed = interactable as { isDirty?: boolean; isOccupied?: boolean };
      if (carried === 'residuo') return '¡Material caducado! Tíralo en la basura [Z]';
      if (bed.isDirty) {
        return carried === 'sabanas'
          ? 'Cama sucia · mantén USAR para limpiar con Sábanas'
          : 'Cama sucia · trae Sábanas limpias del Armario [M]';
      }
      if (bed.isOccupied) {
        return 'Paciente en cama · mantén USAR con Venda [K] o Jeringa [J]';
      }
      return 'Cama limpia lista para recibir pacientes';
    }
    case 'X':
      return 'Rayos X · acerca paciente con fractura en Camilla y mantén USAR';
    case 'Q':
      return 'Quirófano · requiere Anestesia [N] + Instrumental estéril [A] + Camilla · USAR';
    case 'U':
      return 'Cuadro Eléctrico · mantén USAR para restablecer luz en apagón';
    case 'F':
      return 'Desfibrilador · mantén USAR para cargar y AGARRAR para Código Azul';
    case 'Y':
      return 'Máquina de Cápsulas Locas · AGARRAR para poder temporal';
    case 'V':
      return 'Tubo Neumático · AGARRAR para enviar ítem a la otra sala';
    case 'S':
      return 'Botón de Pánico · mantén USAR para congelar paciencia y NPCs';
    case 'W':
      return 'Crematorio / Esclusa · AGARRAR o USAR para desechar cadáveres apilados';
    case 'spill':
      return carried === 'mopa'
        ? 'Charco · mantén USAR para fregar con Mopa'
        : 'Charco resbaladizo · trae Mopa del Armario [M] (o cruza con Dash)';
    default:
      return '';
  }
}
