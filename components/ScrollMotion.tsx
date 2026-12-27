"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

/**
 * Scroll animations for the public page. Elements opt in with data-reveal:
 *   title  letters tip up into place
 *   read   words light up as they are scrolled through
 *   rise   the block fades up
 * Without JavaScript or with reduced motion everything is simply visible.
 */
export default function ScrollMotion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const media = gsap.matchMedia();
    let cancelled = false;

    // Splitting before the web font arrives would measure the wrong letters.
    document.fonts.ready.then(() => {
      if (cancelled) return;
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector);
        const splits: SplitText[] = [];

        all('[data-reveal="title"]').forEach((title) => {
          const split = new SplitText(title, { type: "chars" });
          splits.push(split);
          gsap.from(split.chars, {
            opacity: 0,
            yPercent: 70,
            rotateX: -90,
            transformPerspective: 500,
            duration: 0.6,
            stagger: 0.03,
            ease: "power3.out",
            scrollTrigger: { trigger: title, start: "top 88%" },
          });
        });

        all('[data-reveal="read"]').forEach((text) => {
          // Whole words stay readable to screen readers, so no aria rewrite.
          const split = new SplitText(text, { type: "words", tag: "span", aria: "none" });
          splits.push(split);
          gsap.from(split.words, {
            opacity: 0.18,
            stagger: 0.1,
            ease: "none",
            scrollTrigger: { trigger: text, start: "top 85%", end: "bottom 60%", scrub: true },
          });
        });

        all('[data-reveal="rise"]').forEach((block) => {
          gsap.from(block, {
            opacity: 0,
            y: 32,
            duration: 0.6,
            ease: "power3.out",
            clearProps: "opacity,transform",
            scrollTrigger: { trigger: block, start: "top 90%" },
          });
        });

        // The keyboard starts edge-on and turns to face the reader.
        gsap.fromTo(
          ".keyboard-deck",
          { "--turn": "42deg" },
          {
            "--turn": "0deg",
            ease: "none",
            scrollTrigger: { trigger: ".keyboard", start: "top 100%", end: "top 45%", scrub: true },
          }
        );
        gsap.from(".key", {
          opacity: 0,
          y: -50,
          duration: 0.45,
          stagger: 0.025,
          ease: "back.out(1.7)",
          clearProps: "opacity,transform",
          scrollTrigger: { trigger: ".keyboard", start: "top 75%" },
        });

        return () => splits.forEach((split) => split.revert());
      });
    });

    return () => {
      cancelled = true;
      media.revert();
    };
  }, []);

  return null;
}
