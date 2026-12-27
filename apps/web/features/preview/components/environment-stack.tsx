import { cn } from "@/lib/utils/cn";

const CENTER_X = 142;
const HALF_WIDTH = 134;
const HALF_HEIGHT = 54;
const DEPTH = 9;

/** Drawn from the bottom up. `slots` is how much of the 3 by 3 grid is used. */
const PLANES = [
  { name: "Development", y: 222, slots: 5, fill: "hsl(240 40% 17%)", stroke: "hsl(245 45% 42%)" },
  { name: "Staging", y: 144, slots: 7, fill: "hsl(244 45% 24%)", stroke: "hsl(246 60% 55%)" },
  { name: "Production", y: 66, slots: 9, fill: "hsl(247 58% 38%)", stroke: "hsl(247 100% 80%)" },
];

const GRID = [-1, 0, 1].flatMap((row) => [-1, 0, 1].map((column) => ({ row, column })));

const rhombus = (x: number, y: number, halfWidth: number, halfHeight: number) =>
  `M${x} ${y - halfHeight}L${x + halfWidth} ${y}L${x} ${y + halfHeight}L${x - halfWidth} ${y}z`;

/**
 * A project as the logo's diamond, seen in perspective: one plane for each environment and an
 * outlined diamond for each secret. It shows structure only, never names or counts of real data.
 * Place it on an ink stage.
 */
export function EnvironmentStack({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 290"
      role="img"
      aria-label="A project with separate development, staging and production environments"
      className={cn("h-auto w-full", className)}
    >
      <path
        d={`M${CENTER_X - HALF_WIDTH} 66V222M${CENTER_X + HALF_WIDTH} 66V222`}
        stroke="hsl(245 45% 42%)"
        strokeDasharray="2 5"
      />
      {PLANES.map(({ name, y, slots, fill, stroke }) => (
        <g key={name}>
          <path
            d={`M${CENTER_X - HALF_WIDTH} ${y}v${DEPTH}L${CENTER_X} ${y + HALF_HEIGHT + DEPTH}L${CENTER_X + HALF_WIDTH} ${y + DEPTH}v-${DEPTH}z`}
            fill="hsl(238 45% 10%)"
            stroke={stroke}
            strokeOpacity="0.5"
          />
          <path d={rhombus(CENTER_X, y, HALF_WIDTH, HALF_HEIGHT)} fill={fill} stroke={stroke} />
          {GRID.slice(0, slots).map(({ row, column }) => (
            <path
              key={`${row}${column}`}
              d={rhombus(CENTER_X + (column - row) * 37, y + (column + row) * 15, 15, 6)}
              fill="none"
              stroke="hsl(247 100% 86%)"
              strokeWidth="1.25"
            />
          ))}
          <path d={`M${CENTER_X + HALF_WIDTH + 6} ${y}h16`} stroke={stroke} />
          <text x={CENTER_X + HALF_WIDTH + 30} y={y + 5} className="fill-foreground text-[14px] font-medium">
            {name}
          </text>
        </g>
      ))}
    </svg>
  );
}
