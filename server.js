/**
 * Entry file for Hostinger, which starts a Node file rather than `npm start`.
 * Run `npm run build` first.
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { startProdServer } from "vinext/server/prod-server";

const root = path.dirname(fileURLToPath(import.meta.url));

await startProdServer({
  port: Number.parseInt(process.env.PORT ?? "3000", 10),
  host: "0.0.0.0",
  outDir: path.join(root, "dist"),
});
