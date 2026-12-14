import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
const pass = '2e0a4e4276256f5f0d44a6a2de98d685:5aae6cc36fccb6cdb4b485e4efe38d2cd53a28b96af641665319abe60e5a722e';
writeFileSync(
  ".env.local",
  "ADMIN_PASSWORD_HASH=" +
    pass +
    "\nSESSION_SECRET=" +
    randomBytes(32).toString("hex") +
    "\n",
  { flag: "wx", mode: 0o600 },
);
console.log("Admin password configured.");
