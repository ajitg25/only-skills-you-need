// Safe sound level, flash count and a contact sheet. The picture is copied, not encoded again.
// node scripts/finish.mjs <raw.mp4> <final.mp4>
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';

const [raw, final] = process.argv.slice(2);
if (!raw || !final) { console.error('Usage: finish.mjs <raw.mp4> <final.mp4>'); process.exit(1); }
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { maxBuffer: 1 << 30 });
  if (r.status !== 0) { console.error(r.error?.message ?? r.stderr.toString().slice(-1500)); process.exit(1); }
  return r;
};
const loudness = (file) => {
  const log = run('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-vn', '-af', 'loudnorm=print_format=json', '-f', 'null', '-']).stderr.toString();
  const j = JSON.parse(log.slice(log.lastIndexOf('{'), log.lastIndexOf('}') + 1));
  return { lufs: Number(j.input_i), peak: Number(j.input_tp) };
};

const tracks = run('ffprobe', ['-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', raw]).stdout.toString().trim();
const before = tracks ? loudness(raw) : null;
if (before && Number.isFinite(before.lufs)) {
  run('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-c:v', 'copy', '-af', `volume=${(-14 - before.lufs).toFixed(2)}dB,alimiter=limit=0.8:attack=2:release=60:level=false,aresample=48000`, '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', final]);
  const after = loudness(final);
  console.log(`sound: ${before.lufs} LUFS, peak ${before.peak} dB -> ${after.lufs} LUFS, peak ${after.peak} dB`);
} else {
  run('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-c', 'copy', '-movflags', '+faststart', final]);
  console.log('sound: none. Add music before posting.');
}

// A flash is a pair of opposite swings of 10% or more in average brightness.
const [w, h] = [54, 96];
const grey = run('ffmpeg', ['-v', 'error', '-i', final, '-vf', `scale=${w}:${h},format=gray`, '-f', 'rawvideo', '-']).stdout;
const count = Math.floor(grey.length / (w * h));
const light = Array.from({ length: count }, (_, f) => { let s = 0; for (let i = f * w * h; i < (f + 1) * w * h; i++) s += (grey[i] / 255) ** 2.2; return s / (w * h); });
const [a, b] = run('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', final]).stdout.toString().trim().split('/').map(Number);
const fps = a / (b || 1);
const swings = []; let turn = light[0]; let way = 0;
light.forEach((v, f) => {
  const d = v - turn;
  if (way && Math.sign(d) === way) turn = v;
  else if (Math.abs(d) >= 0.1) { way = Math.sign(d); turn = v; swings.push(f); }
});
const worst = Math.max(0, ...swings.map((s) => swings.filter((x) => x >= s && x < s + fps).length)) / 2;
console.log(`flashes: at most ${worst} in one second${worst > 3 ? '. TOO MANY: slow the cuts or keep neighbours closer in brightness' : ''}`);

const sheet = join(dirname(final), 'sheet.png');
run('ffmpeg', ['-v', 'error', '-y', '-i', final, '-vf', `select='not(mod(n\\,${Math.max(1, Math.ceil(count / 40))}))',scale=216:-1,tile=10x4`, '-fps_mode', 'passthrough', '-frames:v', '1', sheet]);
console.log(`${final} (${(count / fps).toFixed(1)} s)\n${sheet}`);
if (worst > 3) process.exitCode = 1;
