import { ExternalLink } from "lucide-react";
import { openUrl } from "./actions.js";
import { Palette } from "./Palette.jsx";

export function PromptPanel({ prompt }) {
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
