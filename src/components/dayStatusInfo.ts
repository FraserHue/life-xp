import { Check, CircleDashed, Moon, Star, X, type LucideIcon } from "lucide-react";
import type { DayStatus } from "../game/days";

// Every status has an icon and a word, so none of them rely on colour alone.
export const dayStatusInfo: Record<Exclude<DayStatus, "none">, { label: string; icon: LucideIcon }> = {
  won: { label: "Won", icon: Star },
  partly: { label: "Partly done", icon: Check },
  missed: { label: "Missed", icon: X },
  rest: { label: "Rest", icon: Moon },
  planned: { label: "Planned", icon: CircleDashed },
};
