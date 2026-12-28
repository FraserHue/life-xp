import type { ReactNode } from "react";
import Icon from "./Icon";
import type { IconName } from "./icons";

type Props = { icon: IconName; title: string; children?: ReactNode };

export default function EmptyState({ icon, title, children }: Props) {
  return (
    <div className="empty">
      <Icon name={icon} />
      <strong>{title}</strong>
      {children}
    </div>
  );
}
