/**
 * Generates the brand's raster assets (PWA icons, collection art, product art,
 * hero/promo/OG images) from hand-built SVG compositions using sharp.
 *
 * Run with `npm run icons`. Output lives in /public so the app never depends on
 * external image hosts.
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const iconDir = path.join(root, "public", "icons");
const imageDir = path.join(root, "public", "images");

/**
 * Palette sampled from the brand logo (public/brand/logo-emblem.png): crown gold,
 * copper, rose and wreath orchid over ivory and aubergine. Mirrors the `@theme`
 * tokens in `src/app/globals.css`.
 */
const BRAND = {
  ink: "#191024",
  ivory: "#fcf9f6",
  goldBright: "#eece27",
  goldSoft: "#e8ce55",
  copper: "#d99f52",
  rose: "#cc8165",
  orchid: "#9800cb",
  orchidDeep: "#7a00a3",
};

/** Crown + "E" + wreath emblem cropped from the supplied logo (512x512, transparent). */
const emblemFile = path.join(root, "public", "brand", "logo-emblem.png");

const palettes = {
  bundles: { from: "#1c1029", to: "#4b2166", accent: BRAND.goldBright, label: "Bundles" },
  wigs: { from: "#150c1f", to: "#341a4d", accent: BRAND.goldSoft, label: "Wigs" },
  closures: { from: "#22122f", to: "#592372", accent: BRAND.copper, label: "Closures" },
  frontals: { from: "#120a1a", to: "#2e1745", accent: BRAND.rose, label: "Frontals" },
  accessories: { from: "#2a1338", to: "#6b2a8a", accent: BRAND.goldBright, label: "Accessories" },
  hero: { from: "#191024", to: "#4c1f63", accent: BRAND.goldBright, label: "Human Hair Atelier" },
  promo: { from: "#2a1130", to: BRAND.orchidDeep, accent: BRAND.goldSoft, label: "The Bundle Edit" },
  p1: { from: "#1a1027", to: "#45205f", accent: BRAND.goldBright, label: "Bone Straight" },
  p2: { from: "#160d21", to: "#3b1b55", accent: BRAND.goldSoft, label: "Body Wave" },
  p3: { from: "#1e112c", to: "#51246b", accent: BRAND.rose, label: "Kinky Curly" },
  p4: { from: "#130b1c", to: "#31184a", accent: BRAND.copper, label: "Deep Wave" },
  p5: { from: "#241334", to: "#5f2880", accent: BRAND.goldBright, label: "Loose Wave" },
  p6: { from: "#170e23", to: "#3e1d59", accent: BRAND.goldSoft, label: "HD Lace" },
};

const strands = (accent, seed = 1) => {
  const lines = [];
  for (let i = 0; i < 16; i += 1) {
    const offset = 40 + i * 68 + ((seed * 17) % 40);
    const sway = 120 + ((i * seed * 37) % 220);
    const opacity = 0.1 + (i % 5) * 0.055;
    lines.push(
      `<path d="M ${-80 + i * 62} 1700 C ${sway} ${1280 - i * 22}, ${sway + 180} ${
        900 - i * 14
      }, ${offset} ${520 - i * 12} S ${sway - 90} 180, ${offset + 120} -80" fill="none" stroke="${accent}" stroke-width="${
        1 + (i % 3)
      }" stroke-linecap="round" opacity="${opacity.toFixed(3)}" />`,
    );
  }
  return lines.join("");
};

function artSvg({ id, width, height, from, to, accent, label = "", compact = false, monogram = true }) {
  const gradId = `bg-${id}`;
  const glowId = `glow-${id}`;
  const noiseId = `noise-${id}`;
  const type = compact ? Math.round(width * 0.2) : Math.round(width * 0.075);
  const eyebrow = compact ? 0 : Math.round(width * 0.017);
  const pad = Math.round(width * 0.07);
  // Compact art is icon art: either the legacy "EH" monogram or, when the emblem
  // overlay is composited on top, no lettering at all.
  const wordmark = compact
    ? monogram
      ? `<text x="50%" y="53%" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${type}" fill="${accent}" letter-spacing="${Math.round(width * 0.02)}">EH</text>`
      : ""
    : `<text x="${pad}" y="${height - pad - type * 1.6}" font-family="ui-sans-serif, 'Segoe UI', Arial, sans-serif" font-size="${eyebrow}" letter-spacing="${Math.round(eyebrow * 0.42)}" fill="${accent}" opacity="0.85">THE ELITES HOUSE</text>
  <text x="${pad}" y="${height - pad - type * 0.35}" font-family="Georgia, 'Times New Roman', serif" font-size="${type}" fill="${BRAND.ivory}">${label}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="${gradId}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${from}" />
      <stop offset="55%" stop-color="${to}" />
      <stop offset="100%" stop-color="${from}" />
    </linearGradient>
    <radialGradient id="${glowId}" cx="50%" cy="42%" r="60%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.42" />
      <stop offset="60%" stop-color="${accent}" stop-opacity="0.08" />
      <stop offset="100%" stop-color="${accent}" stop-opacity="0" />
    </radialGradient>
    <filter id="${noiseId}" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" />
      <feColorMatrix type="saturate" values="0" />
    </filter>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#${gradId})" />
  <rect width="${width}" height="${height}" fill="url(#${glowId})" />
  <g opacity="0.95">${strands(accent, id.length + 3)}</g>
  <rect width="${width}" height="${height}" filter="url(#${noiseId})" opacity="0.06" />
  <rect x="${pad / 2}" y="${pad / 2}" width="${width - pad}" height="${height - pad}" fill="none" stroke="${accent}" stroke-opacity="0.28" />
  ${wordmark}
</svg>`;
}


async function render(name, dir, svgOpts) {
  const file = path.join(dir, name);
  const pipeline = sharp(Buffer.from(artSvg(svgOpts)), { density: 144 });
  if (name.endsWith(".jpg")) {
    // Photography-style art compresses far better as JPEG than as noisy PNG.
    await pipeline.jpeg({ quality: 82, mozjpeg: true, progressive: true }).toFile(file);
  } else {
    await pipeline.png({ quality: 92 }).toFile(file);
  }
  return file;
}

/**
 * Renders `artSvg` art with the brand emblem composited on top. `scale` is the
 * emblem's share of the shortest side; `left`/`top` are fractions of the free
 * space around it (0 = flush with the leading edge, 0.5 = centred, 1 = trailing).
 * Sizing by fraction keeps the 2x supersampled output in proportion.
 */
async function renderWithEmblem(name, dir, svgOpts, { scale, left = 0.5, top = 0.5 }) {
  const canvas = await sharp(Buffer.from(artSvg(svgOpts)), { density: 144 }).png().toBuffer();
  const base = await sharp(canvas).metadata();
  const size = Math.round(Math.min(base.width, base.height) * scale);
  const mark = await sharp(emblemFile)
    .resize({ width: size, height: size, fit: "inside" })
    .png()
    .toBuffer();
  const meta = await sharp(mark).metadata();
  const file = path.join(dir, name);
  const pipeline = sharp(canvas).composite([
    {
      input: mark,
      left: Math.round((base.width - meta.width) * left),
      top: Math.round((base.height - meta.height) * top),
    },
  ]);
  if (name.endsWith(".jpg")) {
    await pipeline.jpeg({ quality: 82, mozjpeg: true, progressive: true }).toFile(file);
  } else {
    await pipeline.png({ quality: 92 }).toFile(file);
  }
  return file;
}

async function main() {
  await mkdir(iconDir, { recursive: true });
  await mkdir(imageDir, { recursive: true });

  const p = palettes;

  // Icons put the brand emblem over the aubergine gradient. `compact` + `monogram:
  // false` drops the legacy "EH" monogram so the emblem is the only mark.
  const iconBase = {
    id: "icon",
    width: 512,
    height: 512,
    ...p.bundles,
    label: "",
    compact: true,
    monogram: false,
  };
  await renderWithEmblem("icon-512.png", iconDir, iconBase, { scale: 0.78 });
  await renderWithEmblem("icon-192.png", iconDir, { ...iconBase, width: 192, height: 192 }, { scale: 0.78 });
  await renderWithEmblem(
    "icon-maskable-512.png",
    iconDir,
    { ...iconBase, id: "maskable", from: BRAND.ink, to: BRAND.orchidDeep },
    // The wreath must sit inside the maskable safe circle (80% of the canvas).
    { scale: 0.72 },
  );
  await renderWithEmblem(
    "apple-touch-icon.png",
    iconDir,
    { ...iconBase, id: "apple", width: 180, height: 180 },
    { scale: 0.78 },
  );
  await renderWithEmblem(
    "favicon-32.png",
    iconDir,
    { ...iconBase, id: "favicon", width: 32, height: 32 },
    { scale: 0.94 },
  );

  for (const key of ["bundles", "wigs", "closures", "frontals", "accessories"]) {
    await render(`collection-${key}.jpg`, imageDir, {
      id: key,
      width: 1200,
      height: 1500,
      ...p[key],
    });
  }

  for (const key of ["p1", "p2", "p3", "p4", "p5", "p6"]) {
    await render(`product-${key}.jpg`, imageDir, {
      id: key,
      width: 1200,
      height: 1500,
      ...p[key],
    });
  }

  await render("hero.jpg", imageDir, { id: "hero", width: 1600, height: 1200, ...p.hero });
  await render("promo.jpg", imageDir, { id: "promo", width: 1600, height: 1000, ...p.promo });
  await renderWithEmblem(
    "og-default.jpg",
    imageDir,
    {
      id: "og",
      width: 1200,
      height: 630,
      ...p.hero,
      label: "Luxury Human Hair",
    },
    // Top-right, clear of the wordmark that sits on the bottom-left baseline.
    { scale: 0.46, left: 0.905, top: 0.25 },
  );
  await render("about-atelier.jpg", imageDir, {
    id: "about",
    width: 1400,
    height: 1000,
    ...p.accessories,
    label: "The Atelier",
  });

  console.log("✓ Generated PWA icons and editorial placeholder art in /public");
}

main().catch((error) => {
  console.error("Failed to generate assets:", error);
  process.exit(1);
});
