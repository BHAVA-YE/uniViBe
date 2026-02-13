import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  testId,
  className,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  testId?: string;
  className?: string;
}) {
  return (
    <div className={cn("uvb-card uvb-grain rounded-2xl p-6 sm:p-8", className)}>
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
            <div className="text-primary">{icon}</div>
          </div>
          <div>
            <div className="text-lg font-extrabold">{title}</div>
            {description ? <div className="mt-1 text-sm text-muted-foreground">{description}</div> : null}
          </div>
        </div>

        {actionLabel && onAction ? (
          <Button
            onClick={onAction}
            data-testid={testId}
            className="rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-[0_18px_60px_hsl(var(--primary)/.16)] hover:shadow-[0_22px_70px_hsl(var(--primary)/.2)]"
          >
            {actionLabel}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
