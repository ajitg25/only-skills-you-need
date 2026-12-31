// Usage: node sync.mjs <kit folder> [--upload] [--new] [--replace <file name>]...
// Checks a launch kit, then puts it in the Drive folder set in ~/.config/launch-kit.json.
// Without --upload nothing is written to Drive. Needs rclone, and textutil (macOS).
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const die = (m) => { console.error("ERROR: " + m); process.exit(1); };
const args = process.argv.slice(2);
const flags = { upload: false, new: false, replace: new Set() };
let kit;
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--upload") flags.upload = true;
  else if (args[i] === "--new") flags.new = true;
  else if (args[i] === "--replace") flags.replace.add(args[++i] ?? die("--replace needs a file name"));
  else if (args[i].startsWith("--")) die("unknown option " + args[i]);
  else kit = path.resolve(args[i]);
}
if (!kit || !fs.existsSync(kit)) die("give an existing kit folder");
const cfgFile = process.env.LAUNCH_KIT_CONFIG ?? path.join(os.homedir(), ".config/launch-kit.json");
if (!fs.existsSync(cfgFile)) die(`missing ${cfgFile}: {"remote":"gdrive:","folderId":"..."}`);
const cfg = JSON.parse(fs.readFileSync(cfgFile, "utf8"));
const project = path.basename(kit);
const isDrive = Boolean(cfg.folderId);
const base = isDrive ? ["--drive-root-folder-id", cfg.folderId] : [];
const remote = (p) => cfg.remote + p;
const rclone = (...a) => execFileSync("rclone", [...a, ...base], { encoding: "utf8", maxBuffer: 1 << 26 });

// 1. The kit holds pairs of videos and content.md, nothing else.
const files = fs.readdirSync(kit).filter((f) => !f.startsWith("."));
const videos = files.filter((f) => f.endsWith(".mp4"));
const extra = files.filter((f) => !f.endsWith(".mp4") && f !== "content.md");
if (extra.length) die("unexpected files in the kit: " + extra.join(", "));
if (!files.includes("content.md")) die("content.md is missing");
const mains = videos.filter((f) => !f.endsWith("-Shorts.mp4"));
if (!mains.length) die("no launch video in the kit");
for (const m of mains) if (!videos.includes(m.replace(/\.mp4$/, "-Shorts.mp4"))) die(`${m} has no -Shorts.mp4`);
for (const s of videos.filter((f) => !mains.includes(f))) if (!mains.includes(s.replace("-Shorts.mp4", ".mp4"))) die(`${s} has no landscape video`);

// 2. The content has every section, within the platform limits.
const HEADS = ["X post", "X first reply", "YouTube Shorts title", "YouTube Shorts description"];
const EXTRA = ["Instagram caption", "Message to people who comment"]; // optional
const blocks = [];
for (const line of fs.readFileSync(path.join(kit, "content.md"), "utf8").split(/\r?\n/)) {
  if (line.startsWith("# ")) blocks.push({ name: line.slice(2).trim(), parts: {} });
  else if (line.startsWith("## ")) {
    const b = blocks.at(-1) ?? die("content.md must start with a # heading");
    b.head = line.slice(3).trim();
    if (![...HEADS, ...EXTRA].includes(b.head)) die(`unknown section "${b.head}"; use ${[...HEADS, ...EXTRA].join(", ")}`);
    b.parts[b.head] = "";
  } else if (blocks.at(-1)?.head) blocks.at(-1).parts[blocks.at(-1).head] += line + "\n";
  else if (line.trim()) die(`text outside a section: "${line}"`);
}
if (blocks.length !== mains.length) die(`${mains.length} videos but ${blocks.length} content blocks`);
// X counts every link as 23 characters, and emoji and CJK as 2.
const xLength = (t) => [...new Intl.Segmenter().segment(t.replace(/https?:\/\/\S+/g, "x".repeat(23)))]
  .reduce((n, { segment: s }) => n + (/\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(s) ? 2 : [...s].reduce((k, c) => k + (c.codePointAt(0) > 0x10ff && !/[\u2000-\u200d\u2010-\u201f\u2032-\u2037]/.test(c) ? 2 : 1), 0)), 0);
for (const b of blocks) {
  for (const h of HEADS) if (!(b.parts[h] = (b.parts[h] ?? "").trim())) die(`"${b.name}" has no ${h}`);
  const x = xLength(b.parts["X post"]), r = xLength(b.parts["X first reply"]), t = b.parts["YouTube Shorts title"];
  if (x > 280) die(`"${b.name}" X post is ${x} characters, the limit is 280`);
  if (r > 280) die(`"${b.name}" X reply is ${r} characters, the limit is 280`);
  if (t.length >= 100 || !t.endsWith("#shorts")) die(`"${b.name}" title must be under 100 characters and end in #shorts`);
  if (!/https:\/\//.test(b.parts["YouTube Shorts description"])) die(`"${b.name}" description has no https:// link`);
  if ((b.parts["YouTube Shorts description"].match(/(^|\s)#\w+/g) ?? []).length > 3) die(`"${b.name}" description has more than 3 hashtags`);
  console.log(`ok       ${b.name}: X post ${x}/280, title ${t.length}/100`);
}

// 3. Compare with Drive before writing anything.
const same = (n) => n.toLowerCase().replace(/[^a-z0-9]/g, "").replace(/s$/, "");
const dirs = JSON.parse(rclone("lsjson", remote(""), "--dirs-only")).map((d) => d.Name);
const exists = dirs.includes(project);
const near = dirs.filter((d) => d !== project && same(d) === same(project));
if (!exists && near.length && !flags.new) die(`Drive already has "${near[0]}"; rename the kit folder to that, or pass --new`);
const there = new Map(exists ? JSON.parse(rclone("lsjson", remote(project), "--hash", "--files-only")).map((f) => [f.Name, f]) : []);
const md5 = (f) => {
  const h = crypto.createHash("md5"), fd = fs.openSync(f), buf = Buffer.alloc(1 << 22);
  for (let n; (n = fs.readSync(fd, buf, 0, buf.length, null)); ) h.update(buf.subarray(0, n));
  fs.closeSync(fd);
  return h.digest("hex");
};
const plan = [], differs = [];
for (const v of videos) {
  const r = there.get(v);
  if (!r) plan.push(v);
  else if (r.Hashes?.md5 === md5(path.join(kit, v))) console.log("same     " + v);
  else (flags.replace.has(v) ? plan : differs).push(v);
}
const doc = there.has("content.docx");
const sendDoc = !doc || flags.replace.has("content");
for (const f of differs) console.log(`KEPT     ${f} is different in Drive; --replace "${f}" overwrites it`);
if (!sendDoc) console.log("KEPT     content already exists in Drive; --replace content overwrites it");
for (const f of [...plan, ...(sendDoc ? ["content"] : [])]) console.log((flags.upload ? "upload   " : "would upload  ") + f);
if (!flags.upload) { console.log("Nothing was uploaded. Add --upload."); process.exit(0); }

// 4. Upload. The .docx is imported as a Google Doc.
for (const v of plan) rclone("copyto", path.join(kit, v), remote(`${project}/${v}`), "--ignore-times");
if (sendDoc) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "launch-kit-"));
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  const para = (t) => t.split(/\n\s*\n/).map((p) => `<p>${esc(p.trim()).replace(/\n/g, "<br>")}</p>`).join("");
  const body = blocks.map((b) => `<h1>${esc(b.name)}</h1>` + [...HEADS, ...EXTRA].filter((h) => b.parts[h]?.trim()).map((h) => `<h2>${h}</h2>${para(b.parts[h])}`).join("")).join("");
  fs.writeFileSync(path.join(tmp, "content.html"), `<html><head><meta charset="utf-8"><style>body{font-family:Arial;font-size:11pt}</style></head><body>${body}</body></html>`);
  execFileSync("textutil", ["-convert", "docx", "-inputencoding", "UTF-8", path.join(tmp, "content.html"), "-output", path.join(tmp, "content.docx")]);
  rclone("copy", path.join(tmp, "content.docx"), remote(project), "--ignore-times", ...(isDrive ? ["--drive-import-formats", "docx"] : []));
  fs.rmSync(tmp, { recursive: true });
}

// 5. Read it back.
const now = new Map(JSON.parse(rclone("lsjson", remote(project), "--hash", "--files-only")).map((f) => [f.Name, f]));
const bad = plan.filter((v) => now.get(v)?.Hashes?.md5 !== md5(path.join(kit, v)));
if (bad.length) die("checksum does not match after upload: " + bad.join(", "));
if (!now.has("content.docx")) die("the content doc is not in Drive");
console.log(`verified ${plan.length} uploaded video(s) and the content doc`);
if (isDrive) {
  const dir = JSON.parse(rclone("lsjson", remote(""), "--dirs-only")).find((d) => d.Name === project);
  console.log(`folder   https://drive.google.com/drive/folders/${dir.ID}\ndoc      https://docs.google.com/document/d/${now.get("content.docx").ID}`);
}
