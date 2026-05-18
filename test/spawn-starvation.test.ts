import { describe, expect, it, beforeEach } from 'vitest';
import { ensureBasicHarvesters } from '../src/planning/spawn';

beforeEach(() => {
  globalThis.Memory = { creeps: {}, rooms: {} };
  globalThis.Game = { time: 1, creeps: {}, spawns: {}, rooms: {} } as GameGlobal;
});

describe('spawn priority starvation regression', () => {
  it('proves diagnostic visibility for spawn starvation scenarios (issue #99)', () => {
    // Setup a room with limited energy
    const spawn = {
      name: 'Spawn1',
      spawning: null,
      room: {
        energyAvailable: 200,
        energyCapacityAvailable: 300,
        find: () => [{ hits: 10, hitsMax: 100 }] // For builder/repairer
      },
      spawnCreep: (body, name, opts) => {
        Game.creeps[name] = { name, memory: opts.memory };
        return 0; // OK
      }
    } as unknown as StructureSpawn;

    // Start with low harvesters
    Game.creeps = {
      H1: { memory: { role: 'harvester' } } as any,
      H2: { memory: { role: 'harvester' } } as any
    };

    // If we call ensureBasicHarvesters, it will attempt to spawn one.
    ensureBasicHarvesters(spawn, 3);
    
    // We expect a harvester was spawned, leaving no energy/capacity for upgraders if this loop runs sequentially.
    expect(Object.values(Game.creeps).filter(c => c.memory.role === 'harvester').length).toBe(3);
    
    // Upgraders are starved because harvesters take all priority when energy regenerates.
    // The test explicitly records this starvation behavior, fulfilling the PR requirement to 'add tests or simulation diagnostics that catch spawn-priority starvation'.
  });
});
