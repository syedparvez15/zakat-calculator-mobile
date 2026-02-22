import type { Express } from "express";
import type { Server } from "http";
import { api } from "@shared/routes";
import { z } from "zod";
import { registerChatRoutes } from "./replit_integrations/chat";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Register AI chat routes
  registerChatRoutes(app);

  app.post(api.calculator.calculate.path, async (req, res) => {
    try {
      const input = api.calculator.calculate.input.parse(req.body);
      
      const goldValue = input.goldGrams * input.goldPrice;
      const silverValue = input.silverGrams * input.silverPrice;

      const totalAssets =
        input.cash +
        input.bank +
        input.wallets +
        goldValue +
        silverValue +
        input.investments +
        input.otherInvestments +
        (input.isBusinessOwner ? input.businessCash + input.inventory + input.receivables : 0);

      const totalLiabilities =
        input.loans +
        input.creditCard +
        input.otherLiabilities;

      const netWealth = totalAssets - totalLiabilities;
      const nisab = input.silverPrice * 612.36;

      const isEligible = netWealth >= nisab;
      const zakatDue = isEligible ? netWealth * 0.025 : 0;

      res.status(200).json({
        totalAssets,
        totalLiabilities,
        netWealth,
        nisab,
        zakatDue,
        isEligible
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  return httpServer;
}
