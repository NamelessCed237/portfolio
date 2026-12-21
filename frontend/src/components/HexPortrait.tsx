import { motion } from "framer-motion";

/** Pointy-top hexagon, same shape as the <Bnc> logo. */
export const HEX_CLIP = "polygon(50% 0%, 93.3% 25%, 93.3% 75%, 50% 100%, 6.7% 75%, 6.7% 25%)";

interface Chip {
  label: string;
  /** Position of the chip, in % of the portrait box. */
  x: number;
  y: number;
}

const CHIPS: Chip[] = [
  { label: "SaaS", x: -14, y: 14 },
  { label: "USDT · TRC20", x: 92, y: 30 },
  { label: "Mobile Money", x: -22, y: 70 },
  { label: "Next.js · NestJS", x: 86, y: 86 },
];

/** Where each circuit trace leaves the hexagon (logo-like PCB lines). */
const TRACES = [
  "M 18 30 L 8 30 L 2 22",
  "M 82 38 L 92 38 L 98 34",
  "M 16 66 L 6 66 L 0 74",
  "M 80 74 L 90 80 L 96 90",
];

export const HexPortrait = ({ src, alt }: { src: string; alt: string }) => (
  <motion.figure
    initial={{ opacity: 0, scale: 0.92 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
    className="relative aspect-square w-[min(30vw,340px)]"
  >
    {/* circuit traces + gradient hexagon outline, drawn like the logo */}
    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      <defs>
        <linearGradient id="hex-stroke" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="hsl(var(--primary))" />
          <stop offset="100%" stopColor="#f5a524" />
        </linearGradient>
      </defs>
      {TRACES.map((d, i) => (
        <motion.path
          key={d}
          d={d}
          fill="none"
          stroke="url(#hex-stroke)"
          strokeWidth="0.6"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.8, delay: 0.9 + i * 0.15 }}
        />
      ))}
      <polygon
        points="50,-4 96.8,23 96.8,77 50,104 3.2,77 3.2,23"
        fill="none"
        stroke="url(#hex-stroke)"
        strokeWidth="0.7"
        strokeDasharray="2 2.5"
        className="origin-center animate-[spin_60s_linear_infinite]"
        style={{ transformBox: "fill-box" }}
      />
    </svg>

    {/* the photo itself, cut as a hexagon */}
    <div
      className="absolute inset-[6%] bg-gradient-to-br from-primary to-[#f5a524] p-[3px]"
      style={{ clipPath: HEX_CLIP }}
    >
      <img
        src={src}
        alt={alt}
        width={400}
        height={400}
        className="h-full w-full bg-card object-cover"
        style={{ clipPath: HEX_CLIP }}
      />
    </div>

    {CHIPS.map((c, i) => (
      <span
        key={c.label}
        className="absolute"
        style={{ left: `${c.x}%`, top: `${c.y}%`, transform: "translate(-10%, -50%)" }}
      >
        <motion.span
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 1.2 + i * 0.12 }}
          className="block whitespace-nowrap rounded-md border border-border bg-background/85 px-2 py-1 font-mono text-[11px] text-foreground/90 shadow-sm backdrop-blur"
        >
          <span className="mr-1 text-primary">●</span>
          {c.label}
        </motion.span>
      </span>
    ))}

    <figcaption className="absolute -bottom-9 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-xs text-muted-foreground">
      <span className="text-primary">&lt;</span>Bnc<span className="text-[#f5a524]">/&gt;</span> · Bafoussam, CM
    </figcaption>
  </motion.figure>
);
