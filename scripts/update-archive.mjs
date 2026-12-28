import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_PATH = path.join(ROOT_DIR, 'data', 'epic-2026.json');
const README_PATH = path.join(ROOT_DIR, 'README.md');

const EPIC_FREE_GAMES_API =
  'https://store-site-backend-static-ipv4.ak.epicgames.com/freeGamesPromotions?locale=en-US&country=US&allowCountries=US';
const EPIC_FREE_GAMES_HUB_URL = 'https://store.epicgames.com/en-US/free-games';
const INVALID_SLUGS = new Set(['', '[]', 'free-games', 'null', 'undefined']);

const TABLE_START_MARKER = '<!-- EPIC_TABLE_START -->';
const TABLE_END_MARKER = '<!-- EPIC_TABLE_END -->';
const VERIFIED_START_MARKER = '<!-- EPIC_LAST_VERIFIED_START -->';
const VERIFIED_END_MARKER = '<!-- EPIC_LAST_VERIFIED_END -->';

function cleanSlugCandidate(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw.trim().replace(/^\/+|\/+$/g, '').replace(/\/home$/i, '');
  if (!cleaned || INVALID_SLUGS.has(cleaned.toLowerCase())) return null;
  return cleaned;
}

function extractStoreUrl(el, isMystery) {
  if (isMystery) return EPIC_FREE_GAMES_HUB_URL;

  const pickFromMappings = (mappings) => {
    if (!Array.isArray(mappings) || mappings.length === 0) return null;
    const preferred = mappings.find(
      (m) => m?.pageType === 'productHome' && cleanSlugCandidate(m?.pageSlug)
    );
    const fallback = mappings.find((m) => cleanSlugCandidate(m?.pageSlug));
    return cleanSlugCandidate(preferred?.pageSlug ?? fallback?.pageSlug);
  };

  const attrSlug = Array.isArray(el.customAttributes)
    ? cleanSlugCandidate(
        el.customAttributes.find((a) => a?.key === 'com.epicgames.app.productSlug')?.value
      )
    : null;

  const productSlug =
    pickFromMappings(el.offerMappings) ??
    pickFromMappings(el.catalogNs?.mappings) ??
    cleanSlugCandidate(el.productSlug) ??
    cleanSlugCandidate(el.urlSlug) ??
    attrSlug;

  if (!productSlug) return EPIC_FREE_GAMES_HUB_URL;
  const prefix = el.offerType === 'BUNDLE' ? 'bundles' : 'p';
  return `https://store.epicgames.com/en-US/${prefix}/${productSlug}`;
}

function formatMysteryTitle(rawTitle) {
  const trimmed = rawTitle.trim();
  const match = /^Mystery Game\s+(\d+)\s*[-–—]\s*(.+)$/i.exec(trimmed);
  if (match) {
    return `Mystery Game #${match[1]} — ${match[2].trim()}`;
  }
  return trimmed;
}

function findPromoWindow(groups, mode, nowMs) {
  if (!Array.isArray(groups)) return null;
  for (const group of groups) {
    const windows = Array.isArray(group?.promotionalOffers) ? group.promotionalOffers : [];
    for (const win of windows) {
      const ds = win?.discountSetting;
      if (!ds || ds.discountType !== 'PERCENTAGE' || ds.discountPercentage !== 0) continue;
      const start = new Date(win.startDate ?? '');
      const end = new Date(win.endDate ?? '');
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) continue;
      if (end.getTime() <= start.getTime()) continue;
      if (mode === 'active' && start.getTime() <= nowMs && nowMs < end.getTime()) {
        return { start, end };
      }
      if (mode === 'upcoming' && start.getTime() > nowMs) {
        return { start, end };
      }
    }
  }
  return null;
}

function parseEpicElements(payload, now) {
  const elements = payload?.data?.Catalog?.searchStore?.elements;
  if (!Array.isArray(elements)) return [];

  const nowMs = now.getTime();
  const results = [];

  for (const el of elements) {
    const rawTitle = (el?.title ?? '').trim();
    if (!rawTitle) continue;

    const activeWin = findPromoWindow(el?.promotions?.promotionalOffers, 'active', nowMs);
    const upcomingWin = activeWin
      ? null
      : findPromoWindow(el?.promotions?.upcomingPromotionalOffers, 'upcoming', nowMs);
    const win = activeWin ?? upcomingWin;
    if (!win) continue;

    const isMystery =
      /^Mystery Game\b/i.test(rawTitle) ||
      Boolean(
        Array.isArray(el.keyImages) &&
          el.keyImages.length > 0 &&
          el.keyImages.every((img) => img?.type === 'VaultClosed')
      );

    const title = isMystery ? formatMysteryTitle(rawTitle) : rawTitle;
    const durationMs = win.end.getTime() - win.start.getTime();
    const isDaily = durationMs <= 36 * 60 * 60 * 1000;
    const format = isDaily ? '24h Mystery' : 'Weekly';

    const decimals = el?.price?.totalPrice?.currencyInfo?.decimals ?? 2;
    const rawPrice = Number(el?.price?.totalPrice?.originalPrice ?? 0);
    const priceUsd =
      Number.isFinite(rawPrice) && rawPrice > 0
        ? Math.round((rawPrice / 10 ** decimals) * 100) / 100
        : null;

    results.push({
      title,
      windowStartUtc: win.start.toISOString().replace(/\.\d{3}Z$/, 'Z'),
      windowEndUtc: win.end.toISOString().replace(/\.\d{3}Z$/, 'Z'),
      format,
      status: activeWin ? 'active' : 'upcoming',
      isMystery,
      storeUrl: extractStoreUrl(el, isMystery),
      originalPriceUsd: priceUsd,
    });
  }

  return results;
}

function formatUtcWindow(startIso, endIso) {
  const s = new Date(startIso);
  const e = new Date(endIso);
  const sStr = s.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const eStr = e.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
  return `${sStr} – ${eStr}`;
}

function formatLastVerified(now) {
  const datePart = now.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const hh = String(now.getUTCHours()).padStart(2, '0');
  const mm = String(now.getUTCMinutes()).padStart(2, '0');
  return `*Last verified: ${datePart} · ${hh}:${mm} UTC*`;
}

function renderMarkdownTable(entries) {
  const lines = [
    '| # | Claim Window (UTC) | Game | Format | Status | Official Store Page |',
    '|---:|---|---|---|---|---|',
  ];

  entries.forEach((entry, idx) => {
    const num = idx + 1;
    const windowStr = formatUtcWindow(entry.windowStartUtc, entry.windowEndUtc);
    const titleCell = entry.isMystery
      ? `*${entry.title.replace(/\|/g, '\\|')} (Unlocks 16:00 UTC)*`
      : `**${entry.title.replace(/\|/g, '\\|')}**`;
    const statusCell =
      entry.status === 'active'
        ? '**Live Now**'
        : entry.status === 'upcoming'
          ? 'Upcoming'
          : 'Expired';
    const linkLabel = entry.isMystery
      ? 'Epic Free Games Vault'
      : entry.status === 'active'
        ? 'Claim on Epic'
        : 'Epic Store';

    lines.push(
      `| ${num} | ${windowStr} | ${titleCell} | ${entry.format} | ${statusCell} | [${linkLabel}](${entry.storeUrl}) |`
    );
  });

  return lines.join('\n');
}

function replaceBetweenMarkers(content, startMarker, endMarker, replacementBody) {
  const startIdx = content.indexOf(startMarker);
  const endIdx = content.indexOf(endMarker);
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
    throw new Error(`Missing markers: ${startMarker} / ${endMarker}`);
  }
  const before = content.slice(0, startIdx + startMarker.length);
  const after = content.slice(endIdx);
  return `${before}\n${replacementBody}\n${after}`;
}

async function main() {
  const now = new Date();
  const nowMs = now.getTime();

  const [prevJsonRaw, prevReadmeRaw] = await Promise.all([
    fs.readFile(DATA_PATH, 'utf8'),
    fs.readFile(README_PATH, 'utf8'),
  ]);
  const existing = JSON.parse(prevJsonRaw);

  const response = await fetch(EPIC_FREE_GAMES_API, {
    headers: {
      'User-Agent': '2026-Epic-Free-Games-Archive/1.0 (+https://gamerdb.org/free-games/epic/)',
      Accept: 'application/json',
    },
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    throw new Error(`Epic API responded with HTTP ${response.status}`);
  }

  const payload = await response.json();
  const liveEntries = parseEpicElements(payload, now);

  const revealedWindowStarts = new Set(
    liveEntries.filter((e) => !e.isMystery).map((e) => e.windowStartUtc)
  );

  const merged = [];

  for (const item of existing) {
    const startMs = new Date(item.windowStartUtc).getTime();
    const endMs = new Date(item.windowEndUtc).getTime();

    if (item.isMystery) {
      if (startMs <= nowMs || revealedWindowStarts.has(item.windowStartUtc)) {
        continue;
      }
    }

    let nextStatus = item.status;
    if (nowMs >= endMs) {
      nextStatus = 'expired';
    } else if (nowMs >= startMs) {
      nextStatus = 'active';
    } else {
      nextStatus = 'upcoming';
    }

    merged.push({ ...item, status: nextStatus });
  }

  for (const live of liveEntries) {
    const idx = merged.findIndex((item) => {
      if (live.isMystery && item.isMystery && item.windowStartUtc === live.windowStartUtc) {
        return true;
      }
      if (!live.isMystery && !item.isMystery) {
        return (
          item.title.toLowerCase() === live.title.toLowerCase() &&
          item.windowStartUtc === live.windowStartUtc
        );
      }
      return false;
    });

    if (idx !== -1) {
      const prev = merged[idx];
      merged[idx] = {
        ...prev,
        title: live.title,
        windowStartUtc: live.windowStartUtc,
        windowEndUtc: live.windowEndUtc,
        format: prev.format === '7-Day Kickoff' ? prev.format : live.format,
        status: live.status,
        isMystery: live.isMystery,
        storeUrl:
          live.storeUrl && live.storeUrl !== EPIC_FREE_GAMES_HUB_URL
            ? live.storeUrl
            : prev.storeUrl,
        originalPriceUsd: live.originalPriceUsd ?? prev.originalPriceUsd ?? null,
      };
    } else {
      merged.push(live);
    }
  }

  merged.sort((a, b) => {
    const diff = new Date(a.windowStartUtc).getTime() - new Date(b.windowStartUtc).getTime();
    if (diff !== 0) return diff;
    if (a.isMystery !== b.isMystery) return a.isMystery ? 1 : -1;
    return a.title.localeCompare(b.title);
  });

  const nextJsonRaw = `${JSON.stringify(merged, null, 2)}\n`;
  const nextTable = renderMarkdownTable(merged);

  const prevTableSliceStart = prevReadmeRaw.indexOf(TABLE_START_MARKER);
  const prevTableSliceEnd = prevReadmeRaw.indexOf(TABLE_END_MARKER);
  const prevTable =
    prevTableSliceStart !== -1 && prevTableSliceEnd !== -1
      ? prevReadmeRaw.slice(prevTableSliceStart + TABLE_START_MARKER.length, prevTableSliceEnd).trim()
      : '';

  const jsonChanged = nextJsonRaw !== prevJsonRaw;
  const tableChanged = nextTable.trim() !== prevTable;

  if (!jsonChanged && !tableChanged) {
    console.log('No archive changes detected.');
    return;
  }

  if (jsonChanged) {
    await fs.writeFile(DATA_PATH, nextJsonRaw, 'utf8');
  }

  let nextReadme = replaceBetweenMarkers(prevReadmeRaw, TABLE_START_MARKER, TABLE_END_MARKER, nextTable);
  nextReadme = replaceBetweenMarkers(
    nextReadme,
    VERIFIED_START_MARKER,
    VERIFIED_END_MARKER,
    formatLastVerified(now)
  );

  if (nextReadme !== prevReadmeRaw) {
    await fs.writeFile(README_PATH, nextReadme, 'utf8');
  }

  console.log(`Archive updated (${merged.length} entries, ${liveEntries.length} live/upcoming from Epic API).`);
}

main().catch((err) => {
  console.error('Failed to update Epic 2026 archive:', err);
  process.exit(1);
});
