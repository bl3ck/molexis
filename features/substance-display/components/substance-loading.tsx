import { Loader2 } from "lucide-react";

export default function SubstanceLoading() {
  return (
    <div className="container mx-auto p-8">
      <div className="flex items-center gap-3 mb-6">
        <Loader2 className="size-6 animate-spin text-primary" />
        <h1 className="text-2xl font-bold">Loading substance data...</h1>
      </div>
      <div className="space-y-4">
        <div className="h-8 bg-muted rounded animate-pulse" />
        <div className="h-32 bg-muted rounded animate-pulse" />
        <div className="h-24 bg-muted rounded animate-pulse" />
      </div>
    </div>
  );
}
