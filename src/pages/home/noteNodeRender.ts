// Shared canvas sizing, animated WebGL bead cloud (with 2D fallback),
// pixel-dither bands, dot-matrix role glyphs, and contact dot wave.
// Zero external dependencies; designed for deterministic cleanup in React.

export const clamp = (x: number): number => Math.min(1, Math.max(0, x));
export const smooth = (x: number): number => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};

const { sin, cos, PI, hypot, exp } = Math;

export interface PointerState {
  x: number;
  y: number;
  strength: number;
  target: number;
}

export interface CanvasSurface {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext | null;
  ctx: CanvasRenderingContext2D | null;
  bleed: number;
  w: number;
  h: number;
  dpr: number;
  points?: Float32Array;
  sphere?: HTMLCanvasElement;
  limeSphere?: HTMLCanvasElement;
  chromeCache?: {
    w: number;
    h: number;
    dpr: number;
    base: HTMLCanvasElement;
    work: HTMLCanvasElement;
  };
  mouse?: PointerState;
  release?: () => void;
  resize: () => void;
}

export type BeadDrawFn = (points: Float32Array, count: number) => void;

export function createSurface(
  canvas: HTMLCanvasElement,
  bleed = 0,
  gpu = false
): CanvasSurface {
  const gl = gpu
    ? (canvas.getContext('webgl', {
        alpha: true,
        antialias: false,
        depth: false,
        premultipliedAlpha: true,
      }) as WebGLRenderingContext | null)
    : null;
  const ctx = gl ? null : canvas.getContext('2d');
  const s: CanvasSurface = {
    canvas,
    gl,
    ctx,
    bleed,
    w: 0,
    h: 0,
    dpr: 1,
    resize: () => {
      const { width, height } = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (
        !width ||
        !height ||
        (width === s.w + 2 * bleed &&
          height === s.h + 2 * bleed &&
          s.dpr === dpr)
      ) {
        return;
      }
      s.w = width - 2 * bleed;
      s.h = height - 2 * bleed;
      s.dpr = dpr;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      if (gl) {
        gl.viewport(0, 0, canvas.width, canvas.height);
      } else if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, bleed * dpr, bleed * dpr);
      }
    },
  };
  return s;
}

export function createBeadRenderer(s: CanvasSurface): BeadDrawFn {
  const { gl, ctx, canvas, bleed } = s;

  if (!gl) {
    // Software 2D fallback: cache lit sphere sprite once to avoid per-frame gradients.
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 64;
    const ink = sprite.getContext('2d');
    if (ink) {
      const g = ink.createRadialGradient(21, 16, 0, 32, 32, 32);
      const stops: Array<[number, string]> = [
        [0, '#999'],
        [0.24, '#444'],
        [0.53, '#272727'],
        [0.9, '#151515'],
        [1, '#222'],
      ];
      for (const [offset, color] of stops) g.addColorStop(offset, color);
      ink.fillStyle = g;
      ink.beginPath();
      ink.arc(32, 32, 32, 0, 2 * PI);
      ink.fill();
    }
    return (points: Float32Array, count: number) => {
      if (!ctx) return;
      ctx.clearRect(-bleed, -bleed, s.w + bleed * 2, s.h + bleed * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.133)';
      ctx.beginPath();
      for (let i = 0; i < count; i += 3) {
        const x = points[i];
        const y = points[i + 1];
        const r = points[i + 2];
        if (r > 2) {
          ctx.moveTo(x + r * 1.5, y + r);
          ctx.arc(x + r * 0.5, y + r, r, 0, 2 * PI);
        }
      }
      ctx.fill();
      for (let i = 0; i < count; i += 3) {
        const r = points[i + 2];
        if (r > 0.15) {
          ctx.drawImage(sprite, points[i] - r, points[i + 1] - r, r * 2, r * 2);
        }
      }
    };
  }

  const program = gl.createProgram();
  if (!program) {
    return () => {};
  }

  const attachShader = (type: number, source: string) => {
    const obj = gl.createShader(type);
    if (!obj) throw new Error('Unable to create WebGL shader');
    gl.shaderSource(obj, source);
    gl.compileShader(obj);
    if (!gl.getShaderParameter(obj, gl.COMPILE_STATUS)) {
      const info = gl.getShaderInfoLog(obj) || 'Shader compile error';
      gl.deleteShader(obj);
      throw new Error(info);
    }
    gl.attachShader(program, obj);
    gl.deleteShader(obj);
  };

  attachShader(
    gl.VERTEX_SHADER,
    `
    attribute vec3 point;
    uniform vec2 bounds;
    uniform float pixel, padding;
    uniform mediump float shadow;
    varying mediump float radius, size;
    void main() {
      vec2 p = point.xy + padding + shadow * point.z * vec2(0.64, 1.05);
      gl_Position = vec4((p / bounds * 2.0 - 1.0) * vec2(1.0, -1.0), 0.0, 1.0);
      radius = point.z * pixel;
      size = ceil(2.0 * radius * (1.0 + 1.15 * shadow) + 2.0);
      gl_PointSize = size;
    }
  `
  );

  attachShader(
    gl.FRAGMENT_SHADER,
    `
    precision mediump float;
    uniform float shadow;
    varying mediump float radius, size;
    void main() {
      vec2 uv = (gl_PointCoord - 0.5) * size;
      float d = length(uv);
      if (shadow > 0.5) {
        float a = 0.23 * smoothstep(1.0, 4.0, radius) * exp(-1.35 * d * d / max(0.01, radius * radius));
        gl_FragColor = vec4(0.0, 0.0, 0.0, a);
      } else {
        float a = clamp(radius + 0.5 - d, 0.0, 1.0) * min(1.0, radius * 1.8);
        vec2 n = uv / max(radius, 0.1);
        float z = sqrt(max(0.0, 1.0 - dot(n, n)));
        float lambert = max(0.0, dot(vec3(n, z), normalize(vec3(-0.38, -0.68, 0.63))));
        float light = 0.07 + 0.16 * pow(lambert, 1.4) + 0.32 * exp(-19.0 * dot(n + vec2(0.3, 0.43), n + vec2(0.3, 0.43))) + 0.053 * pow(1.0 - z, 2.0);
        gl_FragColor = vec4(vec3(light) * a, a);
      }
    }
  `
  );

  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program) || 'Program link error';
    gl.deleteProgram(program);
    throw new Error(info);
  }

  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  const attrib = gl.getAttribLocation(program, 'point');
  gl.enableVertexAttribArray(attrib);
  gl.vertexAttribPointer(attrib, 3, gl.FLOAT, false, 0, 0);

  const uBounds = gl.getUniformLocation(program, 'bounds');
  const uPixel = gl.getUniformLocation(program, 'pixel');
  const uPadding = gl.getUniformLocation(program, 'padding');
  const uShadow = gl.getUniformLocation(program, 'shadow');
  gl.uniform1f(uPadding, bleed);

  s.release = () => {
    if (buffer) gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  };

  return (points: Float32Array, count: number) => {
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uBounds, canvas.width / s.dpr, canvas.height / s.dpr);
    gl.uniform1f(uPixel, s.dpr);
    gl.bufferData(gl.ARRAY_BUFFER, points.subarray(0, count), gl.DYNAMIC_DRAW);
    for (const pass of [1, 0]) {
      gl.uniform1f(uShadow, pass);
      gl.drawArrays(gl.POINTS, 0, count / 3);
    }
  };
}

export function drawHeroFrame(
  s: CanvasSurface,
  draw: BeadDrawFn,
  time: number,
  scroll: number,
  mobile: boolean,
  mouse: PointerState
): void {
  const cols = Math.max(1, Math.round(s.w / (mobile ? 10 : 19)));
  const step = s.w / cols;
  const rows = Math.max(1, Math.floor(s.h / step));
  if (!s.points || s.points.length < cols * rows * 3) {
    s.points = new Float32Array(cols * rows * 3);
  }
  let n = 0;
  for (let j = 0; j < rows; j++) {
    for (let k = 0; k < cols; k++) {
      const x = (k + 0.5) * step;
      const y = s.h / 2 + (j - (rows - 1) / 2) * step;
      const u = x / s.h;
      const v = y / s.h;
      const r = u - time * 0.29;
      const bend =
        0.48 * sin(5.4 * v + 3 * r + 0.54 * time) +
        0.19 * cos(13 * v - 5 * r - time * 0.13) +
        0.12 * sin(r * 11 + v * 8);
      const crest = 0.5 + 0.5 * cos(u * 7 - 2.4 * time - 2.3 + bend);
      const turbulence =
        0.5 +
        0.21 * cos(5 * v + 4.5 * r) +
        0.12 * sin(10 * r - 4 * v + time * 0.4) +
        0.08 * sin(16 * v + 8 * r);
      const dx = (x - mouse.x) / (0.24 * s.h);
      const dy = (y - mouse.y) / (0.24 * s.h);
      const pull = mouse.strength * exp(-dx * dx - dy * dy);
      const wave =
        (0.44 * turbulence + 0.75 * crest * crest) *
        (1 - smooth((scroll - 0.66) / 0.34));
      const amount = clamp(
        Math.max(j === Math.floor(rows / 2) ? smooth(scroll) : 0, wave) +
          pull * 0.5
      );
      s.points[n++] = x + dx * pull * step * 1.4;
      s.points[n++] = y + dy * pull * step * 1.4;
      s.points[n++] = step * 0.46 * Math.pow(amount, 1.6) * (1 + 0.18 * pull);
    }
  }
  draw(s.points, n);
}

const TICKER_CHARS =
  'NOTENODE · BMSIT&M · SYLLABUS · +50 XP · VERIFIED · Q&A · ';

export function drawPixelBand(
  s: CanvasSurface,
  t: number,
  progress: number,
  mobile: boolean
): void {
  const c = s.ctx;
  if (!c) return;
  const { w, h } = s;
  const d = mobile ? 9 : 14;
  c.fillStyle = '#fafaf8';
  c.fillRect(0, 0, w, h);
  c.font = `bold ${d * 0.65}px CNSLMono, ui-monospace, monospace`;

  for (let i = 0; i < w / d; i++) {
    const x = i * d;
    const f = i * 0.41 + t * 0.7;
    const peak =
      0.53 +
      0.09 * sin(f) +
      0.07 * sin(2.41 * f) +
      0.055 * sin(5.1 * f) +
      0.09 * cos(0.17 * f) +
      (0.52 - progress) * 0.25;
    const edge = Math.round((peak * h) / d);
    c.fillStyle = '#0f0f0f';
    c.fillRect(x, 0, d, edge * d);

    for (let b = -7; b <= 7; b++) {
      const y = (edge + b) * d;
      const k = Math.abs(sin(214 * i + 37 * b + Math.floor(2 * t)) * 173.23) % 1;
      if (k < 0.55 - Math.abs(b) * 0.08) {
        c.fillStyle = b < 0 ? '#fafaf8' : '#0f0f0f';
        c.fillRect(x, y, d, d);
      }
      if (k > 0.45 + Math.abs(b) * 0.075) {
        c.fillStyle = b < 0 ? '#fafaf8' : '#0f0f0f';
        const ch = TICKER_CHARS[(i * 3 + b + 64) % TICKER_CHARS.length];
        c.fillText(ch, x + d * 0.21, y + d * 0.8);
      }
    }
  }
}

type Segment = [number, number, number, number];

// Minimalist line-segment silhouettes for the dot-matrix center band:
// Tab 0 (For Students): Open syllabus notebook / node
const STUDENTS_GLYPH: Segment[] = [
  [-12, -6.5, -1, -4.5],
  [-1, -4.5, -1, 6.5],
  [-1, 6.5, -12, 4.5],
  [-12, 4.5, -12, -6.5],
  [1, -4.5, 12, -6.5],
  [12, -6.5, 12, 4.5],
  [12, 4.5, 1, 6.5],
  [1, 6.5, 1, -4.5],
  [-9, -1.5, -4, -0.6],
  [-9, 1.5, -4, 2.4],
  [4, -0.6, 9, -1.5],
  [4, 2.4, 9, 1.5],
];

// Tab 1 (For Faculty & TAs): Verification shield with checkmark
const FACULTY_GLYPH: Segment[] = [
  [0, -8.5, 8.5, -5.2],
  [8.5, -5.2, 7.6, 1.8],
  [7.6, 1.8, 0, 8.4],
  [0, 8.4, -7.6, 1.8],
  [-7.6, 1.8, -8.5, -5.2],
  [-8.5, -5.2, 0, -8.5],
  [-3.8, 0.2, -1.0, 3.0],
  [-1.0, 3.0, 4.4, -3.1],
];

function distToSegment(
  x: number,
  y: number,
  a: number,
  b: number,
  d: number,
  e: number
): number {
  const dx = d - a;
  const dy = e - b;
  const k = clamp(((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy));
  return hypot(x - a - k * dx, y - b - k * dy);
}

function makeSphereSprite(lime: boolean): HTMLCanvasElement {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 48;
  const p = sprite.getContext('2d');
  if (p) {
    const g = p.createRadialGradient(18, 11, 1, 24, 24, 24);
    if (lime) {
      g.addColorStop(0, '#f3ffbf');
      g.addColorStop(0.28, '#b8ff00');
      g.addColorStop(0.7, '#6ea300');
      g.addColorStop(1, '#314900');
    } else {
      g.addColorStop(0, 'white');
      g.addColorStop(0.28, '#fafafa');
      g.addColorStop(0.65, '#aaa');
      g.addColorStop(0.95, '#383838');
      g.addColorStop(1, '#999');
    }
    p.fillStyle = g;
    p.beginPath();
    p.arc(24, 24, 24, 0, 2 * PI);
    p.fill();
  }
  return sprite;
}

export function drawServiceFrame(
  s: CanvasSurface,
  t: number,
  mobile: boolean,
  mix: number,
  ripple: number,
  mouse: PointerState
): void {
  const c = s.ctx;
  if (!c) return;
  const { w, h } = s;
  const step = mobile ? 8 : 13;
  const unit = Math.min((h * 0.45) / 16, (w * 0.68) / 28, step * 1.02);

  if (!s.sphere) s.sphere = makeSphereSprite(false);
  if (!s.limeSphere) s.limeSphere = makeSphereSprite(true);

  c.clearRect(0, 0, w, h);
  c.fillStyle = '#383838';

  const glyphStrength = (u: number, v: number, segs: Segment[]) => {
    let minD = Infinity;
    for (let i = 0; i < segs.length; i++) {
      const seg = segs[i];
      const d = distToSegment(u, v, seg[0], seg[1], seg[2], seg[3]);
      if (d < minD) minD = d;
    }
    return smooth((1.48 - minD) / 1.05);
  };

  for (let x = w / 2 - (Math.floor(w / step / 2) - 0.5) * step; x < w; x += step) {
    for (let y = h / 2 - Math.floor(h / step / 2) * step; y < h; y += step) {
      c.fillRect(x - 0.55, y - 0.55, 1.1, 1.1);
      const u = (x - w / 2) / unit;
      const v = (y - h / 2) / unit;
      const D = hypot(x - mouse.x, y - mouse.y) / step;
      let r = 0;
      if (Math.abs(u) < 16 && Math.abs(v) < 12) {
        r =
          (1 - mix) * glyphStrength(u, v, STUDENTS_GLYPH) +
          mix * glyphStrength(u, v, FACULTY_GLYPH);
      }
      const pulse =
        ripple >= 0 && ripple < 1
          ? exp(-Math.pow(D - ripple * 33, 2) / 3) * (1 - ripple)
          : 0;
      const pull = 0.42 * mouse.strength * exp((-D * D) / 10);
      const size = step * 0.45 * clamp(r + pulse + pull);
      if (size < 0.1) continue;
      const lift = pulse * step * 1.6 + 0.07 * step * sin(u * 0.5 + t * 2);
      const useLime = pulse > 0.2 || (pull > 0.18 && r > 0.15);
      const sprite = useLime ? s.limeSphere : s.sphere;
      c.drawImage(sprite, x - size, y - size - lift, 2 * size, 2 * size);
    }
  }
}

export function drawWaveFrame(
  s: CanvasSurface,
  t: number,
  mobile: boolean,
  mouse: PointerState
): void {
  const c = s.ctx;
  if (!c) return;
  const { w, h } = s;
  const d = mobile ? 7 : 16;
  c.clearRect(0, 0, w, h);
  c.fillStyle = '#fafaf8';
  c.beginPath();
  for (let x = d * 1.5; x < w - d; x += d) {
    const u = x / w;
    const amp = 0.13 + 0.24 * smooth(u * 1.5) + 0.09 * sin(7 * u - t * 0.43);
    const angle =
      2 * PI * (u * 5.55 + u * u * 0.35 + 0.31 * sin(u * 11 + t * 0.34)) +
      t * 1.6;
    const line = h * (0.5 + amp * sin(angle) * 0.88 + 0.06 * cos(20 * u + t * 0.55));
    const focus = mouse.strength * exp(-Math.pow((x - mouse.x) / (w * 0.09), 2));
    const y0 = line + (mouse.y - line) * focus * 0.68;
    for (let j = -2; j <= 2; j++) {
      const y = d * (Math.round(y0 / d) + j);
      const r = d * 0.41 * clamp(1.45 - (Math.abs(y - y0) / d) * 0.75);
      c.moveTo(x + r, y);
      c.arc(x, y, r, 0, 2 * PI);
    }
  }
  c.fill();
}

// ---------------------------------------------------------------------------
// Procedural 3D extruded beveled chrome "NOTENODE" wordmark
// Matches the wide extended geometric typography & liquid-chrome bevel shading
// of the CNSL404 reference with zero external images (pure Canvas 2D).
// ---------------------------------------------------------------------------

function traceSuperRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rx: number,
  ry: number
): void {
  const k = 0.62; // Slightly squarer than circular bezier for Eurostile/Extended feel
  const x1 = x + w;
  const y1 = y + h;
  ctx.moveTo(x + rx, y);
  ctx.lineTo(x1 - rx, y);
  ctx.bezierCurveTo(x1 - rx * (1 - k), y, x1, y + ry * (1 - k), x1, y + ry);
  ctx.lineTo(x1, y1 - ry);
  ctx.bezierCurveTo(x1, y1 - ry * (1 - k), x1 - rx * (1 - k), y1, x1 - rx, y1);
  ctx.lineTo(x + rx, y1);
  ctx.bezierCurveTo(x + rx * (1 - k), y1, x, y1 - ry * (1 - k), x, y1 - ry);
  ctx.lineTo(x, y + ry);
  ctx.bezierCurveTo(x, y + ry * (1 - k), x + rx * (1 - k), y, x + rx, y);
  ctx.closePath();
}

function renderSolidWordmarkMask(
  target: HTMLCanvasElement,
  word: string,
  ox: number,
  oy: number,
  scale: number
): void {
  const ctx = target.getContext('2d')!;
  const H = 148;
  const gap = 22;
  const widths: Record<string, number> = {
    N: 170,
    O: 188,
    T: 158,
    E: 156,
    D: 174,
  };

  ctx.clearRect(0, 0, target.width, target.height);
  ctx.save();
  ctx.translate(0, oy);

  // Pass 1: draw solid outer letter silhouettes with default nonzero fill
  // (prevents overlapping stems/bars inside N, T, E from punching holes)
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#ffffff';
  let cx = ox;
  for (const ch of word) {
    const W = widths[ch] ?? 150;
    const x = cx * scale;
    const w = W * scale;
    const h = H * scale;
    const s = scale;

    ctx.beginPath();
    if (ch === 'N') {
      ctx.rect(x, 0, 39 * s, h);
      ctx.rect(x + (W - 39) * s, 0, 39 * s, h);
      ctx.moveTo(x + 2 * s, 0);
      ctx.lineTo(x + 45 * s, 0);
      ctx.lineTo(x + (W - 2) * s, h);
      ctx.lineTo(x + (W - 45) * s, h);
      ctx.closePath();
    } else if (ch === 'O') {
      traceSuperRoundRect(ctx, x, 0, w, h, 72 * s, 66 * s);
    } else if (ch === 'T') {
      ctx.rect(x, 0, w, 33 * s);
      ctx.rect(x + ((W - 42) / 2) * s, 0, 42 * s, h);
    } else if (ch === 'E') {
      ctx.rect(x, 0, 40 * s, h);
      ctx.rect(x, 0, w, 31 * s);
      ctx.rect(x, 59 * s, (W - 20) * s, 30 * s);
      ctx.rect(x, (H - 31) * s, w, 31 * s);
    } else if (ch === 'D') {
      const r = 74 * s;
      const ry = 66 * s;
      const k = 0.62;
      ctx.moveTo(x, 0);
      ctx.lineTo(x + w - r, 0);
      ctx.bezierCurveTo(x + w - r * (1 - k), 0, x + w, ry * (1 - k), x + w, ry);
      ctx.lineTo(x + w, h - ry);
      ctx.bezierCurveTo(x + w, h - ry * (1 - k), x + w - r * (1 - k), h, x + w - r, h);
      ctx.lineTo(x, h);
      ctx.closePath();
    }
    ctx.fill();
    cx += W + gap;
  }

  // Pass 2: punch clean inner counters strictly for O and D
  ctx.globalCompositeOperation = 'destination-out';
  cx = ox;
  for (const ch of word) {
    const W = widths[ch] ?? 150;
    const x = cx * scale;
    const s = scale;
    const h = H * scale;
    const w = W * scale;

    if (ch === 'O') {
      ctx.beginPath();
      traceSuperRoundRect(
        ctx,
        x + 42 * s,
        30 * s,
        (W - 84) * s,
        (H - 60) * s,
        34 * s,
        30 * s
      );
      ctx.fill();
    } else if (ch === 'D') {
      const k = 0.62;
      const ix = x + 40 * s;
      const iw = (W - 82) * s;
      const iy = 30 * s;
      const ih = (H - 60) * s;
      const irx = 36 * s;
      const iry = 30 * s;
      ctx.beginPath();
      ctx.moveTo(ix, iy);
      ctx.lineTo(ix + iw - irx, iy);
      ctx.bezierCurveTo(
        ix + iw - irx * (1 - k),
        iy,
        ix + iw,
        iy + iry * (1 - k),
        ix + iw,
        iy + iry
      );
      ctx.lineTo(ix + iw, iy + ih - iry);
      ctx.bezierCurveTo(
        ix + iw,
        iy + ih - iry * (1 - k),
        ix + iw - irx * (1 - k),
        iy + ih,
        ix + iw - irx,
        iy + ih
      );
      ctx.lineTo(ix, iy + ih);
      ctx.closePath();
      ctx.fill();
    }
    void w;
    void h;
    cx += W + gap;
  }

  ctx.restore();
  ctx.globalCompositeOperation = 'source-over';
}

function boxBlurAlpha(
  src: Float32Array,
  tmp: Float32Array,
  dst: Float32Array,
  w: number,
  h: number,
  r: number
): void {
  const inv = 1 / (2 * r + 1);
  // Horizontal pass
  for (let y = 0; y < h; y++) {
    const row = y * w;
    let sum = 0;
    for (let k = -r; k <= r; k++) {
      sum += src[row + Math.min(w - 1, Math.max(0, k))];
    }
    for (let x = 0; x < w; x++) {
      tmp[row + x] = sum * inv;
      const removeX = Math.max(0, x - r);
      const addX = Math.min(w - 1, x + r + 1);
      sum += src[row + addX] - src[row + removeX];
    }
  }
  // Vertical pass
  for (let x = 0; x < w; x++) {
    let sum = 0;
    for (let k = -r; k <= r; k++) {
      sum += tmp[Math.min(h - 1, Math.max(0, k)) * w + x];
    }
    for (let y = 0; y < h; y++) {
      dst[y * w + x] = sum * inv;
      const removeY = Math.max(0, y - r);
      const addY = Math.min(h - 1, y + r + 1);
      sum += tmp[addY * w + x] - tmp[removeY * w + x];
    }
  }
}

function buildChromeCache(
  w: number,
  h: number,
  dpr: number
): NonNullable<CanvasSurface['chromeCache']> {
  // Bake at crisp Retina-matched wide resolution for razor-sharp bevels
  const rw = Math.min(1800, Math.max(640, Math.round(w * dpr)));
  const rh = Math.min(320, Math.max(96, Math.round(h * dpr)));

  const base = document.createElement('canvas');
  base.width = rw;
  base.height = rh;
  const bctx = base.getContext('2d')!;

  const work = document.createElement('canvas');
  work.width = rw;
  work.height = rh;

  const word = 'NOTENODE';
  // Total logical width = 170+188+158+156+170+188+174+156 + 7*22 = 1514
  const logicalW = 1514;
  const logicalH = 148;
  const scale = Math.min((rw * 0.96) / logicalW, (rh * 0.80) / logicalH);
  const startX = (rw / scale - logicalW) / 2;
  const startY = (rh - logicalH * scale) * 0.42;

  // Render crisp solid front-face alpha mask once
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = rw;
  maskCanvas.height = rh;
  renderSolidWordmarkMask(maskCanvas, word, startX, startY, scale);

  // Reusable tinted slice buffer for smooth 3D extruded depth walls
  const sliceCanvas = document.createElement('canvas');
  sliceCanvas.width = rw;
  sliceCanvas.height = rh;
  const sctx = sliceCanvas.getContext('2d')!;

  // 1) Stamp 32 smooth perspective-extruded side slices receding toward center vanishing point
  const layers = 32;
  const vcx = rw * 0.5;
  const vcy = rh * 0.48;
  for (let i = layers; i >= 1; i--) {
    const f = i / layers; // 1 = farthest back, 0 = front
    const sc = 1 - f * 0.046;
    const dropY = f * rh * 0.042;

    sctx.globalCompositeOperation = 'source-over';
    sctx.clearRect(0, 0, rw, rh);
    sctx.drawImage(maskCanvas, 0, 0);
    sctx.globalCompositeOperation = 'source-in';

    const lum = Math.round(42 + (1 - f) * 116);
    const sideGrad = sctx.createLinearGradient(0, startY, 0, startY + logicalH * scale);
    sideGrad.addColorStop(0, `rgb(${Math.min(255, lum + 56)}, ${Math.min(255, lum + 59)}, ${Math.min(255, lum + 66)})`);
    sideGrad.addColorStop(0.24, `rgb(${lum + 8}, ${lum + 10}, ${lum + 15})`);
    sideGrad.addColorStop(0.55, `rgb(${Math.max(22, lum - 28)}, ${Math.max(24, lum - 26)}, ${Math.max(29, lum - 22)})`);
    sideGrad.addColorStop(0.84, `rgb(${Math.min(255, lum + 34)}, ${Math.min(255, lum + 37)}, ${Math.min(255, lum + 43)})`);
    sideGrad.addColorStop(1, `rgb(${Math.max(18, lum - 30)}, ${Math.max(20, lum - 28)}, ${Math.max(24, lum - 24)})`);
    sctx.fillStyle = sideGrad;
    sctx.fillRect(0, 0, rw, rh);

    bctx.save();
    bctx.translate(vcx, vcy + dropY);
    bctx.scale(sc, sc);
    bctx.translate(-vcx, -vcy);
    bctx.drawImage(sliceCanvas, 0, 0);
    bctx.restore();
  }

  // 2) Build chamfered heightmap from front face alpha mask
  const mctx = maskCanvas.getContext('2d')!;
  const img = mctx.getImageData(0, 0, rw, rh);
  const alpha = new Float32Array(rw * rh);
  for (let i = 0; i < rw * rh; i++) {
    alpha[i] = img.data[i * 4 + 3] / 255;
  }

  const tmp = new Float32Array(rw * rh);
  const blur1 = new Float32Array(rw * rh);
  const blur2 = new Float32Array(rw * rh);
  const height = new Float32Array(rw * rh);
  const r1 = Math.max(1, Math.round(rw / 520));
  const r2 = Math.max(2, Math.round(rw / 200));
  boxBlurAlpha(alpha, tmp, blur1, rw, rh, r1);
  boxBlurAlpha(blur1, tmp, blur2, rw, rh, r2);

  for (let i = 0; i < rw * rh; i++) {
    height[i] = Math.min(1, 0.54 * Math.pow(blur1[i], 0.72) + 0.46 * blur2[i]);
  }

  // 3) Shade front face with silky satin studio chrome reflection matching CNSL404
  const out = mctx.createImageData(rw, rh);
  const d = out.data;
  const bevelStrength = 4.9;
  const lx1 = -0.30, ly1 = -0.80, lz1 = 0.52;
  const lx2 = 0.36, ly2 = 0.78, lz2 = 0.51;

  for (let y = 0; y < rh; y++) {
    const nyCoord = (y - startY) / Math.max(1, logicalH * scale);
    const yUp = Math.max(0, y - 1);
    const yDn = Math.min(rh - 1, y + 1);
    const studioBand =
      nyCoord < 0.1
        ? 0.96
        : nyCoord < 0.44
        ? 0.84 - (nyCoord - 0.1) * 0.22
        : nyCoord < 0.56
        ? 0.74 + (nyCoord - 0.44) * 0.45
        : nyCoord < 0.88
        ? 0.80 - (nyCoord - 0.56) * 0.26
        : 0.64;

    for (let x = 0; x < rw; x++) {
      const idx = y * rw + x;
      const a = alpha[idx];
      if (a <= 0.005) continue;

      const xL = Math.max(0, x - 1);
      const xR = Math.min(rw - 1, x + 1);
      const gx = (height[y * rw + xR] - height[y * rw + xL]) * bevelStrength;
      const gy = (height[yDn * rw + x] - height[yUp * rw + x]) * bevelStrength;
      const nx = -gx;
      const ny = -gy;
      const nz = 1;
      const invLen = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);
      const nnx = nx * invLen;
      const nny = ny * invLen;
      const nnz = nz * invLen;

      const rvy = -2 * nnz * nny;
      const envBase =
        0.64 +
        0.24 * Math.cos(rvy * 2.2 + 0.35) -
        0.20 * Math.exp(-Math.pow((rvy - 0.2) / 0.25, 2)) +
        0.24 * Math.exp(-Math.pow((rvy + 0.72) / 0.24, 2));

      const dot1 = Math.max(0, nnx * lx1 + nny * ly1 + nnz * lz1);
      const dot2 = Math.max(0, nnx * lx2 + nny * ly2 + nnz * lz2);
      const spec1 = Math.pow(dot1, 22) * 0.88;
      const spec2 = Math.pow(dot2, 16) * 0.34;
      const bevelDark = Math.max(0, 1 - nnz) * (nny > 0.22 ? 0.52 : 0.22);
      const grain = 0.004 * Math.sin(y * 1.4 + x * 0.02);

      const faceVal =
        (studioBand * 0.62 + envBase * 0.42) * (1 - bevelDark) +
        spec1 +
        spec2 +
        grain;

      const p = idx * 4;
      d[p] = Math.min(255, Math.max(0, Math.round(faceVal * 244)));
      d[p + 1] = Math.min(255, Math.max(0, Math.round(faceVal * 248)));
      d[p + 2] = Math.min(255, Math.max(0, Math.round(faceVal * 255)));
      d[p + 3] = Math.round(a * 255);
    }
  }
  mctx.putImageData(out, 0, 0);

  // Composite crisp shaded front face on top of smooth 3D extrusion
  bctx.drawImage(maskCanvas, 0, 0);

  return { w, h, dpr, base, work };
}

export function drawChromeFrame(
  s: CanvasSurface,
  lit: number,
  shine: number
): void {
  const c = s.ctx;
  if (!c || !s.w || !s.h) return;

  if (
    !s.chromeCache ||
    s.chromeCache.w !== s.w ||
    s.chromeCache.h !== s.h ||
    s.chromeCache.dpr !== s.dpr
  ) {
    s.chromeCache = buildChromeCache(s.w, s.h, s.dpr);
  }

  const { base, work } = s.chromeCache;
  const wctx = work.getContext('2d')!;
  const rw = work.width;
  const rh = work.height;

  wctx.globalCompositeOperation = 'source-over';
  wctx.clearRect(0, 0, rw, rh);
  wctx.drawImage(base, 0, 0);

  // Moving studio sheen clipped strictly inside letterforms (source-atop)
  wctx.globalCompositeOperation = 'source-atop';
  const shineX = rw * (0.5 + (shine - 0.5) * 1.45);
  const sweepGrad = wctx.createLinearGradient(
    shineX - rw * 0.16,
    0,
    shineX + rw * 0.16,
    rh * 0.42
  );
  sweepGrad.addColorStop(0, 'rgba(236, 244, 255, 0)');
  sweepGrad.addColorStop(0.45, 'rgba(240, 248, 255, 0.34)');
  sweepGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.42)');
  sweepGrad.addColorStop(1, 'rgba(236, 244, 255, 0)');
  wctx.fillStyle = sweepGrad;
  wctx.fillRect(0, 0, rw, rh);

  // CNSL404 scroll-driven left-to-right light reveal mask (--lit)
  if (lit < 1.16) {
    const lx = rw * lit;
    const edgeW = rw * 0.065;
    const revealGrad = wctx.createLinearGradient(
      lx - edgeW,
      0,
      lx + edgeW * 0.8,
      rh * 0.25
    );
    revealGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    revealGrad.addColorStop(0.48, 'rgba(255, 255, 255, 0.72)');
    revealGrad.addColorStop(0.76, 'rgba(8, 8, 8, 0.94)');
    revealGrad.addColorStop(1, 'rgba(8, 8, 8, 0.96)');
    wctx.fillStyle = revealGrad;
    wctx.fillRect(0, 0, rw, rh);
  }

  c.clearRect(0, 0, s.w, s.h);
  c.drawImage(work, 0, 0, s.w, s.h);
}

