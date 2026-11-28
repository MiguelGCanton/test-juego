export interface ParsedPropertyEntry {
  key: string;
  value: string;
  file: string;
  line: number;
}

/**
 * Parsea un subconjunto mínimo de archivos `.properties` (estilo Spring Boot).
 * - Ignora líneas vacías y comentarios `#` o `!`.
 * - Separa por el primer `=`.
 * - Lanza error con `archivo:línea · clave · motivo` en líneas sin `=` o claves duplicadas.
 */
export function parseProperties(text: string, fileName: string): Map<string, ParsedPropertyEntry> {
  const entries = new Map<string, ParsedPropertyEntry>();
  const lines = text.split(/\r?\n/);

  for (let idx = 0; idx < lines.length; idx++) {
    const lineNo = idx + 1;
    const trimmed = lines[idx].trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('!')) continue;

    const eqIndex = trimmed.indexOf('=');
    if (eqIndex <= 0) {
      throw new Error(`${fileName}:${lineNo} · (sin clave) · falta el separador '='`);
    }

    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim();

    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)*$/.test(key)) {
      throw new Error(`${fileName}:${lineNo} · ${key} · formato de clave inválido (usa minúsculas kebab-case con puntos)`);
    }
    if (entries.has(key)) {
      const prev = entries.get(key)!;
      throw new Error(`${fileName}:${lineNo} · ${key} · clave duplicada (ya definida en línea ${prev.line})`);
    }

    entries.set(key, { key, value, file: fileName, line: lineNo });
  }

  return entries;
}
