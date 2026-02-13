import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorState({
  title = "Something went sideways",
  description,
  onRetry,
  testId,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
  testId?: string;
}) {
  return (
    <div className="uvb-card uvb-grain rounded-2xl p-6 sm:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
            <AlertTriangle className="h-6 w-6 text-destructive" />
          </div>
          <div>
            <div className="text-lg font-extrabold">{title}</div>
            {description ? (
              <div className="mt-1 max-w-2xl text-sm text-muted-foreground whitespace-pre-wrap">
                {description}
              </div>
            ) : null}
          </div>
        </div>

        <Button
          variant="secondary"
          className="rounded-xl border border-white/10 bg-white/5 text-white/90 hover:bg-white/10"
          onClick={() => onRetry?.()}
          data-testid={testId ?? "retry"}
        >
          <RotateCcw className="mr-2 h-4 w-4" />
          Retry
        </Button>
      </div>
    </div>
  );
}
