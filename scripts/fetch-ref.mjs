// Downloads the reference site's images, sprites, fonts and reel into public/ref.
// Study only: these files belong to Mammoth Murals and stay out of git.
import { readFile, writeFile, mkdir, access } from "node:fs/promises";

const { urls, video } = JSON.parse(await readFile(new URL("./ref-assets.json", import.meta.url)));
const out = new URL("../public/ref/", import.meta.url);
await mkdir(out, { recursive: true });

const name = (u) => decodeURIComponent(u.split("/").pop()).replace(/^([0-9a-f]{6})[0-9a-f]{18}_/, "$1-").replace(/[^\w.-]+/g, "-").toLowerCase();
const jobs = urls.map((u) => [u, name(u)]).concat([[video, "showreel.mp4"]]);

for (const [u, file] of jobs) {
  const dest = new URL(file, out);
  try { await access(dest); continue; } catch {}
  const res = await fetch(u, { headers: { "user-agent": "Mozilla/5.0" } });
  if (!res.ok) { console.warn("skip", res.status, u); continue; }
  await writeFile(dest, Buffer.from(await res.arrayBuffer()));
  console.log("got", file);
}
