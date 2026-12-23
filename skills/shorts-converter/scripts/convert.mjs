// Usage: node convert.mjs config.json
// Puts a finished video, untouched, inside a 1080x1920 frame with text above and below.
// Needs ffmpeg, ffprobe and Google Chrome (set CHROME to use another Chromium). No npm packages.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const W = 1080, H = 1920;
const SAFE_BOTTOM = 1520;   // Shorts puts its title, channel and buttons below this
const MAX_VIDEO_H = 960;    // taller sources are scaled down so the text still fits
const THEMES = {
  midnight: { bg: "#0b1220", bg2: "#16233f", title: "#ffffff", tagline: "#9cc8ff", pill: "#2563eb", pillText: "#ffffff", decor: "none" },
  light: { bg: "#f7f5f0", bg2: "#e6e1d6", title: "#15181e", tagline: "#4a5260", pill: "#15181e", pillText: "#ffffff", decor: "none" },
  christmas: { bg: "#07142b", bg2: "#07142b", title: "#ffffff", tagline: "#ffd98a", pill: "#b3121d", pillText: "#ffffff", decor: "christmas" },
  party: { bg: "#1d1033", bg2: "#3a1552", title: "#ffffff", tagline: "#ffd166", pill: "#e11d74", pillText: "#ffffff", decor: "confetti" },
};
const die = (m) => { console.error("ERROR: " + m); process.exit(1); };
const run = (cmd, args) => execFileSync(cmd, args, { encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "pipe"] });
const esc = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const cfg = JSON.parse(fs.readFileSync(process.argv[2] ?? die("give a config.json"), "utf8"));
const src = path.resolve(cfg.video ?? die("config needs video"));
if (!fs.existsSync(src)) die("no such video: " + src);
const { dir, name } = path.parse(src);
const out = path.resolve(cfg.out ?? path.join(dir, `${name}-Shorts.mp4`));
if (out === src) die("out is the source file");
if (fs.existsSync(out) && !cfg.overwrite) die(`${out} exists; set "overwrite": true or another "out"`);
const base = THEMES[cfg.theme ?? "midnight"] ?? die("theme must be one of " + Object.keys(THEMES).join(", "));
const t = { ...base, ...cfg.colors, decor: cfg.decor ?? base.decor };

const info = JSON.parse(run("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", src]));
const v = info.streams.find((s) => s.codec_type === "video") ?? die("no video stream");
const a = info.streams.find((s) => s.codec_type === "audio");
const secs = Number(info.format.duration);
const turned = Math.abs(v.side_data_list?.find((s) => s.rotation != null)?.rotation ?? 0) % 180 === 90;
const [sw, sh] = turned ? [v.height, v.width] : [v.width, v.height];
if (sw / sh < 0.6) die(`already vertical (${sw}x${sh}); upload it as it is`);
if (secs > 180) console.warn(`WARNING: ${secs.toFixed(0)}s is over the 3 minute Shorts limit`);

const even = (n) => Math.round(n / 2) * 2;
const scale = Math.min(W / sw, MAX_VIDEO_H / sh);
const vw = even(sw * scale), vh = even(sh * scale), vx = even((W - vw) / 2);
const vy = even(Math.min(620, SAFE_BOTTOM - 200 - vh));

let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const dots = (n, f) => Array.from({ length: n }, f).join("");
const bulbs = ["#ff4d4d", "#ffd166", "#4ade80", "#60a5fa", "#ff9f45"];
const DECOR = {
  none: "",
  christmas: dots(70, () => `<circle cx="${rnd() * W}" cy="${rnd() * H}" r="${1.5 + rnd() * 3.5}" fill="#fff" opacity="${0.15 + rnd() * 0.4}"/>`)
    + `<path d="M0 0${"q60 62 120 0".repeat(9)}" fill="none" stroke="#1f6b45" stroke-width="4"/>`
    + dots(9, (_, i) => `<circle cx="${120 * i + 60}" cy="52" r="30" fill="${bulbs[i % 5]}" opacity=".22"/><ellipse cx="${120 * i + 60}" cy="52" rx="11" ry="16" fill="${bulbs[i % 5]}"/><rect x="${120 * i + 54}" y="27" width="12" height="11" rx="3" fill="#1f6b45"/>`),
  confetti: dots(80, () => `<rect width="${8 + rnd() * 10}" height="${5 + rnd() * 6}" rx="2" transform="translate(${rnd() * W} ${rnd() * H}) rotate(${rnd() * 180})" fill="${bulbs[Math.floor(rnd() * 5)]}" opacity="${0.35 + rnd() * 0.4}"/>`),
};
if (!(t.decor in DECOR)) die("decor must be one of " + Object.keys(DECOR).join(", "));
const headTop = t.decor === "christmas" ? 130 : 100;

const html = `<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;text-align:center;background:linear-gradient(${t.bg2},${t.bg} 45%);font-family:-apple-system,"SF Pro Display","Helvetica Neue",Arial,"Noto Sans",sans-serif}
.box{position:absolute;display:flex;flex-direction:column;align-items:center}
#head{left:80px;width:${W - 160}px;top:${headTop}px;height:${vy - headTop - 44}px;justify-content:flex-end;gap:22px}
#foot{left:160px;width:${W - 320}px;top:${vy + vh + 56}px}
.t{white-space:nowrap;line-height:1.12;width:max-content}
#title{color:${t.title};font-weight:800;letter-spacing:-.03em}
#tagline{color:${t.tagline};font-weight:600}
#link{background:${t.pill};color:${t.pillText};font-weight:700;border-radius:.34em;padding:.3em .7em}
</style><svg width="${W}" height="${H}" style="position:absolute;inset:0">${DECOR[t.decor]}</svg>${cfg.extraHtml ?? ""}
<div class="box" id="head">${cfg.title ? `<div class="t" id="title">${esc(cfg.title)}</div>` : ""}${cfg.tagline ? `<div class="t" id="tagline">${esc(cfg.tagline)}</div>` : ""}</div>
<div class="box" id="foot">${cfg.link ? `<div class="t" id="link">${esc(cfg.link)}</div>` : ""}</div>
<script>
const fit=(id,box,max,min)=>{const e=document.getElementById(id);if(!e)return;const w=document.getElementById(box).clientWidth;
 let s=max;e.style.fontSize=s+"px";while(s>min&&e.offsetWidth>w)e.style.fontSize=--s+"px";
 if(e.offsetWidth>w){e.style.whiteSpace="normal";e.style.width=w+"px";e.style.textWrap="balance"}};
const h=document.getElementById("head");let k=1;
do{fit("title","head",168*k,72*k);fit("tagline","head",${cfg.title ? 56 : 92}*k,40*k);k-=.04}while(k>.4&&h.scrollHeight>h.clientHeight+1);
fit("link","foot",76,34);
</script>`;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "shorts-"));
try {
  const page = path.join(tmp, "frame.html"), png = path.join(tmp, "frame.png");
  fs.writeFileSync(page, html);
  const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  // The window is taller than the page because headless Chrome loses some height; ffmpeg crops it.
  run(chrome, ["--headless=new", "--hide-scrollbars", "--force-device-scale-factor=1", `--window-size=${W},${H + 300}`,
    `--user-data-dir=${path.join(tmp, "profile")}`, "--no-first-run", `--screenshot=${png}`, pathToFileURL(page).href]);
  const fps = v.avg_frame_rate && !v.avg_frame_rate.startsWith("0") ? v.avg_frame_rate : v.r_frame_rate;
  const copy = a?.codec_name === "aac";
  run("ffmpeg", ["-v", "error", "-y", "-loop", "1", "-framerate", fps, "-i", png, "-i", src, "-filter_complex",
    `[0:v]crop=${W}:${H}:0:0,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[b];[1:v]scale=${vw}:${vh}:flags=lanczos:out_color_matrix=bt709:out_range=tv[v];[b][v]overlay=${vx}:${vy}:shortest=1,setsar=1,format=yuv420p,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709[o]`,
    "-map", "[o]", ...(a ? ["-map", "1:a:0", "-c:a", ...(copy ? ["copy"] : ["aac", "-b:a", "192k"])] : []),
    "-r", fps, "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-profile:v", "high", "-movflags", "+faststart", out]);

  run("ffmpeg", ["-v", "error", "-i", out, "-f", "null", "-"]);
  const outSecs = Number(run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out]));
  const md5 = (f) => run("ffmpeg", ["-v", "error", "-i", f, "-map", "0:a:0", "-c", "copy", "-f", "md5", "-"]).trim();
  const sheet = path.resolve(cfg.sheet ?? path.join(os.tmpdir(), `${name}-shorts-check.png`));
  run("ffmpeg", ["-v", "error", "-y", "-i", out, "-vf", `fps=4/${Math.max(outSecs, 0.5)},scale=540:-1,tile=4x1`, "-frames:v", "1", sheet]);
  console.log(JSON.stringify({ out, sheet, source: `${sw}x${sh}`, videoAt: { x: vx, y: vy, w: vw, h: vh }, seconds: [secs, outSecs],
    audio: !a ? "none" : copy ? (md5(src) === md5(out) ? "identical" : "COPIED BUT DIFFERENT") : "re-encoded to AAC" }, null, 1));
  if (Math.abs(secs - outSecs) > 0.3) die("length changed");
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
