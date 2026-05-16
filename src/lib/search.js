export const matchesStyle = (style, query, activeTags, activeObscurity) => {
  const haystack = [
    style.name,
    ...style.aliases,
    style.summary,
    style.description,
    style.era,
    style.origin,
    style.obscurity,
    ...style.tags,
    ...style.visual_traits
  ]
    .join(" ")
    .toLowerCase();

  const queryMatch = query.trim() ? haystack.includes(query.trim().toLowerCase()) : true;
  const tagMatch = activeTags.length ? activeTags.every((tag) => style.tags.includes(tag)) : true;
  const obscurityMatch = activeObscurity === "all" || style.obscurity === activeObscurity;

  return queryMatch && tagMatch && obscurityMatch;
};

export const getRandomItem = (items) => items[Math.floor(Math.random() * items.length)];

const promptSearchTargets = [
  ["Pinterest Mashup", "https://www.pinterest.com/search/pins/?q="],
  ["Behance Mashup", "https://www.behance.net/search/projects?search="],
  ["Dribbble Mashup", "https://dribbble.com/search/"],
  ["Internet Archive", "https://archive.org/search?query="],
  ["Google Images", "https://www.google.com/search?tbm=isch&q="]
];

const makeMashupLinks = (style, partner) => {
  const query = encodeURIComponent(`${style.name} ${partner.name} design style mashup reference`);
  return promptSearchTargets.map(([label, base]) => ({
    label,
    url: `${base}${query}`,
    type: "mashup-search"
  }));
};

export const makePrompt = (style, partner) => {
  const styles = partner ? [style, partner] : [style];
  const palette = [...new Set(styles.flatMap((item) => item.palette))].slice(0, 6);
  const names = styles.map((item) => item.name).join(" x ");
  const traits = [...new Set(styles.flatMap((item) => item.visual_traits))].slice(0, 5);
  const links = partner
    ? makeMashupLinks(style, partner)
    : style.reference_links.slice(0, 5);

  return {
    title: names,
    palette,
    typography: `Build type around ${traits[0]} rhythm with ${traits[1] ?? "clear"} hierarchy.`,
    layout: `Combine ${styles[0].name} composition cues${partner ? ` with ${partner.name} contrast` : ""}.`,
    texture: `Use ${traits.slice(2, 5).join(", ")} as surface and image-treatment cues.`,
    links
  };
};
