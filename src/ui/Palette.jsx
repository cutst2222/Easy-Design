import { copyText } from "./actions.js";

export function Palette({ colors, large = false }) {
  return (
    <div className={`palette ${large ? "paletteLarge" : ""}`}>
      {colors.map((color) => (
        <button
          className="swatch"
          key={color}
          style={{ backgroundColor: color }}
          title={`Copy ${color}`}
          onClick={(event) => {
            event.stopPropagation();
            copyText(color);
          }}
          aria-label={`Copy ${color}`}
        />
      ))}
    </div>
  );
}
