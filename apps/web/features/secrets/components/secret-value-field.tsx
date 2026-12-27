"use client";

import { useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import { TextAreaField } from "@/components/ui/text-field";
import { cn } from "@/lib/utils/cn";

/**
 * Masked until the user asks to see it. It is a text area because a password input silently
 * removes line breaks, which would damage keys and certificates. Spell checking is off because
 * some browsers send the text to an online service.
 */
export function SecretValueField({ className, ...props }: Omit<ComponentProps<typeof TextAreaField>, "action">) {
  const [isVisible, setIsVisible] = useState(false);
  const Icon = isVisible ? EyeOff : Eye;

  return (
    <TextAreaField
      hint="Saved exactly as entered, including spaces and line breaks."
      autoComplete="off"
      autoCapitalize="off"
      autoCorrect="off"
      spellCheck={false}
      className={cn("font-mono [overflow-wrap:anywhere]", !isVisible && "[-webkit-text-security:disc]", className)}
      action={
        <button
          type="button"
          aria-controls={props.id}
          onClick={() => setIsVisible((visible) => !visible)}
          className="focus-ring -my-1 flex h-8 items-center gap-1.5 rounded-sm px-1.5 text-small text-muted-foreground transition-colors hover:text-foreground"
        >
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          {isVisible ? "Hide value" : "Show value"}
        </button>
      }
      {...props}
    />
  );
}
