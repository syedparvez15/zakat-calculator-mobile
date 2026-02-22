import { z } from "zod";
export * from "./models/chat";

export const calculationRequestSchema = z.object({
  currency: z.string().default("INR"),
  cash: z.number().default(0),
  bank: z.number().default(0),
  wallets: z.number().default(0),
  goldGrams: z.number().default(0),
  goldPrice: z.number().default(0),
  silverGrams: z.number().default(0),
  silverPrice: z.number().default(0),
  investments: z.number().default(0),
  otherInvestments: z.number().default(0),
  isBusinessOwner: z.boolean().default(false),
  businessCash: z.number().default(0),
  inventory: z.number().default(0),
  receivables: z.number().default(0),
  loans: z.number().default(0),
  creditCard: z.number().default(0),
  otherLiabilities: z.number().default(0),
});

export const calculationResponseSchema = z.object({
  totalAssets: z.number(),
  totalLiabilities: z.number(),
  netWealth: z.number(),
  nisab: z.number(),
  zakatDue: z.number(),
  isEligible: z.boolean(),
});

export type CalculationRequest = z.infer<typeof calculationRequestSchema>;
export type CalculationResponse = z.infer<typeof calculationResponseSchema>;
