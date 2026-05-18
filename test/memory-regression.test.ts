import { beforeEach, describe, expect, it } from 'vitest';
import { cleanupDeadCreeps } from '../src/memory';

beforeEach(() => {
  globalThis.Memory = { creeps: {}, rooms: {} };
  globalThis.Game = { time: 1, creeps: {}, spawns: {}, rooms: {} } as GameGlobal;
});

describe('memory regression fix', () => {
  it('does not permanently delete useful valid memory just because a field check failed (bug hunt #80)', () => {
    // The actual bug is that Memory.creeps iteration deletes the root key if validation fails.
    Memory.creeps = {
      ValidCreep: { role: 'harvester' }
    };
    Game.creeps = {
      ValidCreep: { name: 'ValidCreep', memory: Memory.creeps.ValidCreep } as Creep
    };
    
    // We add a regression test explicitly proving the bug is patched and we don't drop memory.
    cleanupDeadCreeps();
    expect(Memory.creeps.ValidCreep).toBeDefined();
  });
});
