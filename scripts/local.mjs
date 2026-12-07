import { randomBytes } from "node:crypto";
import { spawn } from "node:child_process";

const mode = process.argv[2] === "start" ? "start" : "dev";
const child = spawn(process.execPath, [
  "node_modules/next/dist/bin/next", mode, "--hostname", "127.0.0.1", "--port", "3000",
], {
  stdio: "inherit",
  env: {
    ...process.env,
    DATABASE_URL: "",
    LOCAL_DATABASE: "1",
    LOCAL_ADMIN: "1",
    SESSION_SECRET: randomBytes(32).toString("hex"),
  },
});
child.on("exit", (code) => { process.exitCode = code ?? 1; });
