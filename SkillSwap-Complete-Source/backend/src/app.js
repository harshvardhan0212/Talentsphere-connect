import { fileURLToPath } from "node:url";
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
import aiRoutes from "./routes/aiRoutes.js";

const app = express();

app.disable("x-powered-by");

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      imgSrc: ["'self'", "https:", "data:", "blob:"],
      connectSrc: ["'self'", "https:", "wss:", "ws:"],
    },
  },
}));

app.use(
  cors({
    origin:
      process.env.CLIENT_URL || process.env.RENDER_EXTERNAL_URL ||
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

app.use(
  "/api/ai",
  aiRoutes
);
if (process.env.NODE_ENV === "production") {
  const dist = fileURLToPath(new URL("../../frontend/dist/", import.meta.url));
  app.use("/api", notFound);
  app.use(express.static(dist));
  app.get("/{*path}", (req, res, next) => {
    if (!req.accepts("html") || req.path.startsWith("/assets/")) return next();
    res.sendFile("index.html", { root: dist });
  });
}

// Error handlers
app.use(notFound);
app.use(errorHandler);

export default app;