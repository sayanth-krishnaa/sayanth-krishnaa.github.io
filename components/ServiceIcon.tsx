import React from "react";
import { CodeXml, LucideIcon, PencilRuler, Wrench } from "lucide-react";

/** The stock template PNGs are under 10% opaque, so they are drawn as glyphs. */
const STOCK_ICONS: { file: RegExp; glyph: LucideIcon }[] = [
  { file: /\/136378-200 /, glyph: PencilRuler },
  { file: /\/img_533288 /, glyph: CodeXml },
  { file: /\/maintenance--v3 /, glyph: Wrench },
];

export default function ServiceIcon({ icon }: { icon: string }) {
  const stock = STOCK_ICONS.find(({ file }) => file.test(icon));
  if (icon && !stock) {
    // eslint-disable-next-line @next/next/no-img-element -- CMS icons can come from any host
    return <img src={icon} alt="" loading="lazy" className="h-6 w-6 object-contain" />;
  }
  const Glyph = stock?.glyph ?? CodeXml;
  return <Glyph className="h-5 w-5 text-accent" aria-hidden="true" />;
}
