import { describe, expect, it } from 'vitest';
import { chooseEnergyDeliveryTarget } from '../src/roles/hauler';
import { mockCreep, mockRoomFixture, mockStructure } from './fixtures/rooms';

describe('hauler delivery target', () => {
  it('delivers to towers when they need energy', () => {
    const { room } = mockRoomFixture();
    const spawn = mockStructure('Spawn1', STRUCTURE_SPAWN, 20, 20);
    const tower = mockStructure('Tower1', STRUCTURE_TOWER, 25, 25);
    
    // Make spawn full and tower empty, so the only valid target is the tower.
    spawn.store = { getFreeCapacity: () => 0, getUsedCapacity: () => 300 } as any;
    tower.store = { getFreeCapacity: () => 500, getUsedCapacity: () => 500 } as any;
    
    room.find = (type: number) => {
      if (type === FIND_MY_STRUCTURES) return [spawn, tower];
      return [];
    };

    const creep = mockCreep({ name: 'Hauler1', role: 'hauler', room });
    
    const newTarget = chooseEnergyDeliveryTarget(creep);
    expect(newTarget).toBeDefined();
    expect(newTarget?.structureType).toBe(STRUCTURE_TOWER);
  });
});
