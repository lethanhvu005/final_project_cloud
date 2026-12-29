import { z } from "zod";
z.config(z.locales.en());
const text = (max) =>
  z
    .string()
    .trim()
    .min(1, "This field is required.")
    .max(max, `Enter no more than ${max} characters.`);
const optionalText = (max) =>
  z
    .union([z.string().trim().max(max), z.null()])
    .optional()
    .transform((v) => v || null);
const date = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use the YYYY-MM-DD date format.")
  .refine(
    (v) =>
      !Number.isNaN(Date.parse(v)) &&
      new Date(v).toISOString().slice(0, 10) === v,
    "Enter a valid date.",
  );
export const idSchema = z
  .union([z.number(), z.string().regex(/^[1-9]\d*$/)])
  .pipe(z.coerce.number().int().min(1).max(2147483647));
export const bookSchema = z
  .object({
    title: text(200),
    author: text(150),
    category: optionalText(100),
    isbn: optionalText(20),
    quantity: z.number().int().min(0).max(1000000),
    cover_url: optionalText(500).refine(
      (v) => !v || /^(https?:\/\/\S+|\/[\w./-]+)$/i.test(v),
      "The cover URL must start with http://, https:// or /.",
    ),
  })
  .strict();
export const readerSchema = z
  .object({
    full_name: text(150),
    email: z
      .union([z.email().max(150), z.literal(""), z.null()])
      .optional()
      .transform((v) => (v ? v.toLowerCase() : null)),
    phone: optionalText(20).refine(
      (v) => !v || /^[+\d\s().-]{7,20}$/.test(v),
      "Enter a valid phone number.",
    ),
  })
  .strict();
export const borrowSchema = z
  .object({
    book_id: idSchema,
    reader_id: idSchema,
    borrow_date: date,
    due_date: date,
  })
  .strict()
  .refine((v) => v.due_date >= v.borrow_date, {
    message: "The due date cannot be earlier than the checkout date.",
    path: ["due_date"],
  });
export const returnSchema = z.object({ return_date: date.optional() }).strict();
export const listSchema = z
  .object({
    q: z.string().trim().max(200).default(""),
    category: z.string().trim().max(100).default(""),
    availability: z.enum(["ALL", "AVAILABLE", "EMPTY"]).default("ALL"),
    sort: z.enum(["newest", "name", "stock"]).default("newest"),
    page: z.coerce.number().int().min(1).max(100000).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    status: z.enum(["ALL", "BORROWED", "RETURNED", "OVERDUE"]).default("ALL"),
  })
  .strict();
export const parseList = (query) => {
  const value = listSchema.parse(query);
  return { ...value, offset: (value.page - 1) * value.limit };
};
