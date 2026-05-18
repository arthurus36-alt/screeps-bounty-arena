import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";

describe("deploy-test-server script", () => {
  it("prepares a credential-free sandbox deploy bundle", () => {
    const output = execFileSync("node", ["scripts/deploy-test-server.mjs"], {
      encoding: "utf8",
      env: {
        ...process.env,
        SCREEPS_SERVER_URL: "http://deploy-user:deploy-pass@localhost:21025",
        SCREEPS_BRANCH: "agent-sandbox",
      },
    });

    expect(output).toContain("Prepared Screeps private/test-server deploy bundle");
    expect(output).toContain("branch: agent-sandbox");
    expect(output).toContain("server: http://localhost:21025");
    expect(output).not.toContain("deploy-user");
    expect(output).not.toContain("deploy-pass");
  });

  it("refuses non-dry-run mode without a token", () => {
    expect(() => {
      execFileSync("node", ["scripts/deploy-test-server.mjs"], {
        encoding: "utf8",
        env: {
          ...process.env,
          SCREEPS_DRY_RUN: "0",
        },
      });
    }).toThrowError("SCREEPS_TOKEN");
  });
});

describe("test-server-status script", () => {
  it("prints a real status reader report", () => {
    const output = execFileSync("node", ["scripts/test-server-status.mjs"], {
      encoding: "utf8",
      env: {
        ...process.env,
        SCREEPS_SERVER_URL: "http://status-user:status-pass@localhost:21025",
        SCREEPS_BRANCH: "agent-sandbox",
      },
    });

    expect(output).toContain("Screeps private/test-server");
    expect(output).toContain("server: http://localhost:21025");
    expect(output).toContain("branch: agent-sandbox");
    expect(output).not.toContain("status-user");
    expect(output).not.toContain("status-pass");
  });
});

describe("local-server-proof script", () => {
  it("generates a local-server proof block without leaking tokens", () => {
    const output = execFileSync("node", ["scripts/local-server-proof.mjs", "--markdown"], {
      encoding: "utf8",
      env: {
        ...process.env,
        SCREEPS_SERVER_URL: "http://localhost:21025",
        SCREEPS_BRANCH: "agent-sandbox",
        SCREEPS_TOKEN: "super-secret-token",
      },
    });

    expect(output).toContain("## Local Screeps private-server proof");
    expect(output).toContain("Server URL: http://localhost:21025");
    expect(output).toContain("Branch: agent-sandbox");
    expect(output).toContain("Token configured: yes (redacted)");
    expect(output).toContain("docker-compose.yml present");
    expect(output).not.toContain("super-secret-token");
  });

  it("redacts URL credentials from local-server proof output", () => {
    const output = execFileSync("node", ["scripts/local-server-proof.mjs", "--markdown"], {
      encoding: "utf8",
      env: {
        ...process.env,
        SCREEPS_SERVER_URL: "http://local-user:local-pass@localhost:21025",
        SCREEPS_BRANCH: "agent-sandbox",
        SCREEPS_TOKEN: "super-secret-token",
      },
    });

    expect(output).toContain("Server URL: http://localhost:21025");
    expect(output).not.toContain("local-user");
    expect(output).not.toContain("local-pass");
    expect(output).not.toContain("super-secret-token");
  });

  it("uses the local Compose env file when proof capture has one", () => {
    const envPath = "examples/local-screeps-server/.env";
    const oldEnv = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf8") : null;

    try {
      fs.writeFileSync(envPath, "SCREEPS_SERVER_URL=http://file-user:file-pass@127.0.0.1:21025\nSCREEPS_TOKEN=file-secret-token\n");

      const output = execFileSync("node", ["scripts/local-server-proof.mjs", "--markdown"], {
        encoding: "utf8",
        env: {
          ...process.env,
        },
      });

      expect(output).toContain("Server URL: http://127.0.0.1:21025");
      expect(output).not.toContain("file-user");
      expect(output).not.toContain("file-pass");
      expect(output).not.toContain("file-secret-token");
    } finally {
      if (oldEnv !== null) {
        fs.writeFileSync(envPath, oldEnv);
      } else if (fs.existsSync(envPath)) {
        fs.unlinkSync(envPath);
      }
    }
  });
});
