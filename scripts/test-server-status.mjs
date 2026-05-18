#!/usr/bin/env node

import { parseArgs } from "node:util";
import http from "node:http";
import https from "node:https";
import { stripUrlUserInfo } from "./redact-url.mjs";

const { values } = parseArgs({
  options: {
    markdown: { type: "boolean", default: false },
    json: { type: "boolean", default: false },
  },
});

const rawUrl = process.env.SCREEPS_SERVER_URL || "http://127.0.0.1:21025";
const serverUrl = stripUrlUserInfo(rawUrl);
const branch = process.env.SCREEPS_BRANCH || "sandbox";
const token = process.env.SCREEPS_TOKEN;

async function checkServerStatus() {
  return new Promise((resolve) => {
    try {
      const url = new URL(`${rawUrl}/api/version`);
      const client = url.protocol === 'https:' ? https : http;
      
      const req = client.get(url, { timeout: 3000 }, (res) => {
        if (res.statusCode === 200) {
          let data = '';
          res.on('data', chunk => data += chunk);
          res.on('end', () => {
             try {
                 const parsed = JSON.parse(data);
                 resolve({ ok: true, version: parsed.server || "unknown", reached: true });
             } catch(e) {
                 resolve({ ok: false, error: "invalid JSON response", reached: true });
             }
          });
        } else {
          resolve({ ok: false, error: `HTTP ${res.statusCode}`, reached: true });
        }
      });
      
      req.on('error', (err) => resolve({ ok: false, error: err.message, reached: false }));
      req.on('timeout', () => { req.destroy(); resolve({ ok: false, error: "timeout", reached: false }); });
    } catch(e) {
      resolve({ ok: false, error: "Invalid URL", reached: false });
    }
  });
}

async function main() {
  const srvStatus = await checkServerStatus();
  
  const status = {
    environment: "local/private-server",
    serverUrl,
    branch,
    hasToken: Boolean(token),
    reachable: srvStatus.reached,
    version: srvStatus.version,
    error: srvStatus.error
  };

  if (values.json) {
    console.log(JSON.stringify(status, null, 2));
  } else if (values.markdown) {
    console.log(`### Screeps Local/Private Server Status\n`);
    console.log(`- **Server URL:** \`${serverUrl}\``);
    console.log(`- **Branch:** \`${branch}\``);
    console.log(`- **Token Configured:** \`${Boolean(token) ? 'Yes' : 'No'}\``);
    console.log(`- **Reachable:** \`${srvStatus.reached ? 'Yes' : 'No'}\``);
    if (srvStatus.version) console.log(`- **Server Version:** \`${srvStatus.version}\``);
    if (srvStatus.error) console.log(`- **Error:** \`${srvStatus.error}\``);
  } else {
    console.log("Screeps private/test-server real status reader");
    console.log(`server: ${serverUrl}`);
    console.log(`branch: ${branch}`);
    console.log(`token configured: ${Boolean(token) ? "yes" : "no"}`);
    console.log(`reachable: ${srvStatus.reached ? "yes" : "no"}`);
    if (srvStatus.version) console.log(`version: ${srvStatus.version}`);
    if (srvStatus.error) console.log(`error: ${srvStatus.error}`);
  }
}

main().catch(e => {
    console.error("Critical error:", e);
    process.exit(1);
});
