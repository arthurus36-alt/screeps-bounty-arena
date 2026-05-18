const fs = require('fs');
let code = fs.readFileSync('test/simulation.test.ts', 'utf8');

if (!code.includes('expect(result.breadcrumbs).toBeDefined();')) {
  code = code.replace(
    'const result = runOfflineSimulation({ ticks: 10, spawnConfig: "aggressive", seed: "test" });\n    expect(result.ok).toBe(true);',
    'const result = runOfflineSimulation({ ticks: 10, spawnConfig: "aggressive", seed: "test" });\n    expect(result.ok).toBe(true);\n    expect(result.breadcrumbs).toBeDefined();'
  );

  code = code.replace(
    'it("flags failures when required RCL is not met", () => {',
    'it("exposes breadcrumbs correctly in failure state", () => {\n    const result = runOfflineSimulation({\n      ticks: 100,\n      spawnConfig: "aggressive",\n      gates: { requireRcl: 8, maxFailures: 0 }\n    });\n    expect(result.breadcrumbs).toBeDefined();\n    expect(Array.isArray(result.breadcrumbs)).toBe(true);\n    const md = formatMarkdownReport(result);\n    expect(md).toContain("### Breadcrumbs");\n  });\n\n  it("flags failures when required RCL is not met", () => {'
  );

  fs.writeFileSync('test/simulation.test.ts', code);
}
