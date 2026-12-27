"use client";

import React, { useEffect, useRef, useState } from "react";
import { attachGlyphLandscape } from "@/lib/glyph-landscape";

/** Decorative 3D backdrop. It listens on its parent section and never blocks clicks. */
export default function GlyphLandscape({ src, text }: { src: string; text: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const scene = attachGlyphLandscape(canvas, src, text, () => setFailed(true));

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      scene.point({
        x: ((event.clientX - box.left) / box.width) * 2 - 1,
        y: 1 - ((event.clientY - box.top) / box.height) * 2,
      });
    };
    const onLeave = () => scene.point(null);
    const onScroll = () =>
      scene.scroll(Math.min(1, Math.max(0, window.scrollY / host.offsetHeight)));

    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    const theme = new MutationObserver(() => scene.refreshTheme());
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    return () => {
      theme.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      scene.dispose();
    };
  }, [src, text]);

  if (failed) {
    // eslint-disable-next-line @next/next/no-img-element -- CMS images can come from any host
    return <img src={src} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-60" />;
  }
  return (
    <canvas ref={ref} aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full font-mono" />
  );
}
