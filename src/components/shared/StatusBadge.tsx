import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type StatusType =
  | "appointment"
  | "payment"
  | "user"
  | "prescription"
  | "generic";

const STATUS_STYLES: Record<string, string> = {
  SCHEDULED: "bg-blue-50 text-blue-700 border-blue-200",
  INPROGRESS: "bg-amber-50 text-amber-700 border-amber-200",
  COMPLETED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  CANCELED: "bg-red-50 text-red-700 border-red-200",
  PAID: "bg-emerald-50 text-emerald-700 border-emerald-200",
  UNPAID: "bg-amber-50 text-amber-700 border-amber-200",
  REFUNDED: "bg-purple-50 text-purple-700 border-purple-200",
  FAILED: "bg-red-50 text-red-700 border-red-200",
  ACTIVE: "bg-emerald-50 text-emerald-700 border-emerald-200",
  BLOCKED: "bg-red-50 text-red-700 border-red-200",
  DELETED: "bg-gray-50 text-gray-600 border-gray-200",
  EXPIRED: "bg-orange-50 text-orange-700 border-orange-200",
  ARCHIVED: "bg-gray-50 text-gray-600 border-gray-200",
};

function formatLabel(status: string): string {
  return status
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

interface StatusBadgeProps {
  status: string;
  type?: StatusType;
  className?: string;
}

export function StatusBadge({
  status,
  className,
}: StatusBadgeProps) {
  const style =
    STATUS_STYLES[status.toUpperCase()] ??
    "bg-brand-50 text-brand-700 border-brand-200";

  return (
    <Badge
      variant="outline"
      className={cn("font-medium capitalize", style, className)}
    >
      {formatLabel(status)}
    </Badge>
  );
}
