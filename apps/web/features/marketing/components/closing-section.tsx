import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Logo, LogoMark } from "@/components/brand/logo";
import { siteConfig } from "@/config/site";

const LINKS = [
  { href: "#product", label: "Product" },
  { href: "#features", label: "Features" },
  { href: "#security", label: "Security" },
  { href: "#workflow", label: "Developers" },
  { href: "/login", label: "Sign in" },
  { href: "/register", label: "Get started" },
];

export function ClosingSection() {
  return (
    <section aria-labelledby="closing-heading" className="relative isolate overflow-hidden bg-brand text-brand-foreground">
      <LogoMark
        isMonochrome
        className="absolute -right-16 -top-1/4 -z-10 h-[150%] w-auto opacity-10 max-md:hidden"
      />
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
        <h2 id="closing-heading" className="max-w-3xl text-balance font-display text-headline font-semibold">
          The vault is open. Set up your workspace.
        </h2>
        <Link
          href="/register"
          className="focus-ring mt-9 inline-flex h-12 items-center gap-2 rounded-md bg-brand-foreground px-6 text-body font-medium text-brand transition active:scale-[0.98] hover:opacity-90 focus-visible:outline-brand-foreground"
        >
          Create a workspace <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

export function MarketingFooter() {
  return (
    <footer>
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-12 sm:px-8 md:flex-row md:items-start md:justify-between">
        <div>
          <Logo />
          <p className="mt-3 text-small text-muted-foreground">{siteConfig.tagline}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-3 text-small">
            {LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className="focus-ring rounded-sm text-muted-foreground hover:text-foreground">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="mx-auto max-w-7xl px-5 pb-10 text-small text-muted-foreground sm:px-8">
        © 2026 {siteConfig.name}
      </p>
    </footer>
  );
}
