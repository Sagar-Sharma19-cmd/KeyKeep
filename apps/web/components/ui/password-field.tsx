"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { TextField, type TextFieldProps } from "@/components/ui/text-field";

export function PasswordField(props: Omit<TextFieldProps, "type" | "trailing">) {
  const [isVisible, setIsVisible] = useState(false);
  const Icon = isVisible ? EyeOff : Eye;

  return (
    <TextField
      {...props}
      type={isVisible ? "text" : "password"}
      trailing={
        <button
          type="button"
          aria-label={isVisible ? "Hide password" : "Show password"}
          aria-controls={props.id}
          onClick={() => setIsVisible((visible) => !visible)}
          className="focus-ring flex h-8 w-9 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-offset-0"
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </button>
      }
    />
  );
}
