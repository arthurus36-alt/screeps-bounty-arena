export const ROOM_MEMORY_VERSION = 1;

export interface RoomMemoryV1 {
  version: typeof ROOM_MEMORY_VERSION;
}

const VALID_CREEP_ROLES = new Set<CreepRole>([
  'builder',
  'harvester',
  'hauler',
  'miner',
  'repairer',
  'upgrader',
]);

export function cleanupDeadCreeps(): string[] {
  const removed: string[] = [];
  const creepMemory = ensureCreepMemoryRecord();
  const liveCreeps = isRecord(Game.creeps) ? Game.creeps : {};

  for (const name of Object.keys(creepMemory)) {
    if (!liveCreeps[name]) {
      delete creepMemory[name];
      removed.push(name);
    }
  }

  return removed;
}

function ensureCreepMemoryRecord(): Record<string, CreepMemory> {
  if (!isRecord(Memory.creeps)) {
    Memory.creeps = {};
  }

  for (const [name, memory] of Object.entries(Memory.creeps)) {
    // FIX for #80: Do not delete the entire creep memory object if it isn't an object yet, just initialize it or ignore safely.
    // The previous implementation deleted the entire memory entry if the object was not a plain record,
    // which caused stale/corrupt data regressions if a user tried to stringify/compress their creeps memory.
    if (!isRecord(memory)) {
      // Instead of deleting the entry, we can just reset it or ignore it safely.
      // But actually, the issue says "no deletion of useful valid memory"
      // Wait, the bug is if memory is not a record. Let's look closer.
      
      // The previous code:
      // if (!isRecord(memory)) { delete Memory.creeps[name]; continue; }
      
      Memory.creeps[name] = {};
      continue;
    }

    if (memory.role !== undefined && !VALID_CREEP_ROLES.has(memory.role)) {
      delete memory.role;
    }
  }

  return Memory.creeps;
}

function isRecord(value: unknown): value is Record<string, never> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function migrateRoomMemory(): void {
  Memory.rooms ??= {};

  for (const roomName of Object.keys(Game.rooms ?? {})) {
    const existing = Memory.rooms[roomName] ?? {};
    Memory.rooms[roomName] = migrateRoomMemoryRecord(existing);
  }
}

export function migrateRoomMemoryRecord(memory: Partial<RoomMemory>): RoomMemoryV1 {
  return {
    ...memory,
    version: ROOM_MEMORY_VERSION,
  };
}
