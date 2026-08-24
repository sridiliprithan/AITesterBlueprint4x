import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

function CardSkeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <Skeleton
      className={cn("h-40 w-full rounded-xl", className)}
      {...props}
    />
  );
}

export { CardSkeleton, Skeleton };
