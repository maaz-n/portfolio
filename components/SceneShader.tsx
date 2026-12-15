"use client";

/**
 * SceneShader — Maaz's pixel scene with a time-of-day shader.
 *
 * - Base image: /images/scene.webp (optimized, ~97KB)
 * - Grades itself to the visitor's local time: day / dusk / night, no toggle.
 * - Day: slow sun rays through the window + drifting dust motes.
 * - Night: dark blue room, glowing laptop screen, stars + fireflies outside.
 * - Reduced motion / no WebGL: static image.
 * - Pauses off-screen and when the tab is hidden.
 *
 * Usage: replace <Shader /> with <SceneShader /> in app/page.tsx
 * (or wherever the old dither band was mounted).
 */

import { useEffect, useRef } from "react";

import * as SunCalc from "suncalc"

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes;      // canvas size px
uniform vec2 uImg;      // image size px
uniform float uTime;    // seconds
uniform float uDay;     // 1 = full day, 0 = night
uniform float uDusk;    // 0..1 dusk warmth
uniform float uMotion;  // 1 = animate, 0 = static

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

// cover-crop with the top ~10% of the picture always trimmed
vec2 coverUv(vec2 uv) {
float ca = max(uRes.x / uRes.y, 2.7); // never show more than desktop crop
float ia = uImg.x / uImg.y;
  vec2 s = vec2(1.0);
  if (ca > ia) s.y = ia / ca; else s.x = ca / ia;
  vec2 o = (1.0 - s) * 0.5;
  o.y = max(o.y, 0.10 * s.y); // trim excess sky/ceiling at top
  o.y = min(o.y, 1.0 - s.y);
  return uv * s + o;
}

void main() {
  vec2 uv = coverUv(vUv);
  float imgAspect = 2.332;
  vec2 tc = vec2(uv.x, 1.0 - uv.y);
  vec2 ap = vec2(uv.x * imgAspect, uv.y);

  // ---- subtle wind: masked pixel sway on foliage + curtains only ----
  float gust = 0.55 + 0.45 * sin(uTime * 0.18) * sin(uTime * 0.07 + 1.7);
  // foliage = green-dominant pixels outside only, so window frames,
  // mullions and the bike never warp
  vec3 baseCol = texture2D(uTex, uv).rgb;
  float greenMask = smoothstep(0.02, 0.10, baseCol.g - max(baseCol.r, baseCol.b));
  // hard-exclude the window mullions so their straight edges can never bend
  float mullion = smoothstep(0.030, 0.012, abs(uv.x - 0.184))
                + smoothstep(0.030, 0.012, abs(uv.x - 0.355));
  float foliage = greenMask * smoothstep(0.44, 0.38, uv.x) * smoothstep(0.34, 0.50, uv.y)
                * (1.0 - clamp(mullion, 0.0, 1.0));
  float curtain = (smoothstep(0.09, 0.05, uv.x) + smoothstep(0.42, 0.45, uv.x) * smoothstep(0.52, 0.48, uv.x))
                * smoothstep(0.95, 0.25, uv.y) * (1.0 - clamp(mullion, 0.0, 1.0));
  float cloud = smoothstep(0.45, 0.35, uv.x) * smoothstep(0.72, 0.85, uv.y);
  vec2 windUv = uv;
  float sway = sin(uTime * 0.9 + uv.y * 22.0 + uv.x * 9.0)
             + 0.6 * sin(uTime * 1.7 + uv.y * 38.0);
  windUv.x += sway * 0.0011 * foliage * gust * uMotion;
  windUv.x += sin(uTime * 0.7 + uv.y * 6.0) * 0.0009 * curtain * gust * uMotion;
  windUv.x -= (0.5 + 0.5 * sin(uTime * 0.05)) * 0.004 * cloud * uMotion; // clouds drift, bounded

  // keep the pixel chunk: quantise sampling grid
  vec2 grid = vec2(420.0, 360.0 * uImg.y / uImg.x);
  vec2 puv = (floor(windUv * grid) + 0.5) / grid;
  vec3 col = texture2D(uTex, puv).rgb;

  float night = 1.0 - uDay;

  // grade, exact Space values at full night
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  vec3 nightCol = mix(vec3(lum), col, 0.70);
  nightCol *= vec3(0.50, 0.62, 1.12) * 0.38;
  nightCol = (nightCol - 0.5) * 1.06 + 0.5;
  col = mix(col, nightCol, night);
  col = mix(col, col * vec3(1.10, 0.76, 0.54), uDusk * 0.6 * uDay);

  // window rectangle
  float win = smoothstep(0.055, 0.085, tc.x) * smoothstep(0.455, 0.435, tc.x)
            * smoothstep(0.90, 0.82, tc.y);

  // moonlight + lamp
  col = mix(col, col * vec3(0.72, 0.84, 1.30), win * night * 0.55);
  float lampD = distance(ap, vec2(0.88 * imgAspect, 0.92));
  col += vec3(1.0, 0.60, 0.28) * exp(-lampD * lampD * 2.6) * 0.10 * night;

  // stars, colour-masked to real sky
  float sky = win * smoothstep(0.40, 0.24, tc.y)
            * smoothstep(0.02, 0.12, baseCol.b - baseCol.r)
            * smoothstep(0.35, 0.60, baseCol.b);
  vec2 spCell = floor(vec2(tc.x * 230.0, tc.y * 230.0));
  float sh = hash(spCell);
  float star = step(0.992, sh) * sky * night;
  float twinkle = mix(0.8, 0.55 + 0.45 * sin(uTime * 2.0 + sh * 40.0), uMotion);
  col += vec3(0.90, 0.95, 1.0) * star * twinkle;

  // crescent moon + halo, exact Space values
  vec2 moonAp = floor(ap * 180.0) / 180.0;
  vec2 moonC = vec2(0.285 * imgAspect, 0.81);
  float md = distance(moonAp, moonC);
  float disc = step(md, 0.044);
  float bite = step(distance(moonAp, moonC + vec2(0.024, 0.013)), 0.039);
  float crescent = disc * (1.0 - bite);
  float halo = exp(-md * md * 80.0) * 0.30;
  col += (vec3(0.93, 0.96, 1.05) * crescent * 1.05 + vec3(0.55, 0.65, 0.95) * halo)
       * night * smoothstep(0.46, 0.44, tc.x);

  // laptop glow
  float flicker = 1.0 + (0.93 + 0.07 * sin(uTime * 7.3) * sin(uTime * 3.1 + 1.7) - 1.0) * uMotion;
  float glowD = distance(ap, vec2(0.747 * imgAspect, 0.575));
  col += vec3(0.42, 0.60, 1.0) * exp(-glowD * glowD * 13.0) * 0.20 * night * flicker;

  // ---- sun rays by day: soft slanted bands drifting through window ----
  if (uDay > 0.02) {
    float ray = sin((uv.x * 1.6 - uv.y * 2.6) * 9.0 + uTime * 0.25 * uMotion);
    ray = smoothstep(0.55, 1.0, ray);
    float windowMask = smoothstep(0.55, 0.30, uv.x) * smoothstep(0.05, 0.35, uv.y);
    float breathe = 0.75 + 0.25 * sin(uTime * 0.4 * uMotion);
    col += vec3(0.16, 0.12, 0.05) * ray * windowMask * uDay * breathe;
  }

  // ---- stars at night, outside the window (upper left) ----
  if (night > 0.02) {
    vec2 sp = floor(uv * vec2(230.0, 115.0));
    float sh = hash(sp + vec2(37.0, 91.0));
    float star = step(0.994, sh);
    float twinkle = 0.6 + 0.4 * sin(uTime * (1.5 + sh * 3.0) + sh * 40.0);
    float sky = smoothstep(0.42, 0.34, uv.x)
              * smoothstep(0.68, 0.82, uv.y)
              * smoothstep(0.02, 0.10, baseCol.b - baseCol.r);
    col += vec3(0.85, 0.90, 1.0) * star * twinkle * sky * night;
  }

  // ---- drifting pixel particles: dust by day, fireflies by night ----
  vec3 pCol = vec3(0.0);
  for (int i = 0; i < 24; i++) {
    float fi = float(i);
    float h1 = hash(vec2(fi, 1.7));
    float h2 = hash(vec2(fi, 4.3));
    float h3 = hash(vec2(fi, 8.9));
    float h4 = hash(vec2(fi, 13.1));
    float indoor = step(11.5, fi);
    vec2 base = mix(vec2(0.10 + 0.30 * h1, 0.16 + 0.50 * h2),
                    vec2(0.46 + 0.22 * h1, 0.22 + 0.38 * h2), indoor);
    float spd = 0.25 + 0.45 * h3;
    vec2 pos = base + vec2(sin(uTime * spd + h4 * 40.0) * 0.014
                         + sin(uTime * 0.11 + h1 * 40.0) * 0.016,
                           cos(uTime * spd * 0.8 + h2 * 40.0) * 0.016
                         + sin(uTime * 0.07 + h3 * 40.0) * 0.012);
    pos += vec2(sin(uTime * 6.0 + h4 * 80.0), cos(uTime * 5.3 + h1 * 80.0))
         * 0.0012 * (1.0 - indoor);
    vec2 pd = (tc - pos) * vec2(imgAspect, 1.0);
    float pd2 = dot(pd, pd);
    float pulse = 0.30 + 0.70 * pow(0.5 + 0.5 * sin(uTime * (0.7 + 1.1 * h3) + h4 * 40.0), 2.0);
    float amp = mix(0.15 * (0.5 + 0.5 * pulse),
                    mix(0.55, 0.16, indoor) * pulse, night);
    vec3 pc = mix(vec3(1.0, 0.94, 0.78),
                  mix(vec3(0.72, 1.0, 0.42), vec3(1.0, 0.85, 0.60), indoor), night);
    float g = exp(-pd2 * 26000.0) + 0.35 * exp(-pd2 * 3200.0);
    pCol += pc * g * amp;
  }
  col += pCol * uMotion;

  // dissolve into the black page at the bottom edge
  col *= smoothstep(0.0, 0.16, vUv.y);

  gl_FragColor = vec4(col, 1.0);
}
`;

// a few timezone -> coordinates entries, add as needed
const TZ_COORDS: Record<string, [number, number]> = {
  "Asia/Karachi": [33.74, 73.09],      // Attock/Islamabad area
  "Asia/Dubai": [25.20, 55.27],
  "Europe/London": [51.51, -0.13],
  "America/New_York": [40.71, -74.01],
  "America/Toronto": [43.65, -79.38],
  "America/Los_Angeles": [34.05, -118.24],
  // fallback if timezone unknown
};

function gradeNow() {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const [lat, lng] = TZ_COORDS[tz] ?? [33.74, 73.09];
  const now = new Date();
  const t = SunCalc.getTimes(now, lat, lng);

  const fallback = (h: number) => {
    const d = new Date(now);
    d.setHours(h, 0, 0, 0);
    return d;
  };

  const mins = (d: Date) => d.getHours() * 60 + d.getMinutes();
  const n = mins(now);
  const sunrise = mins(t.sunrise ?? fallback(6));
  const sunset = mins(t.sunset ?? fallback(18));
  const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

  // day ramps up in the hour after sunrise, down in the hour before sunset
  const day = clamp01((n - (sunrise - 30)) / 90) * clamp01(((sunset + 30) - n) / 90);
  // dusk warmth peaks at sunrise and sunset
  const dusk = Math.min(1,
    Math.exp(-Math.pow(n - sunrise, 2) / 1800) +
    Math.exp(-Math.pow(n - sunset, 2) / 1800));

  return { day, dusk };
}

export default function SceneShader() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const context = canvas.getContext("webgl", { antialias: false });
    if (!context) return; // fallback <img> behind stays visible
    const gl: WebGLRenderingContext = context;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uni = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = uni("uRes"),
      uImg = uni("uImg"),
      uTime = uni("uTime");
    const uDay = uni("uDay"),
      uDusk = uni("uDusk"),
      uMotion = uni("uMotion");

    const tex = gl.createTexture();
    const img = new Image();
    img.src = "/images/scene.webp";
    let ready = false;
    img.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.uniform2f(uImg, img.naturalWidth, img.naturalHeight);
      ready = true;
      canvas.style.opacity = "1"; // fade in over the fallback img
      draw(0);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    let visible = true;
    const start = performance.now();

    function draw(now: number) {
      if (!ready) return;
      const { day, dusk } = gradeNow();
      gl.uniform1f(uTime, (now - start) / 1000);
      gl.uniform1f(uDay, day);
      gl.uniform1f(uDusk, dusk);
      gl.uniform1f(uMotion, reduce ? 0 : 1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    function loop(now: number) {
      draw(now);
      if (!reduce && visible && !document.hidden)
        raf = requestAnimationFrame(loop);
    }
    if (!reduce) raf = requestAnimationFrame(loop);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !reduce) raf = requestAnimationFrame(loop);
    });
    io.observe(canvas);
    const onVis = () => {
      if (!document.hidden && visible && !reduce)
        raf = requestAnimationFrame(loop);
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="scene-shader" aria-hidden="true">
      {/* fallback / loading frame: same image, plain */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/scene.webp" alt="" draggable={false} />
      <canvas ref={canvasRef} />
    </div>
  );
}
