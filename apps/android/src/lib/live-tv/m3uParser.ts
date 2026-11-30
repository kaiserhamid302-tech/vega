import {
  inferLiveTvStreamType,
  safePublicHttpUrl,
} from './iptvOrgService';
import type {
  LiveTvChannel,
  LiveTvStream,
  ParsedM3UPlaylist,
} from './types';

export const MAX_M3U_FILE_BYTES = 5 * 1024 * 1024;
export const MAX_M3U_CHANNELS = 1000;

interface M3UEntryMetadata {
  name?: string;
  tvgId?: string;
  logo?: string;
  country?: string;
  languages: string[];
  categories: string[];
}

const parseAttributes = (line: string): Record<string, string> => {
  const attributes: Record<string, string> = {};
  const attributePattern = /([\w-]+)=("(?:[^"\\]|\\.)*"|'[^']*'|[^\s,]*)/g;
  let match: RegExpExecArray | null;

  while ((match = attributePattern.exec(line)) !== null) {
    const value = match[2].replace(/^["']|["']$/g, '').replace(/\\"/g, '"');
    attributes[match[1].toLowerCase()] = value;
  }
  return attributes;
};

const splitValues = (value?: string): string[] =>
  value
    ? Array.from(new Set(value.split(/[;,|]/).map(item => item.trim()).filter(Boolean)))
    : [];

const stableHash = (value: string): string => {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
};

const parseExtInf = (line: string): M3UEntryMetadata => {
  const comma = line.indexOf(',');
  const attributeSection = comma >= 0 ? line.slice(0, comma) : line;
  const title = comma >= 0 ? line.slice(comma + 1).trim() : undefined;
  const attributes = parseAttributes(attributeSection);

  return {
    name:
      title ||
      attributes['tvg-name'] ||
      attributes['tvg-id'] ||
      undefined,
    tvgId: attributes['tvg-id'] || undefined,
    logo: attributes['tvg-logo'] || undefined,
    country: attributes['tvg-country'] || attributes.country || undefined,
    languages: splitValues(attributes['tvg-language']),
    categories: splitValues(attributes['group-title']),
  };
};

export const parseM3UPlaylist = (
  rawText: string,
  playlistName: string,
): ParsedM3UPlaylist => {
  const text = rawText.replace(/^\uFEFF/, '');
  if (text.length > MAX_M3U_FILE_BYTES) {
    throw new Error('Playlist is too large. Choose an M3U file under 5 MB.');
  }

  const lines = text.split(/\r?\n/).map(line => line.trim());
  if (!lines.some(line => line.toUpperCase() === '#EXTM3U')) {
    throw new Error('This file is not an M3U playlist.');
  }

  const displayName = playlistName.trim() || 'Custom M3U';
  const channelMap = new Map<string, LiveTvChannel>();
  const seenUrls = new Set<string>();
  let pending: M3UEntryMetadata | undefined;
  let skippedEntries = 0;

  for (const line of lines) {
    if (!line) continue;
    if (/^#EXTINF:/i.test(line)) {
      pending = parseExtInf(line);
      continue;
    }
    if (line.startsWith('#')) continue;

    const url = safePublicHttpUrl(line);
    if (!url) {
      if (pending) skippedEntries += 1;
      pending = undefined;
      continue;
    }

    const metadata = pending ?? {
      name: undefined,
      tvgId: undefined,
      logo: undefined,
      country: undefined,
      languages: [],
      categories: [],
    };
    pending = undefined;

    if (seenUrls.has(url)) continue;
    seenUrls.add(url);

    let fallbackName = 'Live channel';
    try {
      fallbackName = new URL(url).hostname;
    } catch {
      // safePublicHttpUrl already validates this URL.
    }
    const name = metadata.name?.trim() || fallbackName;
    const groupKey =
      metadata.tvgId?.trim() ||
      `${name.toLowerCase()}|${metadata.country ?? ''}|${metadata.categories.join('|')}`;
    const channelKey = `m3u:${stableHash(`${displayName}|${groupKey}`)}`;
    const stream: LiveTvStream = {
      id: `m3u:${stableHash(url)}`,
      url,
      type: inferLiveTvStreamType(url),
      title: name,
    };
    const existing = channelMap.get(channelKey);

    if (existing) {
      if (existing.streams.length < 30) existing.streams.push(stream);
      continue;
    }
    if (channelMap.size >= MAX_M3U_CHANNELS) {
      skippedEntries += 1;
      continue;
    }

    channelMap.set(channelKey, {
      key: channelKey,
      name,
      country: metadata.country,
      categories: metadata.categories,
      languages: metadata.languages,
      logo: safePublicHttpUrl(metadata.logo),
      streams: [stream],
      source: 'custom',
    });
  }

  if (channelMap.size === 0) {
    throw new Error('No usable HTTP or HTTPS streams were found in this playlist.');
  }

  return {
    name: displayName,
    channels: [...channelMap.values()].sort((left, right) =>
      left.name.localeCompare(right.name),
    ),
    skippedEntries,
  };
};
