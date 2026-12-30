/**
 * Entry file for Hostinger, which starts a Node file rather than `npm start`.
 * Run `npm run build` first.
 *
 * Hostinger loads this file with require(), so it must not use top-level await.
 */
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));

import("vinext/server/prod-server")
  .then(({ startProdServer }) =>
    startProdServer({
      port: Number.parseInt(process.env.PORT ?? "3000", 10),
      host: "0.0.0.0",
      outDir: path.join(root, "dist"),
    }),
  )
  .catch((error) => {
    console.error("Server failed to start", error);
    process.exit(1);
  });
