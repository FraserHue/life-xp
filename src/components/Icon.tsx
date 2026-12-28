import { icons, type IconName } from "./icons";

// Shows an icon by its saved name.
export default function Icon({ name }: { name: string }) {
  const Glyph = icons[name as IconName] ?? icons.star;
  return <Glyph aria-hidden />;
}
