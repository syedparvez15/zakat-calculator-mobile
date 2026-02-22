import { ReactNode } from "react";
import { Link } from "wouter";
import { Moon, Sun, HelpCircle } from "lucide-react";
import { CURRENCIES } from "@/lib/currency";
import { Button } from "@/components/ui/button";
import { ChatAssistant } from "./chat-assistant";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect, useState } from "react";

interface LayoutProps {
  children: ReactNode;
  currency: string;
  setCurrency: (code: string) => void;
}

export function Layout({ children, currency, setCurrency }: LayoutProps) {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(isDark ? "dark" : "light");
  }, []);

  const toggleTheme = () => {
    const root = document.documentElement;
    if (theme === "light") {
      root.classList.add("dark");
      setTheme("dark");
    } else {
      root.classList.remove("dark");
      setTheme("light");
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b bg-primary text-primary-foreground sticky top-0 z-40 shadow-md print:hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
            <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-primary font-serif font-bold text-xl">
              Z
            </div>
            <h1 className="font-serif font-bold text-xl hidden sm:block tracking-wide">
              Ramadan Mubarak
            </h1>
          </Link>

          <div className="flex items-center gap-4">
            <Select value={currency} onValueChange={setCurrency}>
              <SelectTrigger className="w-[120px] sm:w-[160px] bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/20 focus:ring-secondary">
                <SelectValue placeholder="Currency" />
              </SelectTrigger>
              <SelectContent>
                {CURRENCIES.map((c) => (
                  <SelectItem key={c.code} value={c.code}>
                    {c.symbol} - {c.code}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="text-primary-foreground hover:bg-primary-foreground/10 hover:text-secondary rounded-full"
            >
              {theme === "light" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12 relative">
        {children}
      </main>

      <footer className="border-t bg-card py-8 mt-auto print:border-none print:bg-white">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <p className="text-muted-foreground text-sm max-w-2xl mx-auto leading-relaxed">
            This calculator provides an estimate based on standard Hanafi calculation methods. 
            For complex cases involving specific types of investments, trusts, or specialized business structures, 
            please consult a qualified Islamic scholar.
          </p>
          <div className="mt-6 flex items-center justify-center gap-2 text-primary font-medium">
            <div className="h-px w-8 bg-secondary/50"></div>
            <p>Developed by CETIK (Center to Enlighten True Islamic Knowledge)</p>
            <div className="h-px w-8 bg-secondary/50"></div>
          </div>
        </div>
      </footer>

      {/* Floating Chat Assistant Button */}
      <ChatAssistant />
    </div>
  );
}
