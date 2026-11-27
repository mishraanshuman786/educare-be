
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env";
import { router } from "./routes";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";


export const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
  })
);

// Body parsers
app.use(express.json({limit:"1mb"}));
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1", router);


app.use(notFoundHandler);
app.use(errorHandler);

export default app;
