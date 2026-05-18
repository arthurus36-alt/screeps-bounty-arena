const fs = require('fs');
let code = fs.readFileSync('scripts/simulate.mjs', 'utf8');

if (!code.includes('events: []')) {
  code = code.replace(
    'failures: [],',
    'failures: [],\n    events: [],'
  );

  code = code.replace(
    'metrics: finalizeMetrics(metrics),',
    'metrics: finalizeMetrics(metrics),\n    breadcrumbs: room.events.slice(-10),'
  );

  code = code.replace(
    'room.creeps += 1;',
    'room.creeps += 1;\n      room.events.push({ tick, type: "spawn", cost: spawnCost, totalCreeps: room.creeps });'
  );

  code = code.replace(
    'room.energyCapacity += 50;',
    'room.energyCapacity += 50;\n      room.events.push({ tick, type: "capacity_increase", amount: 50, totalCapacity: room.energyCapacity });'
  );

  code = code.replace(
    'room.rcl += 1;\n      room.energyCapacity += 100;',
    'room.rcl += 1;\n      room.energyCapacity += 100;\n      room.events.push({ tick, type: "rcl_milestone", rcl: room.rcl, energyCapacity: room.energyCapacity });'
  );

  code = code.replace(
    'room.failures.push({\n        tick,\n        reason: "invalid colony state",\n        energy: room.energy,\n        creeps: room.creeps,\n      });',
    'room.failures.push({\n        tick,\n        reason: "invalid colony state",\n        energy: room.energy,\n        creeps: room.creeps,\n      });\n      room.events.push({ tick, type: "failure", reason: "invalid colony state" });'
  );

  code = code.replace(
    '  lines.push(``, `### Failures`);',
    '  lines.push(``, `### Breadcrumbs`);\n  if (result.breadcrumbs && result.breadcrumbs.length > 0) {\n    for (const bc of result.breadcrumbs) {\n      lines.push(`- Tick ${bc.tick} [${bc.type}]: ` + JSON.stringify(bc));\n    }\n  } else {\n    lines.push(`- None.`);\n  }\n  lines.push(``, `### Failures`);'
  );

  fs.writeFileSync('scripts/simulate.mjs', code);
}
