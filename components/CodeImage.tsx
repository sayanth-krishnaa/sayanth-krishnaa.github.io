"use client";

import React, { useEffect, useRef } from "react";
import { attachCodeImage } from "@/lib/code-image";

const CONTROLS = "a, button, input, textarea, label, form";

/**
 * Decorative hero backdrop. It listens on its parent section, so the canvas
 * itself never blocks a click or a text selection.
 */
export default function CodeImage({
  src,
  phrases,
  className,
}: {
  src: string;
  phrases: string[];
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const phraseKey = phrases.join("\n");

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const picture = attachCodeImage(canvas, src, phraseKey.split("\n"));

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      const inside = event.clientY < box.bottom;
      picture.point(
        inside ? { x: event.clientX - box.left, y: event.clientY - box.top } : null
      );
    };
    const onLeave = () => picture.point(null);
    const onClick = (event: MouseEvent) => {
      const blank = !(event.target as Element).closest(CONTROLS);
      if (blank && window.getSelection()?.isCollapsed !== false) {
        picture.reveal(event.clientY - canvas.getBoundingClientRect().top);
      }
    };

    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("click", onClick);
    return () => {
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("click", onClick);
      picture.dispose();
    };
  }, [src, phraseKey]);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
