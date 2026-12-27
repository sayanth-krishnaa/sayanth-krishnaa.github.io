/** Presentation helpers for CMS content. Stored values are never changed. */

const KNOWN_NAMES: Record<string, string> = {
  nodejs: "Node.js",
  "next.js": "Next.js",
  mongodb: "MongoDB",
  typescript: "TypeScript",
  javascript: "JavaScript",
  "tailwind css": "Tailwind CSS",
  "rest apis": "REST APIs",
  html5: "HTML5",
  css3: "CSS3",
};

/** Turn all-caps CMS labels into readable case, e.g. "MONGODB" to "MongoDB". */
export function displayName(raw: string): string {
  const known = KNOWN_NAMES[raw.trim().toLowerCase()];
  if (known) return known;
  if (raw !== raw.toUpperCase()) return raw;
  const lower = raw
    .split(" ")
    // Words with digits or symbols (C1, B2, C++) are codes, not prose.
    .map((word) => (/[^A-Z-]/.test(word) ? word : word.toLowerCase()))
    .join(" ");
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

/** The CMS stores "#" for links that have not been set. */
export function realUrl(url: string | undefined): string | undefined {
  return url && url !== "#" ? url : undefined;
}
