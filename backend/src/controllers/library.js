import * as catalog from "../services/catalog.js";
import * as borrows from "../services/borrows.js";
import {
  bookSchema,
  readerSchema,
  borrowSchema,
  returnSchema,
  idSchema,
  parseList,
} from "../middlewares/validation.js";
const ok = (res, data, status = 200) =>
  res.status(status).json({ success: true, data });
export function catalogController(resource) {
  const schema = resource === "books" ? bookSchema : readerSchema;
  return {
    list: async (req, res) =>
      res.json({
        success: true,
        ...(await catalog.list(resource, parseList(req.query))),
      }),
    get: async (req, res) =>
      ok(res, await catalog.get(resource, idSchema.parse(req.params.id))),
    create: async (req, res) =>
      ok(res, await catalog.create(resource, schema.parse(req.body)), 201),
    update: async (req, res) =>
      ok(
        res,
        await catalog.update(
          resource,
          idSchema.parse(req.params.id),
          schema.parse(req.body),
        ),
      ),
    remove: async (req, res) =>
      ok(res, await catalog.remove(resource, idSchema.parse(req.params.id))),
  };
}
export const borrowController = {
  list: async (req, res) =>
    res.json({ success: true, ...(await borrows.list(parseList(req.query))) }),
  create: async (req, res) =>
    ok(res, await borrows.borrow(borrowSchema.parse(req.body)), 201),
  return: async (req, res) =>
    ok(
      res,
      await borrows.returnBook(
        idSchema.parse(req.params.id),
        returnSchema.parse(req.body ?? {}),
      ),
    ),
  dashboard: async (req, res) => ok(res, await borrows.dashboard()),
};
