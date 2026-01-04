import { z } from "zod";

export const nominationSchema = z.object({
  colleague_name: z.string().min(1, "Naam is verplicht"),
  company_name: z.string().optional(),
  company_public: z.boolean().optional(),
  department: z.string().optional(),
  month: z
    .string()
    .regex(/^\d{4}-\d{2}$/, "Maandformaat moet YYYY-MM zijn"),
  title: z.string().max(80, "Max 80 tekens").optional(),
  story: z.string().min(20, "Minimaal 20 tekens").max(1000, "Max 1000 tekens"),
  submitter_name: z.string().optional(),
  submitter_public: z.boolean().optional(),
  submitter_email: z.string().email("Ongeldig e-mailadres"),
  consent: z.boolean().refine((v) => v === true, "Toestemming is verplicht"),
  honeypot: z.string().optional(),
});

export const reportSchema = z.object({
  nomination_id: z.string().uuid(),
  reason: z.string().min(3, "Reden is verplicht"),
  details: z.string().optional(),
  reporter_email: z.string().email().optional(),
});

export const removalRequestSchema = z.object({
  nomination_id: z.string().uuid().optional(),
  requester_email: z.string().email("Ongeldig e-mailadres"),
  details: z.string().min(10, "Geef minimaal 10 tekens op"),
});
