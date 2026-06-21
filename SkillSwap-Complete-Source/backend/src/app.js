import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";

import { errorHandler, notFound } from "./middleware/errorMiddleware.js";

import authRoutes from "./routes/authRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import requestRoutes from "./routes/requestRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";

const app = express();

app.disable("x-powered-by");

app.use(helmet());

app.use(
  cors({
    origin:
      process.env.CLIENT_URL ||
      "http://localhost:5173",
    credentials: true,
  }),
);

app.use(
  express.json({
    limit: "10kb",
  }),
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "10kb",
  }),
);

if (
  process.env.NODE_ENV !== "test"
) {
  app.use(
    morgan(
      process.env.NODE_ENV ===
        "production"
        ? "combined"
        : "dev",
    ),
  );
}

app.get(
  "/api/health",
  (req, res) => {
    res.status(200).json({
      success: true,
      message:
        "SkillSwap API is healthy",
    });
  },
);

// Routes
app.use(
  "/api/auth",
  authRoutes,
);

app.use(
  "/api/profile",
  profileRoutes,
);

app.use(
  "/api/users",
  userRoutes,
);

app.use(
  "/api/requests",
  requestRoutes,
);

app.use(
  "/api/messages",
  messageRoutes,
);

app.use(
  "/api/notifications",
  notificationRoutes,
);

app.use(
  "/api/reviews",
  reviewRoutes
);
// Error handlers
app.use(notFound);
app.use(errorHandler);

export default app;