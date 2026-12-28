import { toDayKey } from "../game/dates";
import { useNow } from "./useNow";

// Today's day key, kept correct when the app stays open past midnight.
export function useToday(): string {
  return toDayKey(useNow(30_000));
}
