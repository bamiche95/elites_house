import type { BadgeTone } from "@/lib/constants";
import { cn } from "@/lib/utils";

const tones: Record<BadgeTone, string> = {
  neutral: "border-line bg-cream text-mocha",
  gold: "border-gold/40 bg-gold-bright/25 text-gold",
  success: "border-success/25 bg-success/10 text-success",
  warning: "border-warning/30 bg-warning/10 text-warning",
  danger: "border-danger/25 bg-danger/10 text-danger",
  info: "border-orchid/30 bg-orchid/10 text-orchid",
  outline: "border-ink/25 bg-transparent text-espresso",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 border px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.16em] leading-none",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
