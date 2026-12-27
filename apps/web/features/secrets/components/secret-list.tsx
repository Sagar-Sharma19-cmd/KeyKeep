import Link from "next/link";
import { MaskedValue } from "@/components/brand/diamond";
import { Skeleton } from "@/components/ui/skeleton";
import type { Secret } from "@/features/secrets/types";
import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/format-date";

export function SecretList({ secrets, basePath }: { secrets: Secret[]; basePath: string }) {
  return (
    <table className="w-full table-fixed text-left text-body">
      <caption className="sr-only">Secrets</caption>
      <thead className="border-b border-border bg-muted/60 text-meta text-muted-foreground">
        <tr>
          <th scope="col" className="h-9 px-5 font-medium">
            Name
          </th>
          <th scope="col" className="hidden w-40 px-3 font-medium md:table-cell">
            Value
          </th>
          <th scope="col" className="w-20 px-3 font-medium">
            Version
          </th>
          <th scope="col" className="hidden w-32 px-3 font-medium sm:table-cell">
            Updated
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-border">
        {secrets.map((secret) => (
          <tr key={secret.id} className="relative transition-colors focus-within:bg-muted/60 hover:bg-muted/60">
            <th scope="row" className="py-3.5 pl-5 pr-3 font-normal">
              {/* The link covers the whole row. */}
              <Link
                href={`${basePath}/secrets/${secret.id}`}
                title={secret.name}
                className="block truncate font-mono text-small font-medium outline-none after:absolute after:inset-0 focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring"
              >
                {secret.name}
              </Link>
              {secret.description && (
                <span className="mt-0.5 block truncate text-small text-muted-foreground">{secret.description}</span>
              )}
            </th>
            <td className="hidden px-3 text-primary md:table-cell">
              <MaskedValue />
            </td>
            <td className="px-3 font-mono text-small text-muted-foreground">v{secret.currentVersion}</td>
            <td className="hidden px-3 text-small text-muted-foreground sm:table-cell">
              {formatDate(secret.updatedAt)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function SecretListSkeleton() {
  return (
    <div role="status" className="divide-y divide-border">
      <span className="sr-only">Loading secrets</span>
      {["w-40", "w-56", "w-48"].map((width) => (
        <div key={width} className="flex h-14 items-center justify-between gap-6 px-5">
          <Skeleton className={cn("h-4 max-w-full", width)} />
          <Skeleton className="h-4 w-12 shrink-0" />
        </div>
      ))}
    </div>
  );
}
