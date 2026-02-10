import { Spinner } from "@/components/ui/spinner";

export default function TranscriptLoading() {
  return (
    <div className="max-w-2xl mx-auto px-6 py-12 space-y-8">
      <div className="space-y-3">
        <div className="h-8 w-48 rounded-xl bg-warm-200 animate-pulse" />
        <div className="h-5 w-32 rounded-lg bg-warm-100 animate-pulse" />
      </div>
      <div className="rounded-3xl bg-warm-100 h-32 animate-pulse" />
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-16 rounded-2xl bg-warm-100 animate-pulse" />
        ))}
      </div>
      <div className="flex justify-center pt-4">
        <Spinner size="md" />
      </div>
    </div>
  );
}
