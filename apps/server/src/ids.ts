import { randomBytes } from 'node:crypto';

/** Zufällige, nicht erratbare IDs und Tokens mit 128 Bit. */
export function randomId(): string {
  return randomBytes(16).toString('base64url');
}
