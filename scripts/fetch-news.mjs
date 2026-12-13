import fs from 'node:fs/promises';
import path from 'node:path';
import { XMLParser } from 'fast-xml-parser';

const OUTPUT_PATH = path.resolve(process.cwd(), 'public/data/news.json');
const REQUEST_TIMEOUT_MS = 12000;
const MAX_ITEMS_PER_SOURCE = 15;

const RSS_SOURCES = [
  {
    id: 'the-hacker-news',
    name: 'The Hacker News',
    url: 'https://feeds.feedburner.com/TheHackersNews',
    siteUrl: 'https://thehackernews.com',
    category: 'Cybersecurity',
    badgeColor: 'amber',
  },
  {
    id: 'bleeping-computer',
    name: 'BleepingComputer',
    url: 'https://www.bleepingcomputer.com/feed/',
    siteUrl: 'https://www.bleepingcomputer.com',
    category: 'Cybersecurity',
    badgeColor: 'amber',
  },
  {
    id: 'ars-technica',
    name: 'Ars Technica',
    url: 'https://feeds.arstechnica.com/arstechnica/technology-lab',
    siteUrl: 'https://arstechnica.com',
    category: 'Tech & Industry',
    badgeColor: 'cyan',
  },
  {
    id: 'techcrunch',
    name: 'TechCrunch',
    url: 'https://techcrunch.com/feed/',
    siteUrl: 'https://techcrunch.com',
    category: 'Tech & Industry',
    badgeColor: 'emerald',
  },
  {
    id: 'mit-tech-review',
    name: 'MIT Technology Review',
    url: 'https://www.technologyreview.com/feed/',
    siteUrl: 'https://www.technologyreview.com',
    category: 'AI & Innovation',
    badgeColor: 'purple',
  },
  {
    id: 'the-verge',
    name: 'The Verge',
    url: 'https://www.theverge.com/rss/index.xml',
    siteUrl: 'https://www.theverge.com',
    category: 'AI & Innovation',
    badgeColor: 'purple',
  },
];

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  textNodeName: '#text',
  cdataPropName: '__cdata',
  trimValues: true,
});

function extractText(val) {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'number') return String(val);
  if (Array.isArray(val)) return extractText(val[0]);
  if (typeof val === 'object') {
    return extractText(val.__cdata ?? val['#text'] ?? val['@_href'] ?? '');
  }
  return '';
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&nbsp;/g, ' ');
}

function cleanSummary(rawHtml, maxLen = 220) {
  if (!rawHtml) return '';
  const withoutTags = rawHtml
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  const decoded = decodeHtmlEntities(withoutTags).replace(/\s+/g, ' ').trim();
  if (decoded.length <= maxLen) return decoded;
  return `${decoded.slice(0, maxLen).replace(/\s+\S*$/, '')}…`;
}

function extractImage(item, rawDescription) {
  // Check enclosure
  const enclosure = item.enclosure;
  if (enclosure) {
    const enc = Array.isArray(enclosure) ? enclosure[0] : enclosure;
    const url = enc?.['@_url'];
    const type = enc?.['@_type'] || '';
    if (url && (!type || type.startsWith('image/'))) return url;
  }

  // Check media:content or media:thumbnail
  const mediaContent = item['media:content'];
  if (mediaContent) {
    const mc = Array.isArray(mediaContent) ? mediaContent[0] : mediaContent;
    if (mc?.['@_url']) return mc['@_url'];
  }
  const mediaThumb = item['media:thumbnail'];
  if (mediaThumb) {
    const mt = Array.isArray(mediaThumb) ? mediaThumb[0] : mediaThumb;
    if (mt?.['@_url']) return mt['@_url'];
  }

  // Fallback: first <img src="..."> in description/content
  if (rawDescription) {
    const match = rawDescription.match(/<img[^>]+src=["']([^"']+)["']/i);
    if (match?.[1] && /^https?:\/\//i.test(match[1])) {
      return match[1];
    }
  }

  return null;
}

function extractLink(item) {
  if (!item.link) return '';
  if (typeof item.link === 'string') return item.link.trim();
  if (Array.isArray(item.link)) {
    const alt = item.link.find((l) => l?.['@_rel'] === 'alternate' && l?.['@_href']);
    if (alt) return alt['@_href'];
    const firstHref = item.link.find((l) => l?.['@_href']);
    if (firstHref) return firstHref['@_href'];
    return extractText(item.link[0]);
  }
  if (typeof item.link === 'object') {
    return item.link['@_href'] || extractText(item.link);
  }
  return '';
}

function normalizeDate(rawDate) {
  const str = extractText(rawDate);
  if (!str) return new Date().toISOString();
  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) return new Date().toISOString();
  return parsed.toISOString();
}

async function fetchWithTimeout(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Bie77-Portfolio-NewsBot/1.0 (+https://github.com/bie71)',
        Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, application/json',
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText}`);
    }
    return res;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchRssSource(source) {
  const res = await fetchWithTimeout(source.url);
  const xmlText = await res.text();
  const parsed = xmlParser.parse(xmlText);

  let rawItems = [];
  if (parsed?.rss?.channel?.item) {
    rawItems = Array.isArray(parsed.rss.channel.item)
      ? parsed.rss.channel.item
      : [parsed.rss.channel.item];
  } else if (parsed?.feed?.entry) {
    rawItems = Array.isArray(parsed.feed.entry)
      ? parsed.feed.entry
      : [parsed.feed.entry];
  }

  const items = rawItems
    .slice(0, MAX_ITEMS_PER_SOURCE)
    .map((item, idx) => {
      const title = decodeHtmlEntities(extractText(item.title)).replace(/\s+/g, ' ').trim();
      const link = extractLink(item);
      const rawDesc =
        extractText(item['content:encoded']) ||
        extractText(item.description) ||
        extractText(item.summary) ||
        extractText(item.content);
      const summary = cleanSummary(rawDesc);
      const publishedAt = normalizeDate(item.pubDate || item.published || item.updated || item['dc:date']);
      const image = extractImage(item, rawDesc);

      if (!title || !link) return null;

      return {
        id: `${source.id}-${idx}-${Buffer.from(link).toString('base64url').slice(0, 10)}`,
        title,
        link,
        summary,
        publishedAt,
        sourceId: source.id,
        source: source.name,
        sourceUrl: source.siteUrl,
        category: source.category,
        badgeColor: source.badgeColor,
        image,
      };
    })
    .filter(Boolean);

  return { source, items };
}

async function fetchHackerNewsYC() {
  const source = {
    id: 'hacker-news-yc',
    name: 'Hacker News (YC)',
    siteUrl: 'https://news.ycombinator.com',
    category: 'Developer',
    badgeColor: 'cyan',
  };

  const res = await fetchWithTimeout('https://hacker-news.firebaseio.com/v0/topstories.json');
  const ids = (await res.json()).slice(0, 20);

  const storyResults = await Promise.allSettled(
    ids.map(async (id) => {
      const r = await fetchWithTimeout(`https://hacker-news.firebaseio.com/v0/item/${id}.json`);
      return r.json();
    })
  );

  const items = storyResults
    .filter((r) => r.status === 'fulfilled' && r.value && r.value.title && !r.value.deleted)
    .map((r) => r.value)
    .filter((story) => story.url)
    .slice(0, MAX_ITEMS_PER_SOURCE)
    .map((story) => ({
      id: `hn-yc-${story.id}`,
      title: story.title.trim(),
      link: story.url,
      summary: `Diskusi developer di Hacker News • ${story.score ?? 0} poin • ${story.descendants ?? 0} komentar oleh ${story.by ?? 'community'}.`,
      publishedAt: new Date((story.time || Math.floor(Date.now() / 1000)) * 1000).toISOString(),
      sourceId: source.id,
      source: source.name,
      sourceUrl: `https://news.ycombinator.com/item?id=${story.id}`,
      category: source.category,
      badgeColor: source.badgeColor,
      image: null,
      points: story.score ?? 0,
      comments: story.descendants ?? 0,
    }));

  return { source, items };
}

async function main() {
  console.log('Fetching latest tech & cybersecurity news...');

  const tasks = [
    ...RSS_SOURCES.map((src) => fetchRssSource(src)),
    fetchHackerNewsYC(),
  ];

  const settled = await Promise.allSettled(tasks);

  const allItems = [];
  const sourceMeta = [];

  settled.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      const { source, items } = result.value;
      allItems.push(...items);
      sourceMeta.push({
        id: source.id,
        name: source.name,
        siteUrl: source.siteUrl,
        category: source.category,
        count: items.length,
        status: 'ok',
      });
      console.log(`  [OK] ${source.name}: ${items.length} articles`);
    } else {
      const fallbackName = RSS_SOURCES[index]?.name || 'Hacker News (YC)';
      console.warn(`  [WARN] ${fallbackName} failed: ${result.reason?.message || result.reason}`);
      sourceMeta.push({
        id: RSS_SOURCES[index]?.id || 'hacker-news-yc',
        name: fallbackName,
        siteUrl: RSS_SOURCES[index]?.siteUrl || 'https://news.ycombinator.com',
        category: RSS_SOURCES[index]?.category || 'Developer',
        count: 0,
        status: 'error',
      });
    }
  });

  if (allItems.length === 0) {
    console.warn('No articles fetched. Keeping existing news.json if available.');
    try {
      await fs.access(OUTPUT_PATH);
      return;
    } catch {
      // Fall through to write empty valid JSON
    }
  }

  // Deduplicate by link
  const seen = new Set();
  const deduped = allItems.filter((item) => {
    const key = item.link.replace(/\/+$/, '').toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // Sort newest first
  deduped.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  const payload = {
    updatedAt: new Date().toISOString(),
    totalCount: deduped.length,
    categories: ['Semua', 'Cybersecurity', 'AI & Innovation', 'Tech & Industry', 'Developer'],
    sources: sourceMeta,
    items: deduped,
  };

  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await fs.writeFile(OUTPUT_PATH, JSON.stringify(payload, null, 2), 'utf8');
  console.log(`Saved ${deduped.length} articles to ${OUTPUT_PATH}`);
}

main().catch((err) => {
  console.error('Fatal error fetching news:', err);
  process.exit(1);
});
