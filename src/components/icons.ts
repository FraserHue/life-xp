import {
  BadgeCheck, Bed, Bike, BookOpen, Brain, Briefcase, Brush, CalendarCheck, Camera, Code, Coffee,
  CookingPot, Crown, Droplet, Dumbbell, Flame, Footprints, Gamepad2, Heart, House, Languages, Layers,
  Leaf, Mountain, Music, Pencil, PiggyBank, Shield, ShoppingCart, Sparkles, Star, Sword, Timer, Trophy,
  Users, type LucideIcon,
} from "lucide-react";

// Icons are saved by name, because a component can't be written to storage.
export const icons = {
  dumbbell: Dumbbell, book: BookOpen, coffee: Coffee, footprints: Footprints, bike: Bike,
  mountain: Mountain, heart: Heart, leaf: Leaf, droplet: Droplet, bed: Bed, brain: Brain,
  code: Code, briefcase: Briefcase, pencil: Pencil, languages: Languages, brush: Brush,
  music: Music, camera: Camera, gamepad: Gamepad2, cooking: CookingPot, house: House,
  shopping: ShoppingCart, savings: PiggyBank, people: Users, sparkles: Sparkles, star: Star,
  flame: Flame, trophy: Trophy, crown: Crown, sword: Sword, shield: Shield, layers: Layers,
  calendar: CalendarCheck, timer: Timer, check: BadgeCheck,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof icons;
export const iconNames = Object.keys(icons) as IconName[];
