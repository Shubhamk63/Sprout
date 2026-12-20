import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";

process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const project = "sprout-ee882";
const windows = process.platform === "win32";
const nodeVersion = Number(process.versions.node.split(".")[0]);
if (nodeVersion < 22) {
  console.error(
    "Install Node.js 22 or 24 LTS from https://nodejs.org and reopen this launcher.",
  );
  process.exit(1);
}
const reminders = process.argv.includes("--reminders");
const dry = process.argv.includes("--check");
const files = reminders
  ? [
      "functions/index.js",
      "functions/package.json",
      "functions/package-lock.json",
      "functions/reminders.js",
    ]
  : ["dist/index.html", "dist/firebase-messaging-sw.js", "firestore.rules"];
for (const file of ["firebase.json", ".firebaserc", ...files])
  readFileSync(file);
if (JSON.parse(readFileSync(".firebaserc")).projects.default !== project)
  throw new Error("Project ID mismatch");
function run(cmd, ...args) {
  if (dry) {
    console.log(cmd, ...args);
    return;
  }
  const result = spawnSync(cmd, args, { stdio: "inherit", shell: windows });
  if (result.error || result.status !== 0) {
    console.error(
      "Stopped. Check the message above and sign in with the Google account that owns Sprout.",
    );
    process.exit(result.status || 1);
  }
}
function firebase(...args) {
  run("npx", "--yes", "firebase-tools@14.27.0", ...args);
}
if (reminders && !dry) {
  const line = createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  const reply = await line.question(
    "Scheduled push uses billable Firebase services. If Blaze is already enabled and you approve deployment, type YES to continue. ",
  );
  line.close();
  if (reply.trim() !== "YES") process.exit(0);
}
console.log("Sign in with the Google account that owns " + project + ".");
if (!process.env.CLOUD_SHELL) firebase("login");
if (reminders)
  run("npm", "ci", "--prefix", "functions", "--no-audit", "--no-fund");
firebase(
  "deploy",
  "--project",
  project,
  "--only",
  reminders ? "functions:dailyKitchenReminder" : "firestore:rules,hosting",
);
if (!dry && !reminders) {
  const base = "https://" + project + ".web.app";
  const entry = readFileSync("dist/index.html", "utf8").match(
    /src="([^"]+\.js)"/,
  )[1];
  const targets = ["/", entry, "/firebase-messaging-sw.js"];
  async function deployed(path) {
    const response = await fetch(base + path, {
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return false;
    const content = await response.text();
    return path === "/"
      ? content.includes(entry)
      : content === readFileSync("dist" + path, "utf8");
  }
  let verified = false;
  for (let attempt = 0; attempt < 4 && !verified; attempt++) {
    if (attempt) await new Promise((resolve) => setTimeout(resolve, 3000));
    verified = (
      await Promise.all(
        targets.map((path) => deployed(path).catch(() => false)),
      )
    ).every(Boolean);
  }
  if (!verified) {
    console.error(
      "Firebase completed deployment, but the live files could not be verified. Check " +
        base +
        " after propagation.",
    );
    process.exit(1);
  }
  console.log(
    "Verified the live homepage, application script and notification worker.",
  );
}
if (!dry)
  console.log(
    reminders
      ? "Daily push scheduled for 9 AM India time."
      : "Open https://sprout-ee882.web.app and choose Settings → Firebase account.",
  );
