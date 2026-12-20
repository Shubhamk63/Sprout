import { readFileSync, writeFileSync } from "node:fs";
import { firebaseConfig } from "./firebase-config.js";
const bundle = ["app", "messaging"]
  .map((name) =>
    readFileSync(
      "node_modules/firebase/firebase-" + name + "-compat.js",
      "utf8",
    ).replace(/^\/\/# sourceMappingURL=.*$/gm, ""),
  )
  .join("\n;\n");
writeFileSync(
  "public/firebase-messaging-sw.js",
  bundle +
    "\n;firebase.initializeApp(" +
    JSON.stringify(firebaseConfig) +
    ");\nfirebase.messaging();\n",
);
