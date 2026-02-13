import { cn } from "@/lib/utils";

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export default function VibeMeter({
  value,
  label = "Vibe",
  className,
  testId,
}: {
  value: number; // 0..100
  label?: string;
  className?: string;
  testId?: string;
}) {
  const v = clamp(value, 0, 100);
  const hue = 190 + (84 - 190) * (v / 100); // cyan -> lime
  return (
    <div className={cn("w-full", className)} data-testid={testId}>
      <div className="flex items-center justify-between">
        <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/55">{label}</div>
        <div className="text-xs font-bold text-white/85">{v.toFixed(0)}%</div>
      </div>
      <div className="mt-2 h-2.5 rounded-full bg-white/8 border border-white/10 overflow-hidden">
        <div
          className="h-full rounded-full transition-[width] duration-500 ease-out"
          style={{
            width: `${v}%`,
            background: `linear-gradient(90deg, hsla(${hue} 100% 56% / .95), hsla(84 92% 60% / .95))`,
            boxShadow: "0 10px 28px rgba(0,0,0,.35)",
          }}
        />
      </div>
    </div>
  );
}
