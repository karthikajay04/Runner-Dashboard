import { z } from "zod";

// Raw CSV Row Schema (as it comes from papaparse)
export const RawCsvRowSchema = z.object({
  date: z.string({ required_error: "Date is required" }).trim().min(1, "Date cannot be empty"),
  person: z.string({ required_error: "Person is required" }).trim().min(1, "Person cannot be empty"),
  "miles run": z.string({ required_error: "Miles Run is required" }).trim().or(z.number()), // Papaparse might infer numbers, but we'll accept string and coerce
});

// Parsed & Validated Data Schema
export const RunnerDataSchema = z.object({
  id: z.string(), // We'll generate a unique ID
  date: z.string(), // YYYY-MM-DD
  person: z.string(),
  miles: z.number().positive("Miles must be a positive number"),
});

export type RawCsvRow = z.infer<typeof RawCsvRowSchema>;
export type RunnerData = z.infer<typeof RunnerDataSchema>;

export const CsvFileSchema = z.array(RawCsvRowSchema);
