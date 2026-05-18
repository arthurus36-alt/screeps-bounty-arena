const fs = require('fs');
let code = fs.readFileSync('src/roles/hauler.ts', 'utf8');

code = code.replace(
  'function isEnergySink(structure: Structure): structure is StructureSpawn | StructureExtension {',
  'function isEnergySink(structure: Structure): structure is StructureSpawn | StructureExtension | StructureTower {'
);

code = code.replace(
  'return structure.structureType === STRUCTURE_SPAWN || structure.structureType === STRUCTURE_EXTENSION;',
  'return structure.structureType === STRUCTURE_SPAWN || structure.structureType === STRUCTURE_EXTENSION || structure.structureType === STRUCTURE_TOWER;'
);

code = code.replace(
  'export function chooseEnergyDeliveryTarget(creep: Creep): StructureSpawn | StructureExtension | undefined {',
  'export function chooseEnergyDeliveryTarget(creep: Creep): StructureSpawn | StructureExtension | StructureTower | undefined {'
);

fs.writeFileSync('src/roles/hauler.ts', code);
