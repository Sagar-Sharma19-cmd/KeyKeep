import { Loader2 } from "lucide-react";

export function AuthProgress({ title }: { title: string }) {
  return (
    <div role="status" className="flex items-center gap-3 text-body text-muted-foreground">
      <Loader2 className="h-5 w-5 animate-spin text-primary" aria-hidden="true" />
      {title}
    </div>
  );
}
