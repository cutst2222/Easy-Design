import { ArrowUpRight, Copy, Sparkles, X } from "lucide-react";
import { copyText, openUrl } from "./actions.js";
import { FavoriteButton } from "./FavoriteButton.jsx";
import { Palette } from "./Palette.jsx";

export function DetailPanel({ style, isFavorite, onFavorite, onClose }) {
  if (!style) {
    return (
      <aside className="detailPanel emptyState">
        <Sparkles size={22} />
        <h2>Choose a style</h2>
        <p>Select any card to inspect the movement, copy palette colors, and jump into visual references.</p>
      </aside>
    );
  }

  return (
    <aside className="detailPanel" key={style.id}>
      <div className="detailHead">
        <div>
          <p className="eyebrow">{style.origin}</p>
          <h2>{style.name}</h2>
        </div>
        <button className="iconButton" onClick={onClose} title="Close detail" aria-label="Close detail">
          <X size={18} />
        </button>
      </div>
      <p>{style.description}</p>
      <Palette colors={style.palette} large />
      <button className="copyButton" onClick={() => copyText(style.palette.join(", "))}>
        <Copy size={16} /> Copy palette
      </button>
      <div className="detailBlock">
        <h3>Visual traits</h3>
        <div className="tagRow">
          {style.visual_traits.map((trait) => <span key={trait}>{trait}</span>)}
        </div>
      </div>
      <div className="detailBlock">
        <h3>Use it for</h3>
        {style.suggested_uses.map((use) => <p key={use}>{use}</p>)}
      </div>
      <div className="detailActions">
        <FavoriteButton active={isFavorite} onClick={() => onFavorite(style.id)} />
        {style.reference_links.map((link) => (
          <button key={`${link.label}-${link.url}`} onClick={() => openUrl(link.url)}>
            {link.label}<ArrowUpRight size={14} />
          </button>
        ))}
      </div>
    </aside>
  );
}
