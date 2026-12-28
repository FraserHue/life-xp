import { BookOpen, Coffee, Dumbbell, type LucideIcon } from "lucide-react";

export type Activity = {
  id: number;
  name: string;
  xp: number;
  color: string;
  icon: LucideIcon;
};

// To add an activity, add a line here. Nothing else has to change.
// Never reuse or change an id: saved entries point at it.
export const activities: Activity[] = [
  { id: 1, name: "Gym", xp: 50, color: "#c23b2c", icon: Dumbbell },
  { id: 2, name: "Study session", xp: 30, color: "#2a5fc4", icon: BookOpen },
  { id: 3, name: "Café shift", xp: 40, color: "#9a5700", icon: Coffee },
];

// Returns undefined if the activity has since been removed from the list.
export function findActivity(activityId: number): Activity | undefined {
  return activities.find((a) => a.id === activityId);
}
