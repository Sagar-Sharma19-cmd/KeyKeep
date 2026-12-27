import { Diamond } from "@/components/brand/diamond";

const IN_PLACE = [
  "Passwords are stored as BCrypt hashes, never as text.",
  "Email verification links are stored hashed and expire.",
  "Every organization request checks your membership on the server.",
  "Each secret version is encrypted with its own key, using AES-256-GCM.",
  "That key is encrypted by a master key held outside the database.",
  "Lists show names only. Revealing a value is a separate, logged request.",
];

const PLANNED = [
  "A cloud key service that holds the master key.",
  "Changing the master key without re-entering secrets.",
  "A page for reading the audit log.",
];

export function SecuritySection() {
  return (
    <section id="security" aria-labelledby="security-heading" className="dark stage">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:gap-20 lg:py-28">
        <div>
          <h2 id="security-heading" className="text-balance font-display text-headline font-semibold">
            A key for every secret. A key for every key.
          </h2>
          <p className="mt-5 max-w-lg text-lead text-muted-foreground">
            This is called envelope encryption, and it&apos;s how KeyKeep stores values. Here is
            exactly where things stand.
          </p>

          <div className="mt-10 grid gap-8 sm:grid-cols-2">
            <Statements title="In place today" items={IN_PLACE} isDone />
            <Statements title="Planned" items={PLANNED} />
          </div>
        </div>
        <EnvelopeDiagram />
      </div>
    </section>
  );
}

function Statements({ title, items, isDone = false }: { title: string; items: string[]; isDone?: boolean }) {
  return (
    <div>
      <h3 className="font-display text-heading font-semibold">{title}</h3>
      <ul className="mt-3 space-y-3 text-body text-muted-foreground">
        {items.map((item) => (
          <li key={item} className="flex gap-2.5">
            <Diamond isFilled={isDone} className={isDone ? "mt-[5px] text-success" : "mt-[5px] text-primary"} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Nested diamonds: the master key encloses the data key, which encloses the secret. */
function EnvelopeDiagram() {
  return (
    <svg
      viewBox="0 0 480 480"
      role="img"
      aria-label="Diagram: a master key protects a data key, and the data key protects the secret value."
      className="mx-auto w-full max-w-lg"
    >
      <g className="stroke-primary" fill="none">
        <path d="M240 8 472 240 240 472 8 240z" strokeOpacity="0.45" className="fill-primary/5" />
        <path d="M240 84 396 240 240 396 84 240z" strokeOpacity="0.75" className="fill-primary/10" />
      </g>
      <path d="M240 160 320 240 240 320 160 240z" className="fill-primary" />
      <g textAnchor="middle" className="fill-foreground font-sans text-[15px] font-medium">
        <text x="240" y="62">Master key</text>
        <text x="240" y="138">Data key</text>
        <text x="240" y="245" className="fill-primary-foreground">Your secret</text>
      </g>
    </svg>
  );
}
