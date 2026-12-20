import "dotenv/config";
import type { Server } from "node:http";
import { env } from "./config/env.js";
import { disconnectPrismaClient } from "./db/prisma.js";
import app from "./app.js";

const server: Server = app.listen(env.PORT, "0.0.0.0", () => {
  console.info(`RentGM API listening on port ${env.PORT}`);
});

let isShuttingDown = false;
const shutdown = (signal: NodeJS.Signals) => {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.info(`Received ${signal}; shutting down RentGM API`);

  const forceCloseTimer = setTimeout(() => {
    console.warn("Graceful shutdown timed out; closing active HTTP connections");
    server.closeAllConnections();
  }, 10_000);
  forceCloseTimer.unref();

  server.close((error) => {
    clearTimeout(forceCloseTimer);
    if (error) {
      console.error("Could not close the HTTP server cleanly", error);
      process.exitCode = 1;
    }

    void disconnectPrismaClient()
      .then(() => console.info("RentGM API shutdown complete"))
      .catch((disconnectError: unknown) => {
        console.error("Could not disconnect Prisma cleanly", disconnectError);
        process.exitCode = 1;
      });
  });
};

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
