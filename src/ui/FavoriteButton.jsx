import { Heart } from "lucide-react";

export function FavoriteButton({ active, onClick }) {
  return (
    <button
      className={`iconButton ${active ? "isActive" : ""}`}
      onClick={onClick}
      title={active ? "Remove favorite" : "Add favorite"}
      aria-label={active ? "Remove favorite" : "Add favorite"}
    >
      <Heart size={17} fill={active ? "currentColor" : "none"} />
    </button>
  );
}
