import { z } from "zod";

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((s) => !Number.isNaN(Date.parse(s)), "invalid date");

// What the model may return. Every field is nullable: "not found" is always allowed,
// and the person confirms or fixes each value before anything uses it.
export const ExtractedSchema = z.object({
  bank: z.string().max(80).nullable(),
  accountLast4: z.string().regex(/^\d{4}$/).nullable(),
  balance: z.number().nonnegative().max(1e10).nullable(),
  disputedAmount: z.number().nonnegative().max(1e10).nullable(),
  freezeDate: isoDate.nullable(),
  documentsSeen: z.array(z.enum(["bank_message", "complaint", "payment_proof", "other"])).max(8),
  unreadable: z.boolean(),
});

export type Extracted = z.infer<typeof ExtractedSchema>;

export type UploadFile = { mime: string; data: string }; // data = base64, no prefix

export const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp", "application/pdf"] as const;
export const MAX_FILES = 4;
export const MAX_FILE_BYTES = 6 * 1024 * 1024; // decoded
export const MAX_TOTAL_BYTES = 12 * 1024 * 1024;

// Gemini response schema (OpenAPI subset) mirroring ExtractedSchema.
export const GEMINI_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    bank: { type: "string", nullable: true },
    accountLast4: { type: "string", nullable: true },
    balance: { type: "number", nullable: true },
    disputedAmount: { type: "number", nullable: true },
    freezeDate: { type: "string", nullable: true },
    documentsSeen: {
      type: "array",
      items: { type: "string", enum: ["bank_message", "complaint", "payment_proof", "other"] },
    },
    unreadable: { type: "boolean" },
  },
  required: [
    "bank",
    "accountLast4",
    "balance",
    "disputedAmount",
    "freezeDate",
    "documentsSeen",
    "unreadable",
  ],
};
