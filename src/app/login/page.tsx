
"use client";

import * as React from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Fuel, Mail, Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { authService } from "@/lib/auth";
import { initializeStorage } from "@/lib/storage";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [email, setEmail] = useState("");
  const [pin, setPin] = useState("");
  const [role, setRole] = useState("attendant");
  const [emailError, setEmailError] = useState("");
  const [pinError, setPinError] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const [shake, setShake] = useState(false);

  React.useEffect(() => {
    initializeStorage();
  }, []);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setEmailError("Valid email required");
      return false;
    }
    setEmailError("");
    return true;
  };

  const validatePin = (pin: string) => {
    if (!/^\d{4,6}$/.test(pin)) {
      setPinError("PIN must be 4-6 digits");
      return false;
    }
    setPinError("");
    return true;
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newEmail = e.target.value;
    setEmail(newEmail);
    validateEmail(newEmail);
  };

  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPin = e.target.value.replace(/\D/g, "");
    if (newPin.length <= 6) {
      setPin(newPin);
      validatePin(newPin);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const isEmailValid = validateEmail(email);
    const isPinValid = validatePin(pin);

    if (!isEmailValid || !isPinValid) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }
    
    setIsLoading(true);
    setFormError("");

    // Use authService instead of mock
    setTimeout(() => {
        const result = authService.login(email, pin);
      
        if (result.success && result.user) {
            toast({
              title: "Login Successful",
              description: `Welcome back, ${result.user.name}.`,
            });
            if (result.user.role === 'admin') {
              router.push('/dashboard');
            } else {
              router.push('/dashboard/dispensing');
            }
        } else {
            setFormError(result.error || 'Login failed');
            setShake(true);
            setTimeout(() => setShake(false), 500);
        }
        setIsLoading(false);
    }, 1000);
  };

  React.useEffect(() => {
    if (formError) {
      const timer = setTimeout(() => setFormError(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [formError]);

  return (
    <div className="w-full min-h-screen lg:grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col items-center justify-center bg-gradient-to-br from-[#0056D2] to-[#003D99] p-8 text-white">
        <div className="text-center">
          <Fuel className="h-16 w-16 mx-auto mb-6" />
          <h1 className="text-3xl font-bold">Fuel Station Management System</h1>
          <p className="text-white/80 mt-2">Efficient. Reliable. Digital.</p>
        </div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12 bg-white">
        <div className={cn("w-full max-w-sm", shake && "animate-shake")}>
          <div className="text-center mb-8 lg:hidden">
            <Fuel className="h-12 w-12 mx-auto mb-4 text-primary" />
          </div>
          <h2 className="text-2xl font-semibold text-center text-[#212529] mb-8">
            Sign In to FSMS
          </h2>
          <form onSubmit={handleSubmit} noValidate>
            <div className="grid gap-6">
              <div className="relative">
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder=" "
                    value={email}
                    onChange={handleEmailChange}
                    onBlur={() => validateEmail(email)}
                    className={cn(
                      "peer pl-10 h-12 pt-4",
                      emailError && "border-destructive"
                    )}
                    required
                    inputMode="email"
                    aria-label="Email Address"
                  />
                  <Label
                    htmlFor="email"
                    className="absolute left-10 top-1/2 -translate-y-1/2 text-muted-foreground transition-all duration-300 peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-base peer-focus:top-3 peer-focus:text-xs peer-[:not(:placeholder-shown)]:top-3 peer-[:not(:placeholder-shown)]:text-xs"
                  >
                    Email Address
                  </Label>
                </div>
                {emailError && (
                  <p className="text-xs text-destructive mt-1">
                    {emailError}
                  </p>
                )}
              </div>

              <div className="relative">
                <div className="relative">
                  <Input
                    id="pin"
                    type={showPin ? "text" : "password"}
                    placeholder=" "
                    value={pin}
                    onChange={handlePinChange}
                    onBlur={() => validatePin(pin)}
                    className={cn(
                      "peer h-12 pt-4 pr-10",
                      pinError && "border-destructive"
                    )}
                    maxLength={6}
                    pattern="\d{4,6}"
                    inputMode="numeric"
                    required
                    aria-label="PIN"
                  />
                  <Label
                    htmlFor="pin"
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground transition-all duration-300 peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-base peer-focus:top-3 peer-focus:text-xs peer-[:not(:placeholder-shown)]:top-3 peer-[:not(:placeholder-shown)]:text-xs"
                  >
                    PIN
                  </Label>
                  <button
                    type="button"
                    onClick={() => setShowPin(!showPin)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                    aria-label={showPin ? "Hide PIN" : "Show PIN"}
                  >
                    {showPin ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
                {pinError && (
                  <p className="text-xs text-destructive mt-1">{pinError}</p>
                )}
              </div>

              <RadioGroup
                value={role}
                onValueChange={setRole}
                className="grid grid-cols-2 gap-0 border rounded-md overflow-hidden h-11"
              >
                <Label
                  htmlFor="attendant"
                  className={cn(
                    "flex items-center justify-center text-sm font-medium cursor-pointer transition-colors h-full",
                    role === "attendant"
                      ? "bg-primary text-primary-foreground"
                      : "bg-transparent text-muted-foreground"
                  )}
                >
                  <RadioGroupItem value="attendant" id="attendant" className="sr-only" />
                  Pump Attendant
                </Label>
                <Label
                  htmlFor="admin"
                  className={cn(
                    "flex items-center justify-center text-sm font-medium cursor-pointer transition-colors h-full",
                    role === "admin"
                      ? "bg-primary text-primary-foreground"
                      : "bg-transparent text-muted-foreground"
                  )}
                >
                  <RadioGroupItem value="admin" id="admin" className="sr-only" />
                  Station Admin
                </Label>
              </RadioGroup>

              <Button
                type="submit"
                className="w-full h-12 text-base bg-gradient-to-r from-[#0056D2] to-[#003D99] hover:brightness-90 transition-all"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Login"
                )}
              </Button>
            </div>
          </form>
          {formError && (
            <div className="mt-4 p-3 bg-destructive text-destructive-foreground text-center text-sm rounded-md">
              {formError}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
