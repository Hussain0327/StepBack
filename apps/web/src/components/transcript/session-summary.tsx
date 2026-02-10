import { Card } from "@/components/ui/card";

interface SessionSummaryProps {
  summary: string;
}

export function SessionSummary({ summary }: SessionSummaryProps) {
  return (
    <Card elevated className="border-brand-200 bg-brand-50/50">
      <h2 className="text-lg font-semibold text-brand-800 mb-3">Session Summary</h2>
      <p className="text-warm-800 leading-relaxed">{summary}</p>
    </Card>
  );
}
