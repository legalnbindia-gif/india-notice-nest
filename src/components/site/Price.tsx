import { cn } from "@/lib/utils";

function formatRupees(value: number) {
  return `₹${value.toLocaleString("en-IN")}`;
}

/**
 * Current price with the original price struck through beside it.
 * Original is omitted when it is absent or no higher than the current price.
 */
export function Price({
  current,
  original,
  className,
  currentClassName,
  originalClassName,
}: {
  current: number;
  original?: number;
  className?: string;
  currentClassName?: string;
  originalClassName?: string;
}) {
  const was = typeof original === "number" && original > current ? original : null;
  return (
    <span
      className={cn(
        "inline-flex items-baseline gap-1.5 whitespace-nowrap align-baseline",
        className,
      )}
    >
      {was !== null && (
        <s
          aria-label={`Original price ${formatRupees(was)}`}
          className={cn(
            "text-[0.85em] font-normal text-muted-foreground line-through decoration-destructive/60 decoration-[1.5px]",
            originalClassName,
          )}
        >
          {formatRupees(was)}
        </s>
      )}
      <span className={cn("font-semibold tabular-nums text-foreground", currentClassName)}>
        {formatRupees(current)}
      </span>
    </span>
  );
}
