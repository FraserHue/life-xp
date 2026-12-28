import Icon from "./Icon";
import { iconNames } from "./icons";

type Props = { value: string; onChange: (name: string) => void };

export default function IconPicker({ value, onChange }: Props) {
  return (
    <div className="icon-picker" role="group" aria-label="Icon">
      {iconNames.map((name) => (
        <button
          type="button"
          key={name}
          aria-label={name}
          aria-pressed={value === name}
          onClick={() => onChange(name)}
        >
          <Icon name={name} />
        </button>
      ))}
    </div>
  );
}
