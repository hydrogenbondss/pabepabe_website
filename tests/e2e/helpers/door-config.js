import { readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * DOOR.hardwareProvisional from src/experience/config.js.
 * The experience module imports JSON, which Playwright's Node loader rejects,
 * so the flag is read from the source instead of imported.
 */
export function readDoorConfig() {
  const src = readFileSync(path.join(process.cwd(), 'src/experience/config.js'), 'utf8');
  const start = src.indexOf('export const DOOR');
  const end = src.indexOf('function cutout');
  if (start < 0) throw new Error('DOOR config is missing');
  const door = src.slice(start, end < 0 ? undefined : end);
  const match = door.match(/hardwareProvisional:\s*(true|false)/);
  if (!match) throw new Error('DOOR.hardwareProvisional is missing');
  return { hardwareProvisional: match[1] === 'true' };
}
