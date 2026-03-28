import { useGetLiveRates } from "@workspace/api-client-react";
import { TrendingUp, TrendingDown, Minus, RefreshCw } from "lucide-react";

const DEFAULT_GOLD = 60000;
const DEFAULT_SILVER = 70000;

function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function PriceIndicator({ rate, base }: { rate: number; base: number }) {
  const diff = rate - base;
  if (Math.abs(diff) < 1)
    return <Minus className="w-5 h-5 text-muted-foreground" />;
  if (diff > 0)
    return <TrendingUp className="w-5 h-5 text-emerald-500" />;
  return <TrendingDown className="w-5 h-5 text-red-400" />;
}

export default function LiveRates() {
  const { data: rates, isLoading, refetch, isFetching } = useGetLiveRates({
    query: { refetchInterval: 60_000 },
  });

  const goldRate = rates?.goldRate ?? DEFAULT_GOLD;
  const silverRate = rates?.silverRate ?? DEFAULT_SILVER;
  const lastUpdated = rates?.lastUpdated ?? new Date().toISOString();

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative border-b border-border bg-card overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full bg-primary blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-64 h-64 rounded-full bg-primary/50 blur-2xl" />
        </div>
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <p className="text-primary uppercase tracking-[0.3em] text-xs font-semibold mb-4">
            Market Rates
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-foreground mb-4">
            Live Metal Prices
          </h1>
          <p className="text-muted-foreground text-base max-w-md mx-auto">
            Real-time gold and silver rates updated by our experts. All prices are indicative and inclusive of making charges.
          </p>
        </div>
      </section>

      {/* Rate Cards */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {isLoading ? (
          <div className="flex justify-center items-center py-24">
            <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-8">
            {/* Gold Card */}
            <div className="relative overflow-hidden rounded-2xl border border-yellow-800/30 bg-gradient-to-br from-yellow-950/40 via-yellow-900/20 to-card p-8">
              <div className="absolute top-0 right-0 w-48 h-48 opacity-5">
                <div className="w-full h-full rounded-full bg-yellow-400 blur-2xl" />
              </div>
              <div className="relative">
                {/* Header */}
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-yellow-500/20 border border-yellow-500/30 flex items-center justify-center">
                    <svg viewBox="0 0 24 24" className="w-6 h-6 fill-yellow-400">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M8 12h8M12 8v8" className="stroke-yellow-900" strokeWidth="1.5" fill="none" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-yellow-400 text-xs font-semibold uppercase tracking-widest">
                      Gold
                    </p>
                    <p className="text-muted-foreground text-xs">24 Karat / 10 grams</p>
                  </div>
                  <div className="ml-auto">
                    <PriceIndicator rate={goldRate} base={DEFAULT_GOLD} />
                  </div>
                </div>

                {/* Rate */}
                <div className="mb-6">
                  <p className="text-5xl font-display font-semibold text-yellow-300 tracking-tight">
                    {formatINR(goldRate)}
                  </p>
                  <p className="text-yellow-400/70 text-sm mt-1">per 10 grams</p>
                </div>

                {/* Breakdown */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-yellow-900/20 rounded-xl p-4 border border-yellow-800/20">
                    <p className="text-yellow-400/70 text-xs uppercase tracking-wider mb-1">Per gram</p>
                    <p className="text-yellow-200 font-semibold text-lg">
                      {formatINR(Math.round(goldRate / 10))}
                    </p>
                  </div>
                  <div className="bg-yellow-900/20 rounded-xl p-4 border border-yellow-800/20">
                    <p className="text-yellow-400/70 text-xs uppercase tracking-wider mb-1">Per tola</p>
                    <p className="text-yellow-200 font-semibold text-lg">
                      {formatINR(Math.round(goldRate * 1.166))}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Silver Card */}
            <div className="relative overflow-hidden rounded-2xl border border-slate-700/40 bg-gradient-to-br from-slate-900/60 via-slate-800/30 to-card p-8">
              <div className="absolute top-0 right-0 w-48 h-48 opacity-5">
                <div className="w-full h-full rounded-full bg-slate-400 blur-2xl" />
              </div>
              <div className="relative">
                {/* Header */}
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-slate-500/20 border border-slate-500/30 flex items-center justify-center">
                    <svg viewBox="0 0 24 24" className="w-6 h-6 fill-slate-300">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M8 12h8M12 8v8" className="stroke-slate-700" strokeWidth="1.5" fill="none" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-slate-300 text-xs font-semibold uppercase tracking-widest">
                      Silver
                    </p>
                    <p className="text-muted-foreground text-xs">999 Fine / 1 kilogram</p>
                  </div>
                  <div className="ml-auto">
                    <PriceIndicator rate={silverRate} base={DEFAULT_SILVER} />
                  </div>
                </div>

                {/* Rate */}
                <div className="mb-6">
                  <p className="text-5xl font-display font-semibold text-slate-200 tracking-tight">
                    {formatINR(silverRate)}
                  </p>
                  <p className="text-slate-400/70 text-sm mt-1">per kilogram</p>
                </div>

                {/* Breakdown */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/30">
                    <p className="text-slate-400/70 text-xs uppercase tracking-wider mb-1">Per gram</p>
                    <p className="text-slate-200 font-semibold text-lg">
                      {formatINR(Math.round(silverRate / 1000))}
                    </p>
                  </div>
                  <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/30">
                    <p className="text-slate-400/70 text-xs uppercase tracking-wider mb-1">Per 100g</p>
                    <p className="text-slate-200 font-semibold text-lg">
                      {formatINR(Math.round(silverRate / 10))}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Last Updated */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-xl border border-border bg-card/50">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <div>
              <p className="text-sm text-muted-foreground">
                Last updated:{" "}
                <span className="text-foreground font-medium">
                  {formatDateTime(lastUpdated)}
                </span>
              </p>
              <p className="text-xs text-muted-foreground/60 mt-0.5">
                Rates refresh automatically every minute
              </p>
            </div>
          </div>
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
            Refresh now
          </button>
        </div>

        {/* Disclaimer */}
        <p className="mt-6 text-center text-xs text-muted-foreground/60 max-w-lg mx-auto">
          Rates shown are indicative only and may vary at point of purchase. Prices include applicable taxes and making charges. Contact our store for the latest buying/selling rates.
        </p>
      </section>
    </div>
  );
}
