/**
 * Draws a picture out of small code lettering on a canvas.
 *
 * The lettering and an alternative dot-matrix version are each rendered once to
 * offscreen canvases. Frames only composite those two, and the animation loop
 * stops as soon as nothing is moving, so an idle page does no canvas work.
 */

const FONT_SIZE = 7;
const LINE_HEIGHT = 8;
const DOT_CELL = 6;
const LENS_RADIUS = 120;
const REVEAL_MS = 900;
const REVEAL_SPREAD_MS = 900;
const SAMPLE_WIDTH = 320;
/** Vertical crop position. Subjects usually sit above the middle of a picture. */
const FOCUS_Y = 0.36;

export interface CodeImageHandle {
  /** Replay the reveal outward from a height on the canvas. */
  reveal(originY: number): void;
  /** Move the dot-matrix lens, or pass null when the pointer leaves. */
  point(position: { x: number; y: number } | null): void;
  dispose(): void;
}

function makeCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
}

/** Small deterministic generator, so a resize keeps the same texture. */
function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
}

/** Crop the picture to the target shape, then stretch its tones for the theme. */
function toneImage(image: HTMLImageElement, aspect: number, light: boolean): ImageData {
  const sample = makeCanvas(SAMPLE_WIDTH, SAMPLE_WIDTH / aspect);
  const ctx = sample.getContext("2d", { willReadFrequently: true })!;
  const scale = Math.max(
    sample.width / image.naturalWidth,
    sample.height / image.naturalHeight
  );
  const width = image.naturalWidth * scale;
  const height = image.naturalHeight * scale;
  ctx.drawImage(image, (sample.width - width) / 2, (sample.height - height) * FOCUS_Y, width, height);

  const data = ctx.getImageData(0, 0, sample.width, sample.height);
  const { data: px } = data;
  const luminance = new Float32Array(px.length / 4);
  for (let i = 0; i < luminance.length; i++) {
    luminance[i] = 0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2];
  }
  const sorted = Float32Array.from(luminance).sort();
  const low = sorted[Math.floor(sorted.length * 0.03)];
  const high = sorted[Math.floor(sorted.length * 0.97)];
  const range = Math.max(1, high - low);

  for (let i = 0; i < luminance.length; i++) {
    const tone = Math.min(1, Math.max(0, (luminance[i] - low) / range));
    const target = light ? 40 + 120 * tone : 30 + 225 * tone ** 1.15;
    const gain = target / Math.max(1, luminance[i]);
    for (let c = 0; c < 3; c++) {
      // Pushing channels away from grey keeps colour readable in thin strokes.
      const saturated = luminance[i] + (px[i * 4 + c] - luminance[i]) * 1.5;
      px[i * 4 + c] = Math.min(255, Math.max(0, saturated * gain));
    }
  }
  return data;
}

function drawLettering(
  width: number,
  height: number,
  dpr: number,
  phrases: string[],
  fontFamily: string,
  tones: HTMLCanvasElement
): HTMLCanvasElement {
  const layer = makeCanvas(width * dpr, height * dpr);
  const ctx = layer.getContext("2d")!;
  ctx.scale(dpr, dpr);
  ctx.font = `500 ${FONT_SIZE}px ${fontFamily}`;
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fff";
  const random = seededRandom(0x9e3779b9);
  for (let y = LINE_HEIGHT / 2; y < height + LINE_HEIGHT; y += LINE_HEIGHT) {
    let x = -random() * 80;
    while (x < width) {
      const phrase = phrases[Math.floor(random() * phrases.length)];
      ctx.globalAlpha = 0.7 + random() * 0.3;
      ctx.fillText(phrase, x, y);
      x += ctx.measureText(phrase).width + FONT_SIZE * (0.5 + random() * 0.6);
    }
  }
  // Keep the glyph shapes, take the colour from the picture.
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-in";
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(tones, 0, 0, width, height);
  return layer;
}

function drawDots(
  width: number,
  height: number,
  dpr: number,
  data: ImageData,
  light: boolean
): HTMLCanvasElement {
  const layer = makeCanvas(width * dpr, height * dpr);
  const ctx = layer.getContext("2d")!;
  ctx.scale(dpr, dpr);
  for (let y = DOT_CELL / 2; y < height; y += DOT_CELL) {
    for (let x = DOT_CELL / 2; x < width; x += DOT_CELL) {
      const sx = Math.min(data.width - 1, Math.floor((x / width) * data.width));
      const sy = Math.min(data.height - 1, Math.floor((y / height) * data.height));
      const i = (sy * data.width + sx) * 4;
      const [r, g, b] = [data.data[i], data.data[i + 1], data.data[i + 2]];
      const tone = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      const weight = light ? 1 - tone * 0.8 : 0.25 + tone * 0.75;
      ctx.fillStyle = `rgb(${r} ${g} ${b})`;
      ctx.beginPath();
      ctx.arc(x, y, (DOT_CELL / 2) * weight, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return layer;
}

export function attachCodeImage(
  canvas: HTMLCanvasElement,
  src: string,
  phrases: string[]
): CodeImageHandle {
  const ctx = canvas.getContext("2d");
  const image = new Image();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const lens = makeCanvas(1, 1);
  let lettering: HTMLCanvasElement | undefined;
  let dots: HTMLCanvasElement | undefined;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let frame = 0;
  let buildFrame = 0;
  let disposed = false;
  let revealStart: number | null = null;
  let revealOrigin = 0;
  let pointer: { x: number; y: number } | null = null;
  let lensPosition = { x: 0, y: 0 };
  let lensStrength = 0;

  function paintLettering(now: number): void {
    if (!ctx || !lettering) return;
    if (revealStart === null) {
      ctx.drawImage(lettering, 0, 0);
      return;
    }
    const elapsed = now - revealStart;
    const strip = LINE_HEIGHT * dpr;
    const reach = Math.max(revealOrigin, height - revealOrigin, 1);
    for (let row = 0; row * strip < canvas.height; row++) {
      const distance = Math.abs(row * LINE_HEIGHT - revealOrigin) / reach;
      const t = Math.min(1, Math.max(0, (elapsed - distance * REVEAL_SPREAD_MS) / REVEAL_MS));
      if (t === 0) continue;
      const eased = 1 - (1 - t) ** 4;
      const shift = (1 - eased) * (row % 2 ? 1 : -1) * 90 * dpr;
      const y = row * strip;
      const h = Math.min(strip, canvas.height - y);
      ctx.globalAlpha = eased;
      ctx.drawImage(lettering, 0, y, canvas.width, h, shift, y, canvas.width, h);
    }
    ctx.globalAlpha = 1;
    if (elapsed >= REVEAL_MS + REVEAL_SPREAD_MS) revealStart = null;
  }

  function paintLens(): void {
    if (!ctx || !dots || lensStrength < 0.01) return;
    const r = Math.round(LENS_RADIUS * dpr);
    const x = Math.round(lensPosition.x * dpr) - r;
    const y = Math.round(lensPosition.y * dpr) - r;
    const falloff = (target: CanvasRenderingContext2D, cx: number, cy: number) => {
      const gradient = target.createRadialGradient(cx, cy, r * 0.45, cx, cy, r);
      gradient.addColorStop(0, `rgb(0 0 0 / ${lensStrength})`);
      gradient.addColorStop(1, "rgb(0 0 0 / 0)");
      return gradient;
    };

    // Fade the lettering out under the lens, then lay the dots into the gap.
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = falloff(ctx, x + r, y + r);
    ctx.fillRect(x, y, r * 2, r * 2);
    ctx.globalCompositeOperation = "source-over";

    lens.width = lens.height = r * 2;
    const lensCtx = lens.getContext("2d")!;
    lensCtx.drawImage(dots, -x, -y);
    lensCtx.globalCompositeOperation = "destination-in";
    lensCtx.fillStyle = falloff(lensCtx, r, r);
    lensCtx.fillRect(0, 0, r * 2, r * 2);
    ctx.drawImage(lens, x, y);
  }

  function paint(now: number): void {
    frame = 0;
    if (!ctx || disposed) return;
    const target = pointer ? 1 : 0;
    lensStrength += (target - lensStrength) * (reducedMotion.matches ? 1 : 0.16);
    if (pointer) {
      const follow = reducedMotion.matches ? 1 : 0.28;
      lensPosition.x += (pointer.x - lensPosition.x) * follow;
      lensPosition.y += (pointer.y - lensPosition.y) * follow;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    paintLettering(now);
    paintLens();

    const lensMoving =
      Math.abs(target - lensStrength) > 0.01 ||
      (pointer !== null &&
        Math.hypot(pointer.x - lensPosition.x, pointer.y - lensPosition.y) > 0.5);
    if (revealStart !== null || lensMoving) schedule();
  }

  function schedule(): void {
    if (frame === 0 && !disposed) frame = requestAnimationFrame(paint);
  }

  function build(): void {
    buildFrame = 0;
    if (disposed || !image.naturalWidth) return;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (width === 0 || height === 0) return;
    dpr = Math.min(window.devicePixelRatio, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const light = document.documentElement.dataset.theme === "light";
    try {
      const data = toneImage(image, width / height, light);
      const tones = makeCanvas(data.width, data.height);
      tones.getContext("2d")!.putImageData(data, 0, 0);
      const fontFamily = getComputedStyle(canvas).fontFamily;
      lettering = drawLettering(width, height, dpr, phrases, fontFamily, tones);
      dots = drawDots(width, height, dpr, data, light);
    } catch (error) {
      // A remote image without CORS headers cannot be sampled. The canvas is
      // decoration, so the hero simply stays plain.
      console.warn("Hero image could not be sampled for lettering.", error);
      return;
    }
    paint(performance.now());
  }

  function scheduleBuild(): void {
    if (buildFrame === 0 && !disposed) buildFrame = requestAnimationFrame(build);
  }

  function reveal(originY: number): void {
    if (reducedMotion.matches || !lettering) return;
    revealOrigin = originY;
    revealStart = performance.now();
    schedule();
  }

  if (/^https?:/.test(src)) image.crossOrigin = "anonymous";
  image.onload = async () => {
    // Without this the first render can fall back to a system typeface.
    await document.fonts.ready;
    if (disposed) return;
    build();
    reveal(height);
  };
  image.src = src;

  const resizeObserver = new ResizeObserver(scheduleBuild);
  resizeObserver.observe(canvas);
  const themeObserver = new MutationObserver(scheduleBuild);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  return {
    reveal,
    point(position) {
      if (position && !pointer && lensStrength < 0.05) lensPosition = { ...position };
      pointer = position;
      schedule();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      cancelAnimationFrame(buildFrame);
      image.onload = null;
      resizeObserver.disconnect();
      themeObserver.disconnect();
    },
  };
}
