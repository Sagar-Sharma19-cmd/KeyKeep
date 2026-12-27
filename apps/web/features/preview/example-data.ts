/**
 * Example data for illustrations of features that are not built yet.
 * Nothing here is real, and it must only appear beside a visible "example" label.
 */
export const EXAMPLE_ENVIRONMENTS = ["Development", "Staging", "Production"] as const;

export type ExampleEnvironment = (typeof EXAMPLE_ENVIRONMENTS)[number];

interface ExampleSecret {
  name: string;
  /** Diamonds to draw. It says nothing about the length of a value. */
  mask: number;
  version: number;
  environments: readonly ExampleEnvironment[];
}

const ALL = EXAMPLE_ENVIRONMENTS;

export const EXAMPLE_PROJECTS: { name: string; secrets: ExampleSecret[] }[] = [
  {
    name: "storefront-api",
    secrets: [
      { name: "DATABASE_URL", mask: 16, version: 4, environments: ALL },
      { name: "REDIS_URL", mask: 13, version: 2, environments: ALL },
      { name: "STRIPE_SECRET_KEY", mask: 15, version: 7, environments: ALL },
      { name: "SESSION_SECRET", mask: 12, version: 3, environments: ALL },
      { name: "SENTRY_DSN", mask: 14, version: 1, environments: ["Staging", "Production"] },
      { name: "CDN_SIGNING_KEY", mask: 11, version: 2, environments: ["Production"] },
    ],
  },
  {
    name: "billing-worker",
    secrets: [
      { name: "QUEUE_URL", mask: 13, version: 2, environments: ALL },
      { name: "STRIPE_WEBHOOK_SECRET", mask: 15, version: 5, environments: ALL },
      { name: "SMTP_PASSWORD", mask: 10, version: 1, environments: ["Staging", "Production"] },
      { name: "INVOICE_BUCKET_KEY", mask: 14, version: 2, environments: ["Production"] },
    ],
  },
  {
    name: "mobile-gateway",
    secrets: [
      { name: "JWT_SIGNING_KEY", mask: 15, version: 3, environments: ALL },
      { name: "PUSH_API_TOKEN", mask: 12, version: 2, environments: ALL },
      { name: "MAPS_API_KEY", mask: 14, version: 1, environments: ["Production"] },
    ],
  },
];

export function secretsIn(projectName: string, environment: ExampleEnvironment) {
  const project = EXAMPLE_PROJECTS.find(({ name }) => name === projectName);
  return project?.secrets.filter(({ environments }) => environments.includes(environment)) ?? [];
}
