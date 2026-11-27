"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input, type InputProps } from "../Input";
import { cn } from "@/lib/utils";

function PasswordInput({ className, ...props }: InputProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative">
      <Input
        {...props}
        type={isVisible ? "text" : "password"}
        className={cn("w-full pr-10", className)}
      />
      <button
        type="button"
        onClick={() => setIsVisible((visible) => !visible)}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate transition-colors hover:bg-black/5 hover:text-ink"
        aria-label={isVisible ? "Hide password" : "Show password"}
        aria-pressed={isVisible}
      >
        {isVisible ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

export { PasswordInput };
