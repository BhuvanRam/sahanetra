import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { FREE_MINUTES_MESSAGE } from "@/lib/quota";

export function QuotaAlert({ message }: { message?: string }) {
  return (
    <Alert>
      <AlertTitle>Video minutes used up</AlertTitle>
      <AlertDescription>{message || FREE_MINUTES_MESSAGE}</AlertDescription>
    </Alert>
  );
}
