import type { RequestHandler } from "express";
import { getPrismaClient } from "../../db/prisma.js";

export const liveness: RequestHandler = (_request, response) => {
  response.json({ status: "ok" });
};

export const readiness: RequestHandler = async (request, response) => {
  try {
    await getPrismaClient().$queryRaw`SELECT 1`;
    response.json({ status: "ok", dependencies: { database: "ok" } });
  } catch (error) {
    request.log.error({ err: error }, "Readiness check failed");
    response.status(503).json({
      status: "unavailable",
      dependencies: { database: "unavailable" },
    });
  }
};
