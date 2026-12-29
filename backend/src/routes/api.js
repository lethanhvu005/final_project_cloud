import { Router } from "express";
import { pool } from "../config/db.js";
import { catalogController, borrowController } from "../controllers/library.js";
export const api = Router();
api.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ success: true, data: { status: "ok", database: "connected" } });
  } catch {
    res
      .status(503)
      .json({ success: false, message: "Could not connect to PostgreSQL." });
  }
});
for (const resource of ["books", "readers"]) {
  const controller = catalogController(resource);
  api.get(`/${resource}`, controller.list);
  api.get(`/${resource}/search`, controller.list);
  api.get(`/${resource}/:id`, controller.get);
  api.post(`/${resource}`, controller.create);
  api.put(`/${resource}/:id`, controller.update);
  api.delete(`/${resource}/:id`, controller.remove);
}
api.get("/borrows", borrowController.list);
api.post("/borrows", borrowController.create);
api.patch("/borrows/:id/return", borrowController.return);
api.get("/dashboard/stats", borrowController.dashboard);
