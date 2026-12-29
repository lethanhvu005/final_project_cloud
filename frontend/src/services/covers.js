import { categoryLabel } from "./catalogText.js";

const KNOWN_COVERS = {
  9786041000001: "/covers/hoa-vang.svg",
  9786041000002: "/covers/mat-biec.svg",
  9786041000003: "/covers/de-men.svg",
  9786041000004: "/covers/nha-gia-kim.svg",
  9786041000005: "/covers/hoang-tu-be.svg",
  9786041000006: "/covers/dac-nhan-tam.svg",
  9786041000007: "/covers/luoc-su-thoi-gian.svg",
  9786041000008: "/covers/clean-code.svg",
  9786041000009: "/covers/ddia.svg",
  9786041000010: "/covers/tuoi-tre.svg",
};

const TITLE_COVERS = [
  ["hoa vàng trên cỏ xanh", "/covers/hoa-vang.svg"],
  ["mắt biếc", "/covers/mat-biec.svg"],
  ["dế mèn", "/covers/de-men.svg"],
  ["nhà giả kim", "/covers/nha-gia-kim.svg"],
  ["hoàng tử bé", "/covers/hoang-tu-be.svg"],
  ["đắc nhân tâm", "/covers/dac-nhan-tam.svg"],
  ["lược sử thời gian", "/covers/luoc-su-thoi-gian.svg"],
  ["clean code", "/covers/clean-code.svg"],
  ["data-intensive", "/covers/ddia.svg"],
  ["tuổi trẻ đáng giá", "/covers/tuoi-tre.svg"],
];

export const COVER_PRESETS = [
  ["/covers/clean-code.svg", "Technology · Teal"],
  ["/covers/ddia.svg", "Systems · Deep purple"],
  ["/covers/hoa-vang.svg", "Literature · Meadow"],
  ["/covers/mat-biec.svg", "Fiction · Turquoise"],
  ["/covers/nha-gia-kim.svg", "Classics · Desert gold"],
  ["/covers/luoc-su-thoi-gian.svg", "Science · Space"],
  ["/covers/dac-nhan-tam.svg", "Self-help · Burgundy"],
  ["/covers/tuoi-tre.svg", "Inspiration · Blue"],
];

const PALETTES = [
  ["#1d4ed8", "#1e3a8a", "#93c5fd", "#dbeafe"],
  ["#0f766e", "#134e4a", "#5eead4", "#ccfbf1"],
  ["#6d28d9", "#3b0764", "#c4b5fd", "#ede9fe"],
  ["#b45309", "#78350f", "#fcd34d", "#fef3c7"],
  ["#be123c", "#881337", "#fda4af", "#ffe4e6"],
  ["#15803d", "#14532d", "#86efac", "#dcfce7"],
];

function escapeXml(text = "") {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function wrapLines(text, maxChars = 15, maxLines = 3) {
  const words = String(text || "Library book")
    .trim()
    .split(/\s+/);
  const lines = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines.map((line) =>
    line.length > maxChars + 3 ? `${line.slice(0, maxChars)}…` : line,
  );
}

export function buildGeneratedCover({
  title = "New book",
  author = "Library",
  category = "General",
  index = 0,
}) {
  const seed =
    String(title)
      .split("")
      .reduce((acc, ch) => acc + ch.charCodeAt(0), 0) + Number(index || 0);
  const [c1, c2, accent, light] = PALETTES[seed % PALETTES.length];
  const lines = wrapLines(title, 15, 3);
  const catText = escapeXml(
    categoryLabel(category || "Library")
      .toUpperCase()
      .slice(0, 22),
  );
  const authorText = escapeXml((author || "Author").slice(0, 24));
  const titleSvg = lines
    .map(
      (line, idx) =>
        `<text x="32" y="${98 + idx * 28}" fill="#ffffff" font-family="Georgia, serif" font-size="21" font-weight="700">${escapeXml(line)}</text>`,
    )
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 340" width="240" height="340">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="240" height="340" rx="12" fill="url(#g)"/>
    <rect x="0" y="0" width="14" height="340" fill="#000000" opacity="0.35"/>
    <circle cx="176" cy="224" r="56" fill="${accent}" opacity="0.18"/>
    <circle cx="152" cy="238" r="32" fill="${light}" opacity="0.16"/>
    <rect x="22" y="22" width="198" height="296" rx="6" fill="none" stroke="${light}" stroke-opacity="0.28" stroke-width="1.2"/>
    <text x="32" y="52" fill="${accent}" font-family="Segoe UI, sans-serif" font-size="9.5" font-weight="700" letter-spacing="1.6">${catText}</text>
    ${titleSvg}
    <line x1="32" y1="${106 + lines.length * 26}" x2="104" y2="${106 + lines.length * 26}" stroke="${accent}" stroke-width="2"/>
    <text x="32" y="298" fill="${light}" font-family="Segoe UI, sans-serif" font-size="11.5" font-weight="600">${authorText}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function resolveBookCoverUrl(book = {}, index = 0) {
  const custom = book.cover_url?.trim();
  if (custom) return custom;
  const isbn = String(book.isbn || "").trim();
  if (KNOWN_COVERS[isbn]) return KNOWN_COVERS[isbn];
  const lowerTitle = String(book.title || book.book_title || "").toLowerCase();
  for (const [needle, path] of TITLE_COVERS) {
    if (lowerTitle.includes(needle)) return path;
  }
  return buildGeneratedCover({
    title: book.title || book.book_title,
    author: book.author,
    category: book.category || book.book_category,
    index: book.id ?? index,
  });
}
