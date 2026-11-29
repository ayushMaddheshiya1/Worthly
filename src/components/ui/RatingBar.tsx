import { cn } from "@/lib/utils/cn";

interface RatingBarProps {
  star: number;
  count: number;
  total: number;
  className?: string;
}

export default function RatingBar({ star, count, total, className }: RatingBarProps) {
  const percentage = total > 0 ? Math.round((count / total) * 100) : 0;

  return (
    <div className={cn("flex items-center gap-2 text-sm", className)}>
      <span className="text-text-secondary w-4 text-right">{star}</span>
      <div className="flex-1 bg-surface-raised rounded-full h-2 overflow-hidden">
        <div
          className="h-full bg-primary rounded-full transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="text-text-muted w-8 text-right text-xs">{count}</span>
    </div>
  );
}
