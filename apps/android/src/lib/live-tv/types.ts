export type LiveTvSourceKind = 'iptv-org' | 'custom';

export interface LiveTvStream {
  id: string;
  url: string;
  type?: string;
  title?: string;
  quality?: string;
  labels?: string[];
}

export interface LiveTvChannel {
  key: string;
  name: string;
  country?: string;
  countryName?: string;
  categories: string[];
  languages: string[];
  logo?: string;
  website?: string;
  streams: LiveTvStream[];
  source: LiveTvSourceKind;
}

export interface LiveTvCatalog {
  channels: LiveTvChannel[];
  countryNames: Record<string, string>;
  categoryNames: Record<string, string>;
  languageNames: Record<string, string>;
  fetchedAt: number;
}

export interface CustomLiveTvPlaylist {
  id: string;
  name: string;
  importedAt: number;
  channels: LiveTvChannel[];
}

export interface ParsedM3UPlaylist {
  name: string;
  channels: LiveTvChannel[];
  skippedEntries: number;
}
