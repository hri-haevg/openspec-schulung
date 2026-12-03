import { describe, expect, it } from 'vitest';
import { clientMessageSchema, createSessionRequestSchema } from '../src/index.ts';

describe('Befehlsschemas', () => {
  it('akzeptiert gültige Befehle', () => {
    const msg = clientMessageSchema.parse({
      kind: 'command',
      command: { type: 'vote', card: '5' },
    });
    expect(msg).toEqual({ kind: 'command', command: { type: 'vote', card: '5' } });
  });

  it('lehnt unbekannte Befehle und ungültige Links ab', () => {
    expect(
      clientMessageSchema.safeParse({ kind: 'command', command: { type: 'hack' } }).success,
    ).toBe(false);
    expect(
      clientMessageSchema.safeParse({
        kind: 'command',
        command: { type: 'addStory', title: 'A', link: 'nope' },
      }).success,
    ).toBe(false);
  });

  it('setzt Fibonacci als Standard-Kartensatz', () => {
    expect(createSessionRequestSchema.parse({ name: 'S', moderatorName: 'Mo' }).deck).toBe(
      'fibonacci',
    );
  });
});
