import { BookOpen, Dices, Heart, Search, Shuffle, SlidersHorizontal, Sparkles, Star, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import logo from "../assets/Screenshot 2026-05-16 182959.png";
import { allTags, obscurityLevels, styles } from "../data/styles.js";
import { getRandomItem, makePrompt, matchesStyle } from "../lib/search.js";
import { loadDesignState, saveDesignState } from "../lib/storage.js";
import { copyText, openLibrary } from "./actions.js";
import { DetailPanel } from "./DetailPanel.jsx";
import { FilterPanel } from "./FilterPanel.jsx";
import { PromptPanel } from "./PromptPanel.jsx";
import { StyleCard } from "./StyleCard.jsx";

const featuredTags = ["print", "typography", "retro", "internet", "geometry", "neon", "poster", "texture", "ui", "fashion", "experimental", "craft"];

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
  const topTags = allTags.filter((tag) => featuredTags.includes(tag)).slice(0, 12);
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

  const clearFilters = () => {
    setQuery("");
    setActiveTags([]);
    setActiveObscurity("all");
    setLikedOnly(false);
  };

  const randomStyle = () => {
    const style = getRandomItem(filtered.length ? filtered : styles);
    selectStyle(style, "generated");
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

  const cardProps = {
    mode,
    onFavorite: toggleFavorite,
    onSelect: selectStyle,
    onCopyPalette: (style) => copyText(style.palette.join(", ")),
    onOpenLibrary: openLibrary
  };

  return (
    <main className={`app ${isPopup ? "popupApp" : "libraryApp"}`}>
      <header className="appHeader">
        <div className="brandLockup">
          <img className="brandLogo" src={logo} alt="Easy Design logo" />
          <div className="brandText">
            <h1>Easy Design</h1>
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
            <Heart size={17} fill={likedOnly ? "currentColor" : "none"} /> Liked{favorites.length ? ` (${favorites.length})` : ""}
          </button>
          {isPopup && (
            <button className={`ghostButton filterToggle ${filtersOpen || hasActiveFilters ? "isActive" : ""}`} onClick={() => setFiltersOpen((open) => !open)}>
              <SlidersHorizontal size={17} /> Filters{filterCount ? ` (${filterCount})` : ""}
            </button>
          )}
        </div>
      </section>

      {(!isPopup || filtersOpen || hasActiveFilters) && (
        <FilterPanel
          topTags={topTags}
          activeTags={activeTags}
          activeObscurity={activeObscurity}
          obscurityLevels={obscurityLevels}
          hasActiveFilters={hasActiveFilters}
          onToggleTag={(tag) => setActiveTags((items) => items.includes(tag) ? items.filter((item) => item !== tag) : [...items, tag])}
          onSetObscurity={setActiveObscurity}
          onClearFilters={clearFilters}
        />
      )}

      <PromptPanel prompt={prompt} />

      {isPopup && selected && selectionSource === "generated" && (
        <section className="currentDirection">
          <div className="sectionTitle">Current direction</div>
          <StyleCard
            {...cardProps}
            style={selected}
            selected
            isFavorite={favorites.includes(selected.id)}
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
                  {...cardProps}
                  key={style.id}
                  style={style}
                  index={index}
                  selected={selectionSource === "browse" && selected?.id === style.id}
                  isFavorite={favorites.includes(style.id)}
                />
              ))}
            </div>
          ) : (
            <div className="noResults">
              <Sparkles size={20} />
              <h3>No styles found</h3>
              <p>Try a broader keyword or clear the current filters.</p>
              {hasActiveFilters && <button className="clearFilters" onClick={clearFilters}><X size={13} /> Clear filters</button>}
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
