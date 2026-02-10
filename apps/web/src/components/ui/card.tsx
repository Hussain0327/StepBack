import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
}

export function Card({ className, elevated, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-warm-200 p-6",
        elevated ? "bg-surface-elevated shadow-medium" : "bg-surface shadow-soft",
        className,
      )}
      {...props}
    />
  );
}
