import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const employees = JSON.parse(await readFile("src/app/cards/[slug]/employees.json", "utf8"));
const logo = await readFile("public/logo-reispeq.svg", "utf8");
// Only the emblem is legible at launcher size. Leave corners square for OS masks.
const emblem = logo.match(/<g[\s\S]*?<\/g>/)?.[0];
if (!emblem) throw new Error("Missing Reispeq emblem");
const badge = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="176" height="176" viewBox="0 0 64 64">
  <circle cx="32" cy="32" r="31" fill="white"/>
  <g transform="translate(2 6)">${emblem}</g>
</svg>`);

for (const { slug, first } of employees) {
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error("Invalid employee slug");
  const dir = `public/cards/${slug}/launcher`;
  await mkdir(dir, { recursive: true });
  const image = await sharp(`public/cards/${slug}.webp`)
    .rotate().resize(512, 512, { position: "centre" }).flatten({ background: "white" })
    .composite([{ input: badge, left: 306, top: 306 }]).png().toBuffer();
  const icons = [];
  for (const size of [180, 192, 512]) {
    const src = `portrait-${size}.png`;
    await sharp(image).resize(size).png().toFile(`${dir}/${src}`);
    icons.push({ src, sizes: `${size}x${size}`, type: "image/png" });
  }
  // Resolve relative to the manifest so project-page base paths work too.
  await writeFile(`${dir}/card.webmanifest`, JSON.stringify({
    name: first, short_name: first, start_url: "../", scope: "../",
    display: "standalone", background_color: "#eef0fa", theme_color: "#2f318c", icons
  }, null, 2));
}
