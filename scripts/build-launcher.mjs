import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

if (process.platform !== "win32") {
  console.error("Build Start Study Desk.exe on Windows.");
  process.exit(1);
}

const project = fileURLToPath(new URL("../", import.meta.url));
const windows = process.env.WINDIR || "C:\\Windows";
const compiler = ["Framework64", "Framework"]
  .map((name) => join(windows, "Microsoft.NET", name, "v4.0.30319", "csc.exe"))
  .find(existsSync);
if (!compiler) {
  console.error("The Windows .NET Framework compiler is required to build the launcher.");
  process.exit(1);
}

const outcome = spawnSync(compiler, [
  "/nologo", "/target:winexe", "/platform:anycpu", "/optimize+", "/warnaserror+",
  "/reference:System.Windows.Forms.dll", "/win32icon:assets\\study-desk.ico",
  "/out:Start Study Desk.exe", "scripts\\StartStudyDesk.cs",
], { cwd: project, stdio: "inherit", windowsHide: true });

if (outcome.error) console.error(outcome.error.message);
if (outcome.status !== 0) process.exit(outcome.status ?? 1);
console.log("Built Start Study Desk.exe.");
