import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

function findPythonCommand() {
  const candidates =
    process.platform === "win32"
      ? [
          { cmd: "python", prefix: [] },
          { cmd: "py", prefix: ["-3"] },
          { cmd: "python3", prefix: [] },
        ]
      : [
          { cmd: "python3", prefix: [] },
          { cmd: "python", prefix: [] },
        ];

  for (const candidate of candidates) {
    const res = spawnSync(candidate.cmd, [...candidate.prefix, "--version"], {
      stdio: "pipe",
      encoding: "utf-8",
    });
    if (res.status === 0) {
      const versionText = `${res.stdout || ""}${res.stderr || ""}`.trim();
      const match = versionText.match(/Python\s+(\d+)\.(\d+)/i);
      if (!match || Number(match[1]) >= 3) {
        return candidate;
      }
    }
  }
  return null;
}

if (!fs.existsSync(path.join(rootDir, "node_modules", "vite"))) {
  console.log("[agrovision] node_modules not found. Running npm install...");
  const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";
  const install = spawnSync(npmCmd, ["install"], {
    cwd: rootDir,
    stdio: "inherit",
  });
  if (install.status !== 0) {
    process.exit(install.status ?? 1);
  }
}

const py = findPythonCommand();
if (!py) {
  console.error(
    "[agrovision] Python 3.11+ was not found on PATH. Install Python 3 or run 'npm run build && npm start' to use the Node server."
  );
  process.exit(1);
}

const args = [...py.prefix, path.join(rootDir, "server.py"), ...process.argv.slice(2)];
const child = spawn(py.cmd, args, {
  cwd: rootDir,
  stdio: "inherit",
});

for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, () => {
    if (!child.killed) {
      child.kill(sig);
    }
  });
}

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
