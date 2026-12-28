import { getCachedStats, type Stats } from "../game/stats";
import { useData } from "../store/dataStore";
import { useToday } from "./useToday";

export function useStats(): Stats {
  return getCachedStats(useData(), useToday());
}
