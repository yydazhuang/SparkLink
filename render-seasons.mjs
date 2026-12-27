// Render a compressed year & day using the same drawing primitives as the cover.
import { chromium } from "playwright-core";
import fs from "node:fs";
const weatherDemo = process.argv.includes("--weather");
const output = weatherDemo ? "weather.gif" : "seasons.gif";
const source = fs.readFileSync("public/app.js", "utf8");
const engine = source.slice(
  source.indexOf("const scenery ="),
  source.indexOf("let topLandscape"),
);
const browser = await chromium.launch({ channel: "msedge" });
try {
  const page = await browser.newPage();
  await page.addScriptTag({ content: "const toMinutes=()=>null;" + engine });
  const W = 840,
    H = 176,
    N = 192;
  const chunks = [];
  function push(...bytes) {
    chunks.push(Buffer.from(bytes));
  }
  function word(n) {
    push(n & 255, n >> 8);
  }
  chunks.push(Buffer.from("GIF89a"));
  word(W);
  word(H);
  push(0x70, 0, 0, 0x21, 0xff, 11);
  chunks.push(Buffer.from("NETSCAPE2.0"));
  push(3, 1, 0, 0, 0);
  function encode(data) {
    const freq = new Map();
    for (const c of data) freq.set(c, (freq.get(c) || 0) + 1);
    const palette = Array.from(freq.keys())
      .sort((a, b) => freq.get(b) - freq.get(a))
      .slice(0, 256);
    const lookup = new Map(palette.map((c, i) => [c, i]));
    const rgb = (n) => [n & 255, (n >> 8) & 255, (n >> 16) & 255];
    for (const c of freq.keys())
      if (!lookup.has(c)) {
        let best = Infinity,
          id = 0;
        const [r, g, b] = rgb(c);
        for (let i = 0; i < palette.length; i++) {
          const n = palette[i],
            dr = (n & 255) - r,
            dg = ((n >> 8) & 255) - g,
            db = ((n >> 16) & 255) - b;
          const d = dr * dr + dg * dg * 2 + db * db;
          if (d < best) {
            best = d;
            id = i;
          }
        }
        lookup.set(c, id);
      }
    for (let i = 0; i < 256; i++) push(...rgb(palette[i] || 0));
    const dict = new Map(),
      out = [];
    let bits = 9,
      next = 258,
      acc = 0,
      left = 0;
    const send = (code) => {
      acc |= code << left;
      left += bits;
      while (left >= 8) {
        out.push(acc & 255);
        left -= 8;
        acc >>>= 8;
      }
    };
    send(256);
    let code = lookup.get(data[0]);
    for (let i = 1; i < data.length; i++) {
      const n = lookup.get(data[i]),
        key = code * 256 + n;
      if (dict.has(key)) {
        code = dict.get(key);
        continue;
      }
      send(code);
      if (next === 1 << bits && bits < 12) bits++;
      if (next < 4096) dict.set(key, next++);
      else {
        send(256);
        dict.clear();
        bits = 9;
        next = 258;
      }
      code = n;
    }
    send(code);
    if (next === 1 << bits && bits < 12) bits++;
    send(257);
    if (left) out.push(acc & 255);
    push(8);
    for (let i = 0; i < out.length; i += 255) {
      const part = out.slice(i, i + 255);
      push(part.length, ...part);
    }
    push(0);
  }
  for (let i = 0; i < N; i++) {
    const png = await page.evaluate(
      ({ W, H, i, N, weatherDemo }) => {
        const can = document.createElement("canvas"),
          bird = document.createElement("canvas");
        can.width = bird.width = W;
        can.height = bird.height = H;
        const ctx = can.getContext("2d", { willReadFrequently: true });
        const p = i / N;
        const state = scenery.clock(
          new Date(),
          {},
          { season: (4 * p) % 4, minute: (425 + 1440 * p) % 1440 },
        );
        if (weatherDemo) {
          const t = i * 0.08,
            f = Math.min(1, Math.max(0, (p - 0.34) * 6));
          const snowState = scenery.clock(
            new Date(),
            {},
            { season: 1 + f * 2, minute: 820 },
          );
          snowState.wx = {
            kind: f > 0.5 ? "雪" : "雨",
            wind: 5 - 2 * f,
            dir: 248,
            cloud: 0.96,
            rain: 1 - f,
            snow: f,
            temp: 10 - 16 * f,
          };
          snowState.cover = Math.min(1, Math.max(0, (p - 0.41) * 2));
          scenery.landscape(ctx, W, H, snowState, false);
          const fx = bird.getContext("2d");
          scenery.weatherLayer(fx, W, H, t, snowState);
          if (f > 0.98) scenery.flock(fx, W, H, t, snowState, 0.95);
          scenery.precipitation(fx, W, H, t, snowState.wx);
        } else {
          scenery.landscape(ctx, W, H, state, false);
          scenery.flock(
            bird.getContext("2d"),
            W,
            H,
            i * 0.08,
            state,
            (W + 200) / (N * 0.08 * 43),
          );
        }
        ctx.drawImage(bird, 0, 0);
        const pixels = ctx.getImageData(0, 0, W, H).data;
        let str = "";
        for (let k = 0; k < pixels.length; k += 8192)
          str += String.fromCharCode(...pixels.subarray(k, k + 8192));
        return btoa(str);
      },
      { W, H, i, N, weatherDemo },
    );
    const rgba = Buffer.from(png, "base64");
    push(0x21, 0xf9, 4, 4, 8, 0, 0, 0, 0x2c, 0, 0, 0, 0);
    word(W);
    word(H);
    push(0x87);
    encode(new Uint32Array(rgba.buffer, rgba.byteOffset, W * H));
  }
  push(0x3b);
  fs.writeFileSync(output, Buffer.concat(chunks));
  const result = await page.evaluate(async (data) => {
    const img = new Image();
    img.src = "data:image/gif;base64," + data;
    await img.decode();
    return [img.naturalWidth, img.naturalHeight];
  }, fs.readFileSync(output).toString("base64"));
  console.log("GIF", result, N, "frames");
} finally {
  await browser.close();
}
