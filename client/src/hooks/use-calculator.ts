import { useMutation } from "@tanstack/react-query";
import { type CalculationRequest, type CalculationResponse } from "@shared/schema";

export function useCalculateZakat() {
  return useMutation({
    mutationFn: async (data: CalculationRequest): Promise<CalculationResponse> => {
      const res = await fetch("/api/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to calculate Zakat");
      }
      
      return res.json();
    },
  });
}
