import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HeldK } from "@/components/brand/held-k";
import { buttonStyles } from "@/components/ui/button";
import { SecretEditorPreview, VersionHistoryPreview } from "@/features/preview";

export function Hero() {
  return (
    <section aria-labelledby="hero-heading">
      <div className="mx-auto max-w-7xl px-5 pb-12 pt-12 sm:px-8 lg:pt-16">
        <h1 id="hero-heading" className="font-display text-display font-semibold">
          Every secret.
          <br />
          One <span className="text-primary">secure home.</span>
        </h1>
        <div className="mt-7 flex flex-col gap-8 lg:mt-9 lg:flex-row lg:items-end lg:justify-between">
          <p className="max-w-xl text-lead text-muted-foreground sm:text-xl sm:leading-8">
            Keep your team&apos;s application credentials organized, protected and ready for every
            environment. Every value is encrypted with its own key.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/register" className={buttonStyles({ size: "lg" })}>
              Create a workspace <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a href="#product" className={buttonStyles({ variant: "secondary", size: "lg" })}>
              See how it works
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[90rem] sm:px-5">
        <div className="dark stage border-y border-border px-4 pb-6 pt-10 sm:rounded-lg sm:border-x sm:px-10 sm:pt-16 lg:px-20 lg:pt-20">
          <HeldK className="-top-[18%] right-[-22%] h-[130%] sm:right-[-6%] lg:-top-[35%] lg:h-[175%]" />
          <div className="relative mx-auto max-w-5xl lg:pb-10">
            {/* Two empty planes behind the editor give the stack its depth. */}
            <div
              aria-hidden="true"
              className="absolute inset-0 hidden translate-x-10 -translate-y-10 rounded-lg border border-border bg-card/40 lg:bottom-10 lg:block"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 hidden translate-x-5 -translate-y-5 rounded-lg border border-border bg-card/70 lg:bottom-10 lg:block"
            />
            <SecretEditorPreview className="relative" />
            <VersionHistoryPreview className="absolute -right-12 bottom-0 hidden lg:block" />
          </div>
          <p className="mt-5 text-center text-small text-foreground lg:mt-8">
            Design preview with example data.
          </p>
        </div>
      </div>
    </section>
  );
}
