import { app } from "./app.js";
import { pool } from "./config/db.js";
if (!process.env.DATABASE_URL) {
  console.error("Thiếu DATABASE_URL. Hãy cấu hình backend/.env.");
  process.exit(1);
}
const port = Number(process.env.PORT || 4000);
const server = app.listen(port, "0.0.0.0", () =>
  console.log(`Library API đang chạy tại cổng ${port}.`),
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () =>
    server.close(async () => {
      await pool.end();
      process.exit(0);
    }),
  );
