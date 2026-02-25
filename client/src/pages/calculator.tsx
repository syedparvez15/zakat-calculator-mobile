import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { z } from "zod";
import {
  Wallet,
  Coins,
  TrendingUp,
  Building2,
  CreditCard,
  ArrowRight,
  ArrowLeft,
  Printer,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import {
  calculationRequestSchema,
  type CalculationResponse,
} from "@shared/schema";
import { useCalculateZakat } from "@/hooks/use-calculator";
import { formatCurrency, CURRENCIES } from "@/lib/currency";
import { Layout } from "@/components/layout";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

// Client-side schema that coerces strings to numbers
const formSchema = calculationRequestSchema.extend({
  cash: z.coerce.number().min(0).default(0),
  bank: z.coerce.number().min(0).default(0),
  wallets: z.coerce.number().min(0).default(0),
  goldGrams: z.coerce.number().min(0).default(0),
  goldPrice: z.coerce.number().min(0).default(0),
  silverGrams: z.coerce.number().min(0).default(0),
  silverPrice: z.coerce.number().min(0).default(0),
  investments: z.coerce.number().min(0).default(0),
  otherInvestments: z.coerce.number().min(0).default(0),
  businessCash: z.coerce.number().min(0).default(0),
  inventory: z.coerce.number().min(0).default(0),
  receivables: z.coerce.number().min(0).default(0),
  loans: z.coerce.number().min(0).default(0),
  creditCard: z.coerce.number().min(0).default(0),
  otherLiabilities: z.coerce.number().min(0).default(0),
});

type FormData = z.infer<typeof formSchema>;

const STEPS = [
  { id: 1, title: "Cash & Bank", icon: Wallet },
  { id: 2, title: "Gold & Silver", icon: Coins },
  { id: 3, title: "Investments & Business", icon: TrendingUp },
  { id: 4, title: "Liabilities", icon: CreditCard },
];

export default function CalculatorPage() {
  const [currency, setCurrency] = useState("INR");
  const [currentStep, setCurrentStep] = useState(1);
  const [result, setResult] = useState<CalculationResponse | null>(null);

  const calculateMutation = useCalculateZakat();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      currency: "INR",
      cash: 0,
      bank: 0,
      wallets: 0,
      goldGrams: 0,
      goldPrice: 0,
      silverGrams: 0,
      silverPrice: 0,
      investments: 0,
      otherInvestments: 0,
      isBusinessOwner: false,
      businessCash: 0,
      inventory: 0,
      receivables: 0,
      loans: 0,
      creditCard: 0,
      otherLiabilities: 0,
    },
    mode: "onChange",
  });

  const {
    register,
    watch,
    handleSubmit,
    setValue,
    formState: { errors },
  } = form;
  const isBusinessOwner = watch("isBusinessOwner");

  const handleNext = async () => {
    // Basic validation trigger for current step could go here
    if (currentStep < STEPS.length) {
      setCurrentStep((curr) => curr + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((curr) => curr - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const onSubmit = async (data: FormData) => {
    console.log("FORM SUBMITTED");
    // If not on last step (Liabilities), just go to next step
    if (currentStep < STEPS.length) {
      setCurrentStep((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    // Only calculate AFTER liabilities step
    try {
      const requestData = { ...data, currency };
      const response = await calculateMutation.mutateAsync(requestData);
      setResult(response);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      console.error(e);
    }
  };

  const handleReset = () => {
    form.reset();
    setResult(null);
    setCurrentStep(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Helper to render input field
  const NumberInput = ({
    name,
    label,
    description,
    icon: Icon,
    adornment,
  }: any) => (
    <div className="space-y-2">
      <Label
        htmlFor={name}
        className="text-base font-semibold flex items-center gap-2"
      >
        {Icon && <Icon className="w-4 h-4 text-secondary" />}
        {label}
      </Label>
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
      <div className="relative">
        {adornment && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span className="text-muted-foreground">{adornment}</span>
          </div>
        )}
        <Input
          type="number"
          id={name}
          min="0"
          step="any"
          className={`h-12 text-lg transition-all focus:ring-secondary ${adornment ? "pl-8" : ""}`}
          onFocus={(e) => {
            // Auto-select text on focus so user doesn't have to delete the '0' manually
            e.target.select();
          }}
          {...register(name)}
        />
      </div>
      {errors[name as keyof FormData] && (
        <p className="text-sm text-destructive mt-1">
          {(errors[name as keyof FormData] as any).message}
        </p>
      )}
    </div>
  );

  if (result) {
    return (
      <Layout currency={currency} setCurrency={setCurrency}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl mx-auto space-y-8"
        >
          <div className="text-center space-y-4">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
              {result.isEligible ? (
                <CheckCircle2 className="w-10 h-10 text-primary" />
              ) : (
                <AlertCircle className="w-10 h-10 text-muted-foreground" />
              )}
            </div>
            <h2 className="text-3xl font-serif font-bold text-foreground">
              Calculation Complete
            </h2>
            <p className="text-lg text-muted-foreground">
              Based on the values provided, here is your Zakat summary.
            </p>
          </div>

          <Card className="glass-card overflow-hidden">
            <div
              className={`p-6 text-center text-primary-foreground ${result.isEligible ? "bg-primary" : "bg-muted-foreground"}`}
            >
              <h3 className="text-xl font-medium mb-2">Total Zakat Due</h3>
              <p className="text-5xl font-bold tracking-tight">
                {formatCurrency(result.zakatDue, currency)}
              </p>
              <p className="mt-4 font-medium opacity-90">
                {result.isEligible
                  ? "Zakat is obligatory upon you."
                  : "You are below the Nisab threshold. Zakat is not obligatory."}
              </p>
            </div>

            <CardContent className="p-0">
              <div className="divide-y divide-border">
                <div className="p-6 flex justify-between items-center hover:bg-muted/30 transition-colors">
                  <span className="text-muted-foreground font-medium">
                    Total Zakatable Assets
                  </span>
                  <span className="font-semibold text-lg">
                    {formatCurrency(result.totalAssets, currency)}
                  </span>
                </div>
                <div className="p-6 flex justify-between items-center hover:bg-muted/30 transition-colors">
                  <span className="text-muted-foreground font-medium">
                    Total Liabilities
                  </span>
                  <span className="font-semibold text-lg text-destructive">
                    -{formatCurrency(result.totalLiabilities, currency)}
                  </span>
                </div>
                <div className="p-6 flex justify-between items-center hover:bg-muted/30 transition-colors">
                  <span className="text-muted-foreground font-medium">
                    Net Wealth
                  </span>
                  <span className="font-bold text-xl">
                    {formatCurrency(result.netWealth, currency)}
                  </span>
                </div>
                <div className="p-6 flex justify-between items-center bg-primary/5">
                  <span className="text-primary font-medium">
                    Nisab Threshold (Silver)
                  </span>
                  <span className="font-semibold text-lg">
                    {formatCurrency(result.nisab, currency)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8 print:hidden">
            <Button
              size="lg"
              variant="outline"
              onClick={handleReset}
              className="h-14 px-8 text-lg"
            >
              Recalculate
            </Button>
            <Button
              size="lg"
              onClick={() => window.print()}
              className="h-14 px-8 text-lg bg-secondary text-secondary-foreground hover:bg-secondary/90"
            >
              <Printer className="w-5 h-5 mr-2" />
              Print Result
            </Button>
          </div>
        </motion.div>
      </Layout>
    );
  }

  // Get current currency symbol for adornments
  const symbol =
    CURRENCIES.find((c) => c.code === currency)?.symbol || currency;

  return (
    <Layout currency={currency} setCurrency={setCurrency}>
      <div className="max-w-3xl mx-auto mb-12">
        <div className="text-center space-y-4 mb-12">
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-foreground">
            Calculate Your Zakat
          </h2>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Fill in your assets and liabilities. We will determine your Nisab
            and calculate your required Zakat accurately.
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-12">
          <div className="flex justify-between mb-4">
            {STEPS.map((step) => {
              const isActive = step.id === currentStep;
              const isPast = step.id < currentStep;
              const Icon = step.icon;
              return (
                <div key={step.id} className="flex flex-col items-center gap-2">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${
                      isActive
                        ? "border-secondary bg-secondary/10 text-secondary"
                        : isPast
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-muted bg-card text-muted-foreground"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-xs font-medium hidden sm:block ${isActive ? "text-foreground" : "text-muted-foreground"}`}
                  >
                    {step.title}
                  </span>
                </div>
              );
            })}
          </div>
          <Progress
            value={(currentStep / STEPS.length) * 100}
            className="h-2 bg-muted"
          >
            <div
              className="h-full bg-secondary transition-all duration-500 ease-in-out"
              style={{ width: `${(currentStep / STEPS.length) * 100}%` }}
            />
          </Progress>
        </div>

        {/* Form Container */}
        <Card className="glass-card shadow-lg border-primary/10">
          <CardContent className="p-6 sm:p-8">
            <form onSubmit={handleSubmit(onSubmit)}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep}
                  initial={{ x: 20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -20, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* STEP 1: CASH & BANK */}
                  {currentStep === 1 && (
                    <div className="space-y-6">
                      <div className="border-b pb-4 mb-6">
                        <h3 className="text-2xl font-serif font-bold text-primary flex items-center gap-2">
                          <Wallet className="w-6 h-6" />
                          Cash & Bank
                        </h3>
                        <p className="text-muted-foreground mt-1">
                          Include all liquid cash and money in bank accounts.
                        </p>
                      </div>

                      <div className="grid gap-6 sm:grid-cols-2">
                        <NumberInput
                          name="cash"
                          label="Cash in Hand"
                          adornment={symbol}
                        />
                        <NumberInput
                          name="bank"
                          label="Bank Balance"
                          adornment={symbol}
                          description="Savings and checking accounts"
                        />
                        <NumberInput
                          name="wallets"
                          label="Digital Wallets"
                          adornment={symbol}
                          description="PayPal, Apple Pay, etc."
                        />
                      </div>
                    </div>
                  )}

                  {/* STEP 2: GOLD & SILVER */}
                  {currentStep === 2 && (
                    <div className="space-y-6">
                      <div className="border-b pb-4 mb-6">
                        <h3 className="text-2xl font-serif font-bold text-primary flex items-center gap-2">
                          <Coins className="w-6 h-6" />
                          Gold & Silver
                        </h3>
                        <p className="text-muted-foreground mt-1">
                          Enter the weight and current market price per gram.
                        </p>
                      </div>

                      <div className="grid gap-8">
                        <div className="p-5 rounded-xl bg-muted/30 border border-muted space-y-6">
                          <h4 className="font-semibold text-lg text-foreground">
                            Gold Assets
                          </h4>
                          <div className="grid gap-6 sm:grid-cols-2">
                            <NumberInput
                              name="goldGrams"
                              label="Gold Weight"
                              adornment="g"
                              description="Total grams owned"
                            />
                            <NumberInput
                              name="goldPrice"
                              label="Gold Price / Gram"
                              adornment={symbol}
                              description={`Current price in ${currency}`}
                            />
                          </div>
                        </div>

                        <div className="p-5 rounded-xl bg-muted/30 border border-muted space-y-6">
                          <h4 className="font-semibold text-lg text-foreground">
                            Silver Assets
                          </h4>
                          <div className="grid gap-6 sm:grid-cols-2">
                            <NumberInput
                              name="silverGrams"
                              label="Silver Weight"
                              adornment="g"
                              description="Total grams owned"
                            />
                            <NumberInput
                              name="silverPrice"
                              label="Silver Price / Gram"
                              adornment={symbol}
                              description={`Current price in ${currency}`}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 3: INVESTMENTS & BUSINESS */}
                  {currentStep === 3 && (
                    <div className="space-y-6">
                      <div className="border-b pb-4 mb-6">
                        <h3 className="text-2xl font-serif font-bold text-primary flex items-center gap-2">
                          <TrendingUp className="w-6 h-6" />
                          Investments & Business
                        </h3>
                        <p className="text-muted-foreground mt-1">
                          Shares, mutual funds, and business inventory.
                        </p>
                      </div>

                      <div className="grid gap-6 sm:grid-cols-2">
                        <NumberInput
                          name="investments"
                          label="Stocks / Mutual Funds"
                          adornment={symbol}
                          description="Current market value"
                        />
                        <NumberInput
                          name="otherInvestments"
                          label="Other Investments"
                          adornment={symbol}
                          description="Bonds, Zakatable crypto, etc."
                        />
                      </div>

                      <div className="mt-8 pt-8 border-t border-border">
                        <div className="flex items-center justify-between bg-primary/5 p-4 rounded-xl border border-primary/20">
                          <div className="space-y-0.5">
                            <Label className="text-lg font-semibold flex items-center gap-2">
                              <Building2 className="w-5 h-5 text-primary" />I
                              run a business
                            </Label>
                            <p className="text-sm text-muted-foreground">
                              Toggle to calculate Zakat on business wealth.
                            </p>
                          </div>
                          <Switch
                            checked={isBusinessOwner}
                            onCheckedChange={(val) =>
                              setValue("isBusinessOwner", val)
                            }
                            className="data-[state=checked]:bg-secondary"
                          />
                        </div>

                        <AnimatePresence>
                          {isBusinessOwner && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden mt-6"
                            >
                              <div className="grid gap-6 sm:grid-cols-2 p-5 rounded-xl bg-muted/30 border border-muted">
                                <NumberInput
                                  name="businessCash"
                                  label="Business Cash"
                                  adornment={symbol}
                                />
                                <NumberInput
                                  name="inventory"
                                  label="Inventory Value"
                                  adornment={symbol}
                                  description="At current selling price"
                                />
                                <div className="sm:col-span-2">
                                  <NumberInput
                                    name="receivables"
                                    label="Expected Receivables"
                                    adornment={symbol}
                                    description="Money owed to the business you expect to receive"
                                  />
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  )}

                  {/* STEP 4: LIABILITIES */}
                    {currentStep === 4 && (
                      <div>

                        <div className="space-y-6">
                          {/* All your liabilities inputs here */}
                        </div>

                        {/* Navigation Buttons */}
                        <div className="flex items-center justify-between mt-10 pt-6 border-t">

                          <Button
                            type="button"
                            variant="outline"
                            size="lg"
                            onClick={handleBack}
                          >
                            Back
                          </Button>

                          <Button type="submit" size="lg">
                            Calculate Zakat
                          </Button>

                        </div>

                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
            </form>
          </CardContent>
        </Card>

        <footer className="mt-12 text-center text-sm text-muted-foreground pb-8 font-medium">
          Developed by CETIK (Center to Enlighten True Islamic Knowledge)
        </footer>
      </div>
    </Layout>
  );
}
