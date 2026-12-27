import {
  ClosingSection,
  DeveloperSection,
  FeatureLedger,
  Hero,
  MarketingFooter,
  MarketingHeader,
  SecuritySection,
  WorkflowExplorer,
} from "@/features/marketing";

export default function Home() {
  return (
    <>
      <MarketingHeader />
      <main>
        <Hero />

        <section id="product" aria-labelledby="product-heading" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
          <h2 id="product-heading" className="max-w-3xl text-balance font-display text-headline font-semibold">
            Always know which key opens what.
          </h2>
          <p className="mt-5 max-w-xl text-lead text-muted-foreground">
            Four levels, from your team down to a single value. Pick a project and an environment to see how
            it fits together.
          </p>
          <div className="mt-12">
            <WorkflowExplorer />
          </div>
        </section>

        <section id="features" aria-labelledby="features-heading" className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 lg:pb-28">
          <h2 id="features-heading" className="mb-10 text-balance font-display text-headline font-semibold">
            What works, and what&apos;s next.
          </h2>
          <FeatureLedger />
        </section>

        <SecuritySection />
        <DeveloperSection />
        <ClosingSection />
      </main>
      <MarketingFooter />
    </>
  );
}
