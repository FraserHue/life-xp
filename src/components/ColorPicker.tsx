import { swatches } from "../layout/themes";

type Props = {
  value: string | null;
  onChange: (color: string | null) => void;
  resetLabel?: string; // adds a "no colour" choice
};

export default function ColorPicker({ value, onChange, resetLabel }: Props) {
  return (
    <div className="color-picker" role="group" aria-label="Colour">
      {resetLabel && (
        <button type="button" className="chip" aria-pressed={value === null} onClick={() => onChange(null)}>
          {resetLabel}
        </button>
      )}
      {swatches.map((color) => (
        <button
          type="button"
          key={color}
          className="swatch"
          style={{ background: color }}
          aria-label={color}
          aria-pressed={value === color}
          onClick={() => onChange(color)}
        />
      ))}
      <label className="custom-color">
        <input type="color" value={value ?? "#888888"} onChange={(e) => onChange(e.target.value)} />
        Custom
      </label>
    </div>
  );
}
