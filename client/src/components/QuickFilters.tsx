import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function QuickFilters({
  search,
  setSearch,
  onSubmit,
  placeholder = "Search events, clubs, topics…",
  testIdPrefix = "filters",
}: {
  search: string;
  setSearch: (v: string) => void;
  onSubmit: () => void;
  placeholder?: string;
  testIdPrefix?: string;
}) {
  return (
    <div className="uvb-card uvb-grain rounded-2xl p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={placeholder}
            className="h-11 rounded-xl border-2 border-white/10 bg-white/5 pl-9 text-white placeholder:text-white/35 focus:border-primary focus:ring-4 focus:ring-ring/15"
            data-testid={`${testIdPrefix}-search`}
          />
          {search ? (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-white/60 transition hover:bg-white/8 hover:text-white uvb-focus"
              data-testid={`${testIdPrefix}-clear`}
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        <Button
          onClick={onSubmit}
          className="h-11 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-[0_18px_60px_hsl(var(--primary)/.14)] hover:shadow-[0_22px_70px_hsl(var(--primary)/.18)]"
          data-testid={`${testIdPrefix}-apply`}
        >
          Apply
        </Button>
      </div>
    </div>
  );
}
