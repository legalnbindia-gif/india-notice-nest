import { z } from "zod";

import { subcategoriesForCategory } from "./notice-taxonomy";
import { CATEGORIES, INDIAN_STATES, PUBLISHER_TYPES } from "./notices";

const categorySlugs = CATEGORIES.map((c) => c.slug) as [string, ...string[]];
const publisherTypes = Object.keys(PUBLISHER_TYPES) as [string, ...string[]];

export const OBJECTION_OPTIONS = ["0", "7", "14", "15", "21", "30"] as const;
export const CUSTOM_OBJECTION_DAYS = "custom";

export const CUSTOM_CATEGORY = "__other";

export const categoryStepSchema = z
  .object({
    category: z.string().trim().min(1, "Choose a category"),
    customCategory: z.string().trim().max(80, "Must be under 80 characters").optional().default(""),
  })
  .superRefine((v, ctx) => {
    if (v.category === CUSTOM_CATEGORY) {
      if (v.customCategory.length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["customCategory"],
          message: "Describe the notice type in at least 3 characters",
        });
      }
      return;
    }
    if (!(categorySlugs as readonly string[]).includes(v.category)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["category"],
        message: "Choose a category",
      });
    }
  });

export const subcategoryStepSchema = z
  .object({
    category: z.string().trim().min(1),
    subcategory: z.string().trim().max(120, "Subcategory must be under 120 characters"),
    customSubcategory: z
      .string()
      .trim()
      .max(120, "Subcategory must be under 120 characters")
      .optional()
      .default(""),
  })
  .superRefine((v, ctx) => {
    if (v.category === CUSTOM_CATEGORY) return;
    if (!v.subcategory) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["subcategory"],
        message: "Choose a subcategory",
      });
      return;
    }
    if (!subcategoriesForCategory(v.category).includes(v.subcategory)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["subcategory"],
        message: "Choose a subcategory from the list",
      });
      return;
    }
    if (v.subcategory.startsWith("Other") && v.customSubcategory.length < 3) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["customSubcategory"],
        message: "Describe your subcategory in at least 3 characters",
      });
    }
  });

export const detailsStepSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(10, "Title must be at least 10 characters")
      .max(150, "Title must be under 150 characters"),
    city: z
      .string()
      .trim()
      .min(2, "Enter a city or town")
      .max(60, "City must be under 60 characters"),
    state: z.enum(INDIAN_STATES as unknown as [string, ...string[]], {
      errorMap: () => ({ message: "Choose a state" }),
    }),
    body: z
      .string()
      .trim()
      .min(80, "The notice text must be at least 80 characters")
      .max(5000, "The notice text must be under 5,000 characters"),
    objectionDays: z.string().trim().min(1, "Choose the objection period"),
    customObjectionDays: z.string().trim().optional().default(""),
  })
  .superRefine((v, ctx) => {
    if (v.objectionDays === CUSTOM_OBJECTION_DAYS) {
      const days = v.customObjectionDays;
      if (!/^\d+$/.test(days) || Number(days) < 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["customObjectionDays"],
          message: "Enter a whole number of days (at least 1)",
        });
      }
      return;
    }
    if (!(OBJECTION_OPTIONS as readonly string[]).includes(v.objectionDays)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["objectionDays"],
        message: "Choose the objection period",
      });
    }
  });

export const publisherStepSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Enter your full name")
      .max(100, "Name must be under 100 characters"),
    type: z.enum(publisherTypes, { errorMap: () => ({ message: "Choose who is publishing" }) }),
    registration: z.string().trim().max(50, "Must be under 50 characters"),
    email: z.string().trim().email("Enter a valid email address").max(255),
    phone: z
      .string()
      .trim()
      .transform((v) => v.replace(/[\s-]/g, "").replace(/^(\+91|0)/, ""))
      .refine((v) => /^[6-9]\d{9}$/.test(v), "Enter a valid 10-digit Indian mobile number"),
  })
  .superRefine((v, ctx) => {
    if ((v.type === "advocate" || v.type === "company") && v.registration.length < 3) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["registration"],
        message:
          v.type === "advocate"
            ? "Enter your Bar Council enrolment number"
            : "Enter your company CIN or LLPIN",
      });
    }
  });

export const declarationSchema = z.object({
  immutableAcknowledged: z.literal(true, {
    errorMap: () => ({ message: "Confirm that published notices cannot be edited" }),
  }),
  declaration: z.literal(true, {
    errorMap: () => ({ message: "Please confirm the declaration to continue" }),
  }),
});

export type FieldErrors = Record<string, string>;

export function collectErrors(result: z.SafeParseReturnType<unknown, unknown>): FieldErrors {
  if (result.success) return {};
  const out: FieldErrors = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
