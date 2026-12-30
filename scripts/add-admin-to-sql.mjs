/**
 * Adds an admin login to the SQL file that gets imported in phpMyAdmin.
 * Asks for the password without showing it; only its hash is written.
 *
 *   node scripts/add-admin-to-sql.mjs ~/spv-backups/…/spv-mysql-import.sql
 */
import { appendFile, access } from "node:fs/promises";
import { pbkdf2Sync, randomBytes, randomUUID } from "node:crypto";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";

const file = process.argv[2];
if (!file) {
  console.error("Give the path of the .sql file.");
  process.exit(1);
}
await access(file);

let muted = false;
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!muted) process.stdout.write(chunk);
    done();
  },
});
const rl = createInterface({ input: process.stdin, output, terminal: true });
const ask = (question, hidden = false) =>
  new Promise((resolve) => {
    muted = false;
    rl.question(question, (answer) => {
      if (hidden) process.stdout.write("\n");
      resolve(answer);
    });
    muted = hidden;
  });

const email = (await ask("Admin email: ")).trim().toLowerCase();
const password = await ask("Password (hidden): ", true);
const again = await ask("Password again: ", true);
rl.close();

if (!/^[^\s@'\\]+@[^\s@'\\]+\.[^\s@'\\]+$/.test(email)) {
  console.error("That does not look like an email address.");
  process.exit(1);
}
if (password !== again || password.length < 8) {
  console.error("Passwords must match and have at least 8 characters.");
  process.exit(1);
}

// Same format as app/lib/auth.ts.
const salt = randomBytes(16);
const hash = pbkdf2Sync(password, salt, 210_000, 32, "sha256");
const stored = `pbkdf2$210000$${salt.toString("base64")}$${hash.toString("base64")}`;

await appendFile(
  file,
  `\nINSERT INTO \`admin_users\` (\`id\`, \`email\`, \`password_hash\`, \`name\`, \`created_at\`)
VALUES ('${randomUUID()}', '${email}', '${stored}', 'Admin', UTC_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE \`password_hash\` = VALUES(\`password_hash\`);\n`,
);
console.log(`Added ${email}. Import the .sql file in phpMyAdmin.`);
