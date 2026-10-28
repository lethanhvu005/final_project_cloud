import express from "express";
import cors from "cors";
import helmet from "helmet";
import { api } from "./routes/api.js";
import { AppError, errorHandler } from "./middlewares/errors.js";
export const app = express();
app.disable("x-powered-by");
app.use(helmet());
const origins = (process.env.CORS_ORIGINS || "http://localhost:5173")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
app.use(
  cors({
    origin(origin, done) {
      done(
        origin && !origins.includes(origin)
          ? new AppError(403, "Origin không được phép.")
          : null,
        true,
      );
    },
  }),
);
app.use(express.json({ limit: "32kb" }));
app.use("/api", api);
app.use((req, res) =>
  res
    .status(404)
    .json({ success: false, message: "Không tìm thấy đường dẫn API." }),
);
app.use(errorHandler);
