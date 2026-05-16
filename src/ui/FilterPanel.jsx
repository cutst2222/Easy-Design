import { X } from "lucide-react";

export function FilterPanel({ topTags, activeTags, activeObscurity, obscurityLevels, hasActiveFilters, onToggleTag, onSetObscurity, onClearFilters }) {
  return (
    <section className="filterPanel">
      <div className="chipRow">
        {topTags.map((tag) => (
          <button className={activeTags.includes(tag) ? "chip active" : "chip"} key={tag} onClick={() => onToggleTag(tag)}>
            {tag}
          </button>
        ))}
      </div>

      <div className="chipRow">
        <button className={activeObscurity === "all" ? "chip active" : "chip"} onClick={() => onSetObscurity("all")}>all</button>
        {obscurityLevels.map((level) => (
          <button className={activeObscurity === level ? "chip active" : "chip"} key={level} onClick={() => onSetObscurity(level)}>
            {level}
          </button>
        ))}
        {hasActiveFilters && (
          <button className="clearFilters" onClick={onClearFilters}>
            <X size={13} /> Clear filters
          </button>
        )}
      </div>
    </section>
  );
}
