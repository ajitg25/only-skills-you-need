// Checks that two versions of a site answer the same way. Only sends GET requests.
// Usage: node compare.mjs <old-url> <new-url> <path> [path...]
// Exit code 1 if any path really differs.
import { createHash } from "node:crypto";

const [oldBase, newBase, ...paths] = process.argv.slice(2);
if (!paths.length) {
  console.error("Usage: node compare.mjs <old-url> <new-url> <path> [path...]");
  process.exit(2);
}

async function get(base, path) {
  const { origin, host } = new URL(base);
  try {
    const res = await fetch(origin + path, { redirect: "manual", signal: AbortSignal.timeout(20_000) });
    let body = Buffer.from(await res.arrayBuffer());
    const type = res.headers.get("content-type") ?? "";
    // The site's own address may appear in pages. Never rewrite fonts or images: it would break the hash.
    if (/text|json|xml|javascript/.test(type)) body = Buffer.from(body.toString("utf8").replaceAll(host, "HOST"));
    const location = (res.headers.get("location") ?? "").replaceAll(host, "HOST");
    return [res.status, type, location, createHash("sha256").update(body).digest("hex").slice(0, 10)].join(" | ");
  } catch (e) {
    return `FAILED ${e.cause?.code ?? e.name}`;
  }
}

let bad = 0;
const queue = [...paths];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let path; (path = queue.shift()); ) {
    const before = await get(oldBase, path), after = await get(newBase, path);
    let result = "same";
    if (before.startsWith("FAILED") || after.startsWith("FAILED")) result = "FAILED";
    else if (before !== after) {
      // Same status, type and redirect, and the old version changes by itself: not caused by the update.
      const head = (s) => s.slice(0, s.lastIndexOf(" | "));
      const again = [await get(oldBase, path), await get(oldBase, path), await get(oldBase, path)];
      result = head(before) === head(after) && again.some((a) => a !== before) ? "VARIES" : "DIFF";
    }
    if (result === "DIFF" || result === "FAILED") bad++;
    console.log(`${result.padEnd(6)} ${path}  [${before}]${result === "same" ? "" : `  =>  [${after}]`}`);
  }
}));
console.log(bad ? `\n${bad} path(s) need a look.` : "\nNo real differences.");
process.exit(bad ? 1 : 0);
