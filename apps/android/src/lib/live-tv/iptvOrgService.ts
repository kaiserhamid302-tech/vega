import type {LiveTvCatalog, LiveTvChannel, LiveTvStream} from './types';

const API_BASE = 'https://iptv-org.github.io/api';
const MAX_STREAMS_PER_CHANNEL = 30;
const BLOCKED_CATEGORIES = new Set(['adult', 'erotic', 'porn', 'xxx']);

interface IptvChannelRecord {
  id?: string | null;
  name?: string | null;
  country?: string | null;
  categories?: unknown;
  languages?: unknown;
  is_nsfw?: boolean | null;
  website?: string | null;
}

interface IptvStreamRecord {
  channel?: string | null;
  feed?: string | null;
  title?: string | null;
  url?: string | null;
  quality?: string | null;
  labels?: unknown;
}

interface IptvLogoRecord {
  channel?: string | null;
  in_use?: boolean | null;
  url?: string | null;
}

interface CountryRecord {
  code?: string | null;
  name?: string | null;
}

interface NameRecord {
  id?: string | null;
  code?: string | null;
  name?: string | null;
}

const stringValue = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() ? value.trim() : undefined;

const stringList = (value: unknown): string[] =>
  Array.isArray(value)
    ? Array.from(
        new Set(
          value
            .filter((item): item is string => typeof item === 'string')
            .map(item => item.trim())
            .filter(Boolean),
        ),
      )
    : [];

export const inferLiveTvStreamType = (value: string): string => {
  try {
    const pathname = new URL(value).pathname.toLowerCase();
    if (pathname.endsWith('.mpd')) return 'mpd';
    if (pathname.endsWith('.mp4')) return 'mp4';
    if (
      pathname.endsWith('.m3u8') ||
      pathname.endsWith('.m3u') ||
      !pathname.includes('.')
    ) {
      return 'm3u8';
    }
  } catch {
    // The caller already validates the URL before asking for its type.
  }
  return 'm3u8';
};

export const safePublicHttpUrl = (value: unknown): string | undefined => {
  const raw = stringValue(value);
  if (!raw) return undefined;

  try {
    const parsed = new URL(raw);
    if (
      (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') ||
      parsed.username ||
      parsed.password
    ) {
      return undefined;
    }
    return parsed.toString();
  } catch {
    return undefined;
  }
};

async function fetchJson<T>(fileName: string): Promise<T[]> {
  const response = await fetch(`${API_BASE}/${fileName}`, {
    headers: {Accept: 'application/json'},
  });
  if (!response.ok) {
    throw new Error(`IPTV-org ${fileName} request failed (${response.status})`);
  }
  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    throw new Error(`IPTV-org ${fileName} returned an invalid response`);
  }
  return data as T[];
}

async function fetchOptionalJson<T>(fileName: string): Promise<T[]> {
  try {
    return await fetchJson<T>(fileName);
  } catch {
    return [];
  }
}

export const buildLiveTvCatalog = (
  channelRows: IptvChannelRecord[],
  streamRows: IptvStreamRecord[],
  logoRows: IptvLogoRecord[],
  countryRows: CountryRecord[] = [],
  categoryRows: NameRecord[] = [],
  languageRows: NameRecord[] = [],
): LiveTvCatalog => {
  const countryNames: Record<string, string> = {};
  for (const country of countryRows) {
    const code = stringValue(country.code);
    const name = stringValue(country.name);
    if (code && name) countryNames[code] = name;
  }

  const categoryNames: Record<string, string> = {};
  for (const category of categoryRows) {
    const id = stringValue(category.id);
    const name = stringValue(category.name);
    if (id && name) categoryNames[id] = name;
  }

  const languageNames: Record<string, string> = {};
  for (const language of languageRows) {
    const code = stringValue(language.code);
    const name = stringValue(language.name);
    if (code && name) languageNames[code] = name;
  }

  const streamsByChannel = new Map<string, LiveTvStream[]>();
  streamRows.forEach((row, index) => {
    const channelId = stringValue(row.channel);
    const url = safePublicHttpUrl(row.url);
    if (!channelId || !url) return;

    const streams = streamsByChannel.get(channelId) ?? [];
    if (streams.length >= MAX_STREAMS_PER_CHANNEL) return;
    if (streams.some(stream => stream.url === url)) return;

    streams.push({
      id: `${channelId}:${index}`,
      url,
      type: inferLiveTvStreamType(url),
      title: stringValue(row.title),
      quality: stringValue(row.quality),
      labels: stringList(row.labels),
    });
    streamsByChannel.set(channelId, streams);
  });

  const logosByChannel = new Map<string, string>();
  const sortedLogos = [...logoRows].sort(
    (left, right) => Number(Boolean(right.in_use)) - Number(Boolean(left.in_use)),
  );
  for (const logo of sortedLogos) {
    const channelId = stringValue(logo.channel);
    const url = safePublicHttpUrl(logo.url);
    if (channelId && url && !logosByChannel.has(channelId)) {
      logosByChannel.set(channelId, url);
    }
  }

  const channels: LiveTvChannel[] = [];
  for (const row of channelRows) {
    const id = stringValue(row.id);
    const name = stringValue(row.name);
    if (!id || !name || row.is_nsfw === true) continue;

    const categories = stringList(row.categories).filter(
      category => !BLOCKED_CATEGORIES.has(category.toLowerCase()),
    );
    if (categories.length !== stringList(row.categories).length) continue;

    const streams = streamsByChannel.get(id) ?? [];
    if (streams.length === 0) continue;

    const country = stringValue(row.country);
    channels.push({
      key: `iptv:${id}`,
      name,
      country,
      countryName: country ? countryNames[country] ?? country : undefined,
      categories,
      languages: stringList(row.languages),
      logo: logosByChannel.get(id),
      website: safePublicHttpUrl(row.website),
      streams,
      source: 'iptv-org',
    });
  }

  channels.sort((left, right) => left.name.localeCompare(right.name));
  return {channels, countryNames, categoryNames, languageNames, fetchedAt: Date.now()};
};

export const fetchLiveTvCatalog = async (): Promise<LiveTvCatalog> => {
  const [channels, streams, logos, countries, categories, languages] =
    await Promise.all([
      fetchJson<IptvChannelRecord>('channels.json'),
      fetchJson<IptvStreamRecord>('streams.json'),
      fetchJson<IptvLogoRecord>('logos.json'),
      fetchOptionalJson<CountryRecord>('countries.json'),
      fetchOptionalJson<NameRecord>('categories.json'),
      fetchOptionalJson<NameRecord>('languages.json'),
    ]);

  return buildLiveTvCatalog(
    channels,
    streams,
    logos,
    countries,
    categories,
    languages,
  );
};
