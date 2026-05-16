import { ArrowUpRight, BookOpen, Copy, Dices, ExternalLink, Heart, Search, Shuffle, SlidersHorizontal, Sparkles, Star, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { allTags, obscurityLevels, styles } from "../data/styles.js";
import { getRandomItem, makePrompt, matchesStyle } from "../lib/search.js";
import { loadDesignState, saveDesignState } from "../lib/storage.js";
import logo from "../assets/Screenshot 2026-05-16 182959.png";

const openUrl = (url) => {
  window.open(url, "_blank", "noopener,noreferrer");
};

const openLibrary = () => {
  const url = typeof chrome !== "undefined" && chrome.runtime
    ? chrome.runtime.getURL("library.html")
    : "/library.html";
  openUrl(url);
};

const copyText = async (value) => {
  await navigator.clipboard.writeText(value);
};

function Palette({ colors, large = false }) {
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

function FavoriteButton({ active, onClick }) {
  return (
    <button className={`iconButton ${active ? "isActive" : ""}`} onClick={onClick} title={active ? "Remove favorite" : "Add favorite"} aria-label={active ? "Remove favorite" : "Add favorite"}>
      <Heart size={17} fill={active ? "currentColor" : "none"} />
    </button>
  );
}

function StyleCard({ style, isFavorite, selected, mode, onFavorite, onSelect, onCopyPalette, onOpenLibrary, index = 0 }) {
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

function PromptPanel({ prompt }) {
  if (!prompt) {
    return null;
  }

  return (
    <section className="promptPanel" key={prompt.title}>
      <div>
        <p className="eyebrow">Creative prompt</p>
        <h2>{prompt.title}</h2>
      </div>
      <Palette colors={prompt.palette} large />
      <div className="promptGrid">
        <p><strong>Type</strong>{prompt.typography}</p>
        <p><strong>Layout</strong>{prompt.layout}</p>
        <p><strong>Texture</strong>{prompt.texture}</p>
      </div>
      <div className="linkRow">
        {prompt.links.slice(0, 5).map((link) => (
          <button key={`${link.label}-${link.url}`} onClick={() => openUrl(link.url)}>
            {link.label}<ExternalLink size={14} />
          </button>
        ))}
      </div>
    </section>
  );
}

function DetailPanel({ style, isFavorite, onFavorite, onClose }) {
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

export function EasyDesignApp({ mode }) {
  const isPopup = mode === "popup";
  const [query, setQuery] = useState("");
  const [activeTags, setActiveTags] = useState([]);
  const [activeObscurity, setActiveObscurity] = useState("all");
  const [selected, setSelected] = useState(styles[0]);
  const [prompt, setPrompt] = useState(() => makePrompt(styles[0]));
  const [favorites, setFavorites] = useState([]);
  const [recent, setRecent] = useState([]);
  const [hydrated, setHydrated] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectionSource, setSelectionSource] = useState("browse");
  const [likedOnly, setLikedOnly] = useState(false);

  useEffect(() => {
    loadDesignState().then((state) => {
      setFavorites(state.favorites ?? []);
      setRecent(state.recent ?? []);
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (hydrated) {
      saveDesignState({ favorites, recent });
    }
  }, [favorites, hydrated, recent]);

  const filtered = useMemo(
    () => styles.filter((style) => matchesStyle(style, query, activeTags, activeObscurity) && (!likedOnly || favorites.includes(style.id))),
    [activeObscurity, activeTags, favorites, likedOnly, query]
  );

  const visibleStyles = isPopup ? filtered.slice(0, 6) : filtered;
  const favoriteStyles = styles.filter((style) => favorites.includes(style.id)).slice(0, 6);
  const recentStyles = recent.map((id) => styles.find((style) => style.id === id)).filter(Boolean).slice(0, 6);
  const topTags = allTags.filter((tag) => ["print", "typography", "retro", "internet", "geometry", "neon", "poster", "texture", "ui", "fashion", "experimental", "craft"].includes(tag)).slice(0, 12);
  const likedCount = favorites.length;
  const hasActiveFilters = query.trim() || activeTags.length > 0 || activeObscurity !== "all" || likedOnly;
  const filterCount = activeTags.length + (activeObscurity !== "all" ? 1 : 0) + (query.trim() ? 1 : 0);

  const selectStyle = (style, source = "browse") => {
    setSelected(style);
    setPrompt(makePrompt(style));
    setSelectionSource(source);
    setRecent((items) => [style.id, ...items.filter((id) => id !== style.id)].slice(0, 12));
  };

  const toggleFavorite = (id) => {
    setFavorites((items) => items.includes(id) ? items.filter((item) => item !== id) : [id, ...items]);
  };

  const toggleTag = (tag) => {
    setActiveTags((items) => items.includes(tag) ? items.filter((item) => item !== tag) : [...items, tag]);
  };

  const clearFilters = () => {
    setQuery("");
    setActiveTags([]);
    setActiveObscurity("all");
    setLikedOnly(false);
  };

  const randomStyle = () => {
    const pool = filtered.length ? filtered : styles;
    const style = getRandomItem(pool);
    selectStyle(style, "generated");
    setPrompt(makePrompt(style));
  };

  const mashup = () => {
    const first = getRandomItem(styles);
    let second = getRandomItem(styles);
    while (second.id === first.id) {
      second = getRandomItem(styles);
    }
    selectStyle(first, "generated");
    setPrompt(makePrompt(first, second));
  };

  return (
    <main className={`app ${isPopup ? "popupApp" : "libraryApp"}`}>
      <header className="appHeader">
        <div className="brandLockup">
          <img className="brandLogo" src={logo} alt="Easy Design logo" />
          <div>
            <p className="eyebrow">Easy Design</p>
            <h1>Style discovery for graphic designers</h1>
          </div>
        </div>
        {isPopup ? (
          <button className="primaryButton" onClick={openLibrary}>
            <BookOpen size={17} /> Library
          </button>
        ) : (
          <div className="counter">{filtered.length} / {styles.length} styles</div>
        )}
      </header>

      <section className="toolbar">
        <label className="searchBox">
          <Search size={17} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search styles, tags, eras..." />
        </label>
        <div className="buttonRow">
          <button className="primaryButton" onClick={randomStyle}><Dices size={17} /> Surprise</button>
          <button className="ghostButton" onClick={mashup}><Shuffle size={17} /> Mashup</button>
          <button className={`ghostButton likedFilterToggle ${likedOnly ? "isActive" : ""}`} onClick={() => setLikedOnly((active) => !active)}>
            <Heart size={17} fill={likedOnly ? "currentColor" : "none"} /> Liked{likedCount ? ` (${likedCount})` : ""}
          </button>
          {isPopup && (
            <button className={`ghostButton filterToggle ${filtersOpen || hasActiveFilters ? "isActive" : ""}`} onClick={() => setFiltersOpen((open) => !open)}>
              <SlidersHorizontal size={17} /> Filters{filterCount ? ` (${filterCount})` : ""}
            </button>
          )}
        </div>
      </section>

      {(!isPopup || filtersOpen || hasActiveFilters) && (
        <section className="filterPanel">
          <div className="chipRow">
            {topTags.map((tag) => (
              <button className={activeTags.includes(tag) ? "chip active" : "chip"} key={tag} onClick={() => toggleTag(tag)}>
                {tag}
              </button>
            ))}
          </div>

          <div className="chipRow">
            <button className={activeObscurity === "all" ? "chip active" : "chip"} onClick={() => setActiveObscurity("all")}>all</button>
            {obscurityLevels.map((level) => (
              <button className={activeObscurity === level ? "chip active" : "chip"} key={level} onClick={() => setActiveObscurity(level)}>
                {level}
              </button>
            ))}
            {hasActiveFilters && (
              <button className="clearFilters" onClick={clearFilters}>
                <X size={13} /> Clear filters
              </button>
            )}
          </div>
        </section>
      )}

      <PromptPanel prompt={prompt} />

      {isPopup && selected && selectionSource === "generated" && (
        <section className="currentDirection">
          <div className="sectionTitle">Current direction</div>
          <StyleCard
            style={selected}
            mode={mode}
            selected
            isFavorite={favorites.includes(selected.id)}
            onFavorite={toggleFavorite}
            onSelect={selectStyle}
            onCopyPalette={(item) => copyText(item.palette.join(", "))}
            onOpenLibrary={openLibrary}
          />
        </section>
      )}

      <section className="contentGrid">
        <div className="resultsPane">
          {isPopup && favoriteStyles.length > 0 && (
            <section>
              <div className="sectionTitle"><Star size={16} /> Favorites</div>
              <div className="miniList">
                {favoriteStyles.map((style) => <button key={style.id} onClick={() => selectStyle(style)}>{style.name}</button>)}
              </div>
            </section>
          )}

          {isPopup && recentStyles.length > 0 && (
            <section>
              <div className="sectionTitle">Recent</div>
              <div className="miniList">
                {recentStyles.map((style) => <button key={style.id} onClick={() => selectStyle(style)}>{style.name}</button>)}
              </div>
            </section>
          )}

          <div className="sectionTitle">{isPopup ? "Quick matches" : "Library"}</div>
          {visibleStyles.length > 0 ? (
            <div className="cardGrid">
              {visibleStyles.map((style, index) => (
                <StyleCard
                  key={style.id}
                  style={style}
                  index={index}
                  mode={mode}
                  selected={selectionSource === "browse" && selected?.id === style.id}
                  isFavorite={favorites.includes(style.id)}
                  onFavorite={toggleFavorite}
                  onSelect={selectStyle}
                  onCopyPalette={(item) => copyText(item.palette.join(", "))}
                  onOpenLibrary={openLibrary}
                />
              ))}
            </div>
          ) : (
            <div className="noResults">
              <Sparkles size={20} />
              <h3>No styles found</h3>
              <p>Try a broader keyword or clear the current filters.</p>
              {hasActiveFilters && <button className="clearFilters" onClick={clearFilters}>Clear filters</button>}
            </div>
          )}
        </div>

        {!isPopup && (
          <DetailPanel
            style={selected}
            isFavorite={selected ? favorites.includes(selected.id) : false}
            onFavorite={toggleFavorite}
            onClose={() => setSelected(null)}
          />
        )}
      </section>
    </main>
  );
}
