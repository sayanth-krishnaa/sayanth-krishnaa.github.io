/**
 * Turns a picture into a 3D landscape of glowing characters (WebGL2).
 *
 * Every character is one point sprite in a single draw call. The glyph atlas
 * keeps a crisp letter in the red channel and a blurred halo in the green one,
 * so additive blending produces bloom without any post-processing pass.
 *
 * On a light page light cannot be added, so the same scene is printed instead:
 * letters absorb light from the paper and halos become stains around them.
 *
 * The loop only runs while the canvas is on screen and the tab is visible.
 * With reduced motion the camera stays still and frames are drawn on demand.
 */

const FIRST_CHAR = 32;
const CHAR_COUNT = 96;
const ATLAS_COLUMNS = 16;
const ATLAS_CELL = 64;
const ATLAS_FONT = 36;
const PLANE_HEIGHT = 2.3;
/** The plane is wider than the view so its edges stay hidden as the camera moves. */
const OVERSCAN = 1.45;
/** Vertical crop. Subjects usually sit above the middle of a picture. */
const FOCUS_Y = 0.34;
const FOV = Math.tan((42 * Math.PI) / 360);
const REVEAL_SECONDS = 2.4;
const EMBER_COUNT = 900;
/** Seeds at or above this mark letters that have broken loose from the picture. */
const EMBER_SEED = 2;

const VERTEX = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPosition;
layout(location=1) in vec4 aColor;
layout(location=2) in vec2 aGlyph;
uniform mat4 uViewProjection;
uniform vec3 uLight;
uniform float uTime, uReveal, uScroll, uPointScale;
out vec3 vColor;
out float vGlow;
out float vFade;
flat out float vChar;

void main() {
  vec3 p = aPosition;
  bool ember = aGlyph.y >= ${EMBER_SEED}.0;
  float seed = fract(aGlyph.y);
  float heat = aColor.a;
  float life = 1.0;

  // Embers rise off the ridges toward the viewer, then start over.
  if (ember) {
    float age = fract(seed * 17.0 + uTime * (0.035 + seed * 0.05));
    p += vec3(sin(age * 7.0 + seed * 40.0) * 0.09, age * 0.65, age * 1.15);
    life = smoothstep(0.0, 0.12, age) * (1.0 - smoothstep(0.55, 1.0, age));
  }

  // A slow swell, stronger near the viewer where the ground curves forward.
  p.z += sin(p.x * 2.1 + uTime * 0.55 + p.y * 3.0) * (0.012 + 0.05 * smoothstep(0.1, -1.0, p.y));

  // The cursor is a light that also lifts the letters under it.
  float d = distance(p.xy, uLight.xy);
  float light = exp(-d * d * 7.0) * uLight.z;
  p.z += light * 0.2;

  // A band of light crosses the scene every few seconds.
  float sweep = fract(uTime * 0.07) * 7.0 - 3.5;
  float band = exp(-pow(p.x + p.y * 0.5 - sweep, 2.0) * 9.0);

  // Letters fly in from the front, left to right.
  float start = (p.x / 6.0 + 0.5) * 0.45 + seed * 0.15;
  float t = clamp((uReveal - start) / 0.4, 0.0, 1.0);
  float settled = 1.0 - pow(1.0 - t, 4.0);
  p += (1.0 - settled) * vec3((seed - 0.5) * 1.2, -0.5 + seed * 0.4, 1.3);

  // Scrolling pulls the scene apart so the page appears to pass through it.
  float scatter = uScroll * uScroll;
  p.z += scatter * (0.5 + seed * 1.9);
  p.xy *= 1.0 + scatter * seed * 0.7;

  gl_Position = uViewProjection * vec4(p, 1.0);
  gl_PointSize = uPointScale * (ember ? 0.8 : 1.0) / gl_Position.w;
  vColor = aColor.rgb;
  vGlow = heat * 2.4 + light * 1.8 + band * 0.7 * (0.25 + heat);
  vFade = settled * life * (1.0 - smoothstep(0.55, 1.0, uScroll));
  vChar = aGlyph.x;
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uAtlas;
uniform bool uPaper;
in vec3 vColor;
in float vGlow;
in float vFade;
flat in float vChar;
out vec4 color;

void main() {
  vec2 cell = vec2(mod(vChar, ${ATLAS_COLUMNS}.0), floor(vChar / ${ATLAS_COLUMNS}.0));
  vec2 uv = (cell + gl_PointCoord) / vec2(${ATLAS_COLUMNS}.0, ${CHAR_COUNT / ATLAS_COLUMNS}.0);
  vec2 ink = texture(uAtlas, uv).rg;
  if (uPaper) {
    float peak = max(max(vColor.r, vColor.g), max(vColor.b, 0.001));
    vec3 stain = max(pow(vColor / peak, vec3(3.0)), vec3(0.0, 0.36, 0.08));
    // Dark parts of the picture print heavily, bright parts lightly.
    float weight = min(1.0, mix(0.8, 0.3, smoothstep(0.14, 0.5, peak)) + vGlow * 0.5);
    vec3 letter = mix(vec3(0.12, 0.1, 0.1), stain * 0.85, min(1.0, vGlow * 0.6));
    vec3 absorbed = (1.0 - letter) * weight * ink.r + (1.0 - stain) * ink.g * vGlow * 0.3;
    color = vec4(absorbed * vFade, 1.0);
    return;
  }
  vec3 core = mix(vColor, vec3(1.0), min(0.55, vGlow * 0.22)) * (0.6 + vGlow * 0.7);
  color = vec4((core * ink.r + vColor * ink.g * vGlow * 0.8) * vFade, 1.0);
}`;

export interface GlyphLandscapeHandle {
  /** Pointer in normalised device coordinates, or null when it leaves. */
  point(position: { x: number; y: number } | null): void;
  /** How far the hero has scrolled away, from 0 to 1. */
  scroll(progress: number): void;
  /** Read the page theme again after it changed. */
  refreshTheme(): void;
  dispose(): void;
}

type Vec3 = [number, number, number];
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const normalize = (a: Vec3): Vec3 => {
  const length = Math.hypot(...a);
  return [a[0] / length, a[1] / length, a[2] / length];
};

function buildAtlas(fontFamily: string): ImageData {
  const canvas = document.createElement("canvas");
  canvas.width = ATLAS_COLUMNS * ATLAS_CELL;
  canvas.height = (CHAR_COUNT / ATLAS_COLUMNS) * ATLAS_CELL;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.font = `500 ${ATLAS_FONT}px ${fontFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fff";

  const drawAll = (offset: number) => {
    for (let i = 0; i < CHAR_COUNT; i++) {
      ctx.fillText(
        String.fromCharCode(FIRST_CHAR + i),
        ((i % ATLAS_COLUMNS) + 0.5) * ATLAS_CELL - offset,
        (Math.floor(i / ATLAS_COLUMNS) + 0.5) * ATLAS_CELL
      );
    }
  };
  drawAll(0);
  const crisp = ctx.getImageData(0, 0, canvas.width, canvas.height);

  // Draw the text off-canvas and keep only its shadow: a blur Safari supports.
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const offset = canvas.width * 2;
  ctx.shadowColor = "#fff";
  ctx.shadowBlur = 16;
  ctx.shadowOffsetX = offset;
  drawAll(offset);
  drawAll(offset);
  const halo = ctx.getImageData(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < crisp.data.length; i += 4) {
    crisp.data[i] = crisp.data[i + 3];
    crisp.data[i + 1] = halo.data[i + 3];
    crisp.data[i + 2] = 0;
    crisp.data[i + 3] = 255;
  }
  return crisp;
}

/** Crop the picture to the plane, at one pixel per character. */
function sampleImage(image: HTMLImageElement, columns: number, rows: number, aspect: number) {
  const canvas = document.createElement("canvas");
  canvas.width = columns;
  canvas.height = rows;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const imageAspect = image.naturalWidth / image.naturalHeight;
  let sw = image.naturalWidth;
  let sh = image.naturalHeight;
  if (imageAspect > aspect) sw = sh * aspect;
  else sh = sw / aspect;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(
    image,
    (image.naturalWidth - sw) / 2,
    (image.naturalHeight - sh) * FOCUS_Y,
    sw,
    sh,
    0,
    0,
    columns,
    rows
  );
  return ctx.getImageData(0, 0, columns, rows).data;
}

/** Interleaved vertices: position (3 floats), colour + heat (4 bytes), glyph, seed. */
function buildGeometry(image: HTMLImageElement, text: string, aspect: number, rows: number) {
  const width = PLANE_HEIGHT * aspect;
  const rowHeight = PLANE_HEIGHT / rows;
  const columns = Math.floor(width / (rowHeight * 0.6));
  const pixels = sampleImage(image, columns, rows, aspect);
  const count = columns * rows;

  const tones = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    tones[i] =
      0.2126 * pixels[i * 4] + 0.7152 * pixels[i * 4 + 1] + 0.0722 * pixels[i * 4 + 2];
  }
  const sorted = Float32Array.from(tones).sort();
  const low = sorted[Math.floor(count * 0.03)];
  const range = Math.max(1, sorted[Math.floor(count * 0.97)] - low);
  for (let i = 0; i < count; i++) {
    tones[i] = Math.min(1, Math.max(0, (tones[i] - low) / range));
  }

  // Average the neighbourhood so relief follows shapes, not single pixels.
  const smooth = new Float32Array(count);
  const at = (values: Float32Array, column: number, row: number) =>
    values[
      Math.min(rows - 1, Math.max(0, row)) * columns + Math.min(columns - 1, Math.max(0, column))
    ];
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / columns);
    const column = i % columns;
    let sum = 0;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -2; dx <= 2; dx += 2) sum += at(tones, column + dx, row + dy);
    }
    smooth[i] = sum / 9;
  }

  const buffer = new ArrayBuffer((count + EMBER_COUNT) * 24);
  const floats = new Float32Array(buffer);
  const bytes = new Uint8Array(buffer);
  const ridges: number[] = [];
  let written = 0;
  let cursor = 0;
  for (let row = 0; row < rows; row++) {
    // Start each row elsewhere in the text so words do not line up in columns.
    cursor = (row * 137) % text.length;
    for (let column = 0; column < columns; column++) {
      const code = text.charCodeAt(cursor++ % text.length) - FIRST_CHAR;
      if (code <= 0 || code >= CHAR_COUNT) continue;
      const i = row * columns + column;
      const down = (row + 0.5) / rows;
      const floor = Math.max(0, down - 0.55);
      // Heat gathers where light meets dark, so outlines burn and flat areas rest.
      const edge = Math.hypot(
        at(smooth, column + 2, row) - at(smooth, column - 2, row),
        at(smooth, column, row + 1) - at(smooth, column, row - 1)
      );
      const heat = Math.min(1, Math.max(0, edge - 0.08) * 1.9);
      const tone = tones[i];

      const f = written * 6;
      floats[f] = ((column + 0.5) / columns - 0.5) * width;
      floats[f + 1] = (0.5 - down) * PLANE_HEIGHT;
      floats[f + 2] = (1 - smooth[i]) * 0.75 + floor * floor * 4.2 - 0.5;
      const luminance = Math.max(
        1,
        0.2126 * pixels[i * 4] + 0.7152 * pixels[i * 4 + 1] + 0.0722 * pixels[i * 4 + 2]
      );
      const gain = (34 + 105 * tone ** 1.6 + 110 * heat) / luminance;
      for (let c = 0; c < 3; c++) {
        const saturated = luminance + (pixels[i * 4 + c] - luminance) * 2.1;
        bytes[written * 24 + 12 + c] = Math.min(255, Math.max(0, saturated * gain));
      }
      bytes[written * 24 + 15] = heat * 255;
      floats[f + 4] = code;
      floats[f + 5] = Math.random();
      if (heat > 0.35) ridges.push(written);
      written++;
    }
  }

  // Embers are copies of ridge letters; the shader sets them adrift.
  for (let n = 0; n < EMBER_COUNT && ridges.length > 0; n++) {
    const source = ridges[Math.floor(Math.random() * ridges.length)] * 24;
    bytes.copyWithin(written * 24, source, source + 24);
    bytes[written * 24 + 15] = 150;
    floats[written * 6 + 5] = EMBER_SEED + Math.random() * 0.999;
    written++;
  }
  return { data: new Uint8Array(buffer, 0, written * 24), count: written, rowHeight };
}

function createProgram(gl: WebGL2RenderingContext): WebGLProgram {
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) || "Hero shader did not link");
  }
  return program;
}

/** Calls onFail when the scene cannot be drawn, so the page can show the picture. */
export function attachGlyphLandscape(
  canvas: HTMLCanvasElement,
  src: string,
  text: string,
  onFail: () => void
): GlyphLandscapeHandle {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false });
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const image = new Image();
  let disposed = false;
  let ready = false;
  let onScreen = true;
  let frame = 0;
  let resizeFrame = 0;
  let vertexCount = 0;
  let rowHeight = 0;
  let uniforms: Record<string, WebGLUniformLocation | null> = {};
  let vertexBuffer: WebGLBuffer | null = null;
  let previous = 0;
  let time = 0;
  let reveal = 0;
  let scrollProgress = 0;
  let pointer: { x: number; y: number } | null = null;
  const camera = { x: 0, y: 0 };
  const light = { x: 0, y: 0, strength: 0 };

  function setup(): void {
    if (!gl) return;
    const program = createProgram(gl);
    gl.useProgram(program);
    uniforms = Object.fromEntries(
      ["uViewProjection", "uLight", "uTime", "uReveal", "uScroll", "uPointScale", "uPaper"].map((name) => [
        name,
        gl.getUniformLocation(program, name),
      ])
    );

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      buildAtlas(getComputedStyle(canvas).fontFamily)
    );
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

    vertexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, true, 24, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 24, 16);

    gl.enable(gl.BLEND);
    applyTheme();
  }

  function applyTheme(): void {
    if (!gl) return;
    const paper = document.documentElement.dataset.theme === "light";
    gl.uniform1i(uniforms.uPaper, paper ? 1 : 0);
    if (paper) gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_COLOR);
    else gl.blendFunc(gl.ONE, gl.ONE);
    const [r, g, b] = getComputedStyle(canvas)
      .getPropertyValue("--canvas")
      .trim()
      .split(" ")
      .map((channel) => Number(channel) / 255);
    gl.clearColor(r, g, b, 1);
  }

  function resize(): void {
    resizeFrame = 0;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!gl || disposed || !image.naturalWidth || width === 0 || height === 0) return;
    const dpr = Math.min(window.devicePixelRatio, 1.75);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const rows = Math.round(Math.min(104, Math.max(64, height / 8.5)));
    const aspect = Math.max(1.1, (width / height) * OVERSCAN);
    const geometry = buildGeometry(image, text, aspect, rows);
    gl.bufferData(gl.ARRAY_BUFFER, geometry.data, gl.STATIC_DRAW);
    vertexCount = geometry.count;
    rowHeight = geometry.rowHeight;
    schedule();
  }

  function draw(now: number): void {
    frame = 0;
    if (!gl || !ready || disposed) return;
    const still = reducedMotion.matches;
    const delta = previous ? Math.min(0.05, (now - previous) / 1000) : 0;
    previous = now;
    if (still) reveal = 1;
    else {
      time += delta;
      reveal = Math.min(1, reveal + delta / REVEAL_SECONDS);
    }
    const ease = (rate: number) => (still ? 1 : 1 - Math.exp(-delta * rate));

    // Without a pointer (phones, or before the first move) the camera drifts.
    const aimX = still ? 0 : pointer ? pointer.x : Math.sin(time * 0.22) * 0.55;
    const aimY = still ? 0 : pointer ? pointer.y : Math.sin(time * 0.17) * 0.3;
    camera.x += (aimX - camera.x) * ease(2.5);
    camera.y += (aimY - camera.y) * ease(2.5);

    const eye: Vec3 = [
      camera.x * 0.8,
      -0.34 + camera.y * 0.26 + scrollProgress * 0.25,
      2.55 - scrollProgress * 0.9,
    ];
    const target: Vec3 = [camera.x * 0.08, -0.06, 0];
    const forward = normalize([target[0] - eye[0], target[1] - eye[1], target[2] - eye[2]]);
    const right = normalize(cross(forward, [0, 1, 0]));
    const up = cross(right, forward);
    const aspect = canvas.width / canvas.height;

    // Aim the light where the cursor ray meets the picture plane.
    if (pointer) {
      const ray = [0, 1, 2].map(
        (i) => forward[i] + right[i] * pointer!.x * FOV * aspect + up[i] * pointer!.y * FOV
      );
      const distance = -eye[2] / ray[2];
      const x = eye[0] + ray[0] * distance;
      const y = eye[1] + ray[1] * distance;
      if (light.strength < 0.02) Object.assign(light, { x, y });
      light.x += (x - light.x) * ease(9);
      light.y += (y - light.y) * ease(9);
    }
    light.strength += ((pointer ? 1 : 0) - light.strength) * ease(5);

    // Column-major view-projection with near 0.05 and far 20.
    const sx = 1 / (FOV * aspect);
    const sy = 1 / FOV;
    const a = -(20 + 0.05) / (20 - 0.05);
    const b = (-2 * 20 * 0.05) / (20 - 0.05);
    const tx = -dot(right, eye);
    const ty = -dot(up, eye);
    const tz = dot(forward, eye);
    const matrix = new Float32Array(16);
    for (let i = 0; i < 3; i++) {
      matrix[i * 4] = right[i] * sx;
      matrix[i * 4 + 1] = up[i] * sy;
      matrix[i * 4 + 2] = -forward[i] * a;
      matrix[i * 4 + 3] = forward[i];
    }
    matrix[12] = tx * sx;
    matrix[13] = ty * sy;
    matrix[14] = tz * a + b;
    matrix[15] = -tz;

    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniformMatrix4fv(uniforms.uViewProjection, false, matrix);
    gl.uniform3f(uniforms.uLight, light.x, light.y, light.strength);
    gl.uniform1f(uniforms.uTime, time);
    gl.uniform1f(uniforms.uReveal, reveal);
    gl.uniform1f(uniforms.uScroll, still ? 0 : scrollProgress);
    gl.uniform1f(
      uniforms.uPointScale,
      (rowHeight * 0.95 * (ATLAS_CELL / ATLAS_FONT) * canvas.height * sy) / 2
    );
    gl.drawArrays(gl.POINTS, 0, vertexCount);
    if (!still) schedule();
  }

  function schedule(): void {
    if (frame === 0 && ready && onScreen && !document.hidden && !disposed) {
      frame = requestAnimationFrame(draw);
    }
  }

  function resume(): void {
    // Skip the time spent hidden instead of jumping ahead.
    previous = 0;
    schedule();
  }

  function start(): void {
    try {
      setup();
      ready = true;
      resize();
    } catch (error) {
      ready = false;
      console.warn("The 3D hero is unavailable; showing the picture instead.", error);
      onFail();
    }
  }

  const onLost = (event: Event) => {
    event.preventDefault();
    ready = false;
  };
  const scheduleResize = () => {
    if (resizeFrame === 0) resizeFrame = requestAnimationFrame(resize);
  };
  const resizeObserver = new ResizeObserver(scheduleResize);
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    resume();
  });

  if (!gl) {
    onFail();
  } else {
    // A remote picture must allow cross-origin reads to be sampled.
    if (/^https?:/.test(src)) image.crossOrigin = "anonymous";
    image.onload = async () => {
      await document.fonts.ready;
      if (disposed) return;
      start();
      resizeObserver.observe(canvas);
      visibility.observe(canvas);
    };
    image.onerror = onFail;
    image.src = src;
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", start);
    document.addEventListener("visibilitychange", resume);
    reducedMotion.addEventListener("change", resume);
  }

  return {
    point(position) {
      pointer = position;
      schedule();
    },
    scroll(progress) {
      scrollProgress = progress;
      schedule();
    },
    refreshTheme() {
      if (!ready) return;
      applyTheme();
      schedule();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      cancelAnimationFrame(resizeFrame);
      image.onload = image.onerror = null;
      resizeObserver.disconnect();
      visibility.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", start);
      document.removeEventListener("visibilitychange", resume);
      reducedMotion.removeEventListener("change", resume);
      gl?.deleteBuffer(vertexBuffer);
    },
  };
}
