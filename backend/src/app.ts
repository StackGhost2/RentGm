import express from "express";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFound } from "./middleware/notFound.js";
import { propertiesRoutes } from "./modules/properties/properties.routes.js";

const app = express();

app.use(helmet());
app.use(pinoHttp());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.use("/api/properties", propertiesRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
