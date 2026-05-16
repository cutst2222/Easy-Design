import { ArrowUpRight, BookOpen, Copy, Heart } from "lucide-react";
import { openUrl } from "./actions.js";
import { FavoriteButton } from "./FavoriteButton.jsx";
import { Palette } from "./Palette.jsx";

export function StyleCard({ style, isFavorite, selected, mode, onFavorite, onSelect, onCopyPalette, onOpenLibrary, index = 0 }) {
  const isPopup = mode === "popup";

  return (
    <article
      className={`styleCard ${selected ? "isSelected" : ""}`}
      onClick={() => onSelect(style)}
      tabIndex={0}
      style={{ animationDelay: `${Math.min(index, 10) * 42}ms` }}
    >
      <div className="cardTop">
        <div>
          <p className="eyebrow">{style.obscurity} / {style.era}</p>
          <div className="titleLine">
            <h3>{style.name}</h3>
            {selected && <span className="selectedPill">Selected</span>}
          </div>
        </div>
        <FavoriteButton active={isFavorite} onClick={(event) => {
          event.stopPropagation();
          onFavorite(style.id);
        }} />
      </div>
      <p>{style.summary}</p>
      <Palette colors={style.palette} />
      <div className="tagRow">
        {style.tags.slice(0, 3).map((tag) => <span key={tag}>{tag}</span>)}
      </div>
      {isPopup && selected && (
        <div className="inlineActions" onClick={(event) => event.stopPropagation()}>
          <div className="referencePills">
            {style.reference_links.slice(0, 4).map((link) => (
              <button key={`${style.id}-${link.label}-${link.url}`} onClick={() => openUrl(link.url)}>
                {link.label}<ArrowUpRight size={13} />
              </button>
            ))}
          </div>
          <div className="quickActionRow">
            <button onClick={() => onCopyPalette(style)}><Copy size={14} /> Copy palette</button>
            <button onClick={() => onFavorite(style.id)}>
              <Heart size={14} fill={isFavorite ? "currentColor" : "none"} /> {isFavorite ? "Saved" : "Save"}
            </button>
            <button onClick={onOpenLibrary}><BookOpen size={14} /> Open Library</button>
          </div>
        </div>
      )}
    </article>
  );
}
