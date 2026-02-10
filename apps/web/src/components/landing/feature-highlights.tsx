import { Card } from "@/components/ui/card";

const features = [
  {
    emoji: "\u{1F3A4}",
    title: "Voice-first coaching",
    description: "Have a natural conversation with your AI coach. No typing needed.",
  },
  {
    emoji: "\u{1F9E0}",
    title: "Personalized to you",
    description: "Start each session with how you're feeling. Your coach adapts to your mood.",
  },
  {
    emoji: "\u{1F4DD}",
    title: "Session transcripts",
    description: "Get a summary and full transcript after every session to reflect on later.",
  },
] as const;

export function FeatureHighlights() {
  return (
    <div className="grid gap-6 sm:grid-cols-3 max-w-4xl mx-auto">
      {features.map((feature) => (
        <Card key={feature.title} className="text-center p-8">
          <span className="text-4xl" role="img" aria-label={feature.title}>
            {feature.emoji}
          </span>
          <h3 className="mt-4 text-lg font-semibold text-warm-900">{feature.title}</h3>
          <p className="mt-2 text-sm text-warm-600 leading-relaxed">{feature.description}</p>
        </Card>
      ))}
    </div>
  );
}
