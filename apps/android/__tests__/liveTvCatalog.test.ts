import {
  buildLiveTvCatalog,
  inferLiveTvStreamType,
  safePublicHttpUrl,
} from '../src/lib/live-tv/iptvOrgService';

describe('safePublicHttpUrl', () => {
  it('accepts public HTTP and HTTPS URLs but rejects other schemes and credentials', () => {
    expect(safePublicHttpUrl('https://streams.example/live.m3u8')).toBe(
      'https://streams.example/live.m3u8',
    );
    expect(safePublicHttpUrl('http://streams.example/live.m3u8')).toBe(
      'http://streams.example/live.m3u8',
    );
    expect(safePublicHttpUrl('file:///tmp/live.m3u8')).toBeUndefined();
    expect(safePublicHttpUrl('javascript:alert(1)')).toBeUndefined();
    expect(
      safePublicHttpUrl('https://user:pass@streams.example/live.m3u8'),
    ).toBeUndefined();
    expect(safePublicHttpUrl('not a url')).toBeUndefined();
  });
});

describe('inferLiveTvStreamType', () => {
  it('recognizes common direct stream formats and defaults extensionless feeds to HLS', () => {
    expect(inferLiveTvStreamType('https://cdn.example/channel.mpd')).toBe(
      'mpd',
    );
    expect(inferLiveTvStreamType('https://cdn.example/channel.mp4')).toBe(
      'mp4',
    );
    expect(inferLiveTvStreamType('https://cdn.example/live.m3u8?token=x')).toBe(
      'm3u8',
    );
    expect(inferLiveTvStreamType('https://cdn.example/live')).toBe('m3u8');
  });
});

describe('buildLiveTvCatalog', () => {
  it('maps public channels and metadata while excluding adult or unsafe entries', () => {
    const catalog = buildLiveTvCatalog(
      [
        {
          id: 'news',
          name: 'News One',
          country: 'BD',
          categories: ['news'],
          languages: ['ben'],
          website: 'https://news.example',
        },
        {
          id: 'adult',
          name: 'Adult Channel',
          categories: ['adult'],
        },
        {
          id: 'nsfw',
          name: 'Marked NSFW',
          is_nsfw: true,
        },
        {id: 'no-stream', name: 'Unavailable'},
      ],
      [
        {
          channel: 'news',
          url: 'https://stream.example/news.m3u8',
          quality: '1080p',
          labels: ['HD'],
        },
        {channel: 'news', url: 'javascript:alert(1)'},
        {channel: 'adult', url: 'https://stream.example/adult.m3u8'},
        {channel: 'nsfw', url: 'https://stream.example/nsfw.m3u8'},
      ],
      [
        {
          channel: 'news',
          url: 'https://logos.example/news.png',
          in_use: true,
        },
        {channel: 'news', url: 'file:///unsafe.png', in_use: true},
      ],
      [{code: 'BD', name: 'Bangladesh'}],
      [{id: 'news', name: 'News'}],
      [{code: 'ben', name: 'Bengali'}],
    );

    expect(catalog.channels).toHaveLength(1);
    expect(catalog.channels[0]).toMatchObject({
      key: 'iptv:news',
      name: 'News One',
      country: 'BD',
      countryName: 'Bangladesh',
      categories: ['news'],
      languages: ['ben'],
      logo: 'https://logos.example/news.png',
      website: 'https://news.example/',
      source: 'iptv-org',
    });
    expect(catalog.channels[0].streams[0]).toMatchObject({
      url: 'https://stream.example/news.m3u8',
      type: 'm3u8',
      quality: '1080p',
      labels: ['HD'],
    });
    expect(catalog.categoryNames.news).toBe('News');
    expect(catalog.languageNames.ben).toBe('Bengali');
  });

  it('caps duplicate stream rows and limits each channel to 30 safe sources', () => {
    const rows = Array.from({length: 40}, (_, index) => ({
      channel: 'one',
      url:
        index === 1
          ? 'https://stream.example/0.m3u8'
          : `https://stream.example/${index}.m3u8`,
    }));
    const catalog = buildLiveTvCatalog(
      [{id: 'one', name: 'Channel One'}],
      rows,
      [],
    );

    expect(catalog.channels[0].streams).toHaveLength(30);
    expect(
      catalog.channels[0].streams.some(
        stream => stream.url === 'https://stream.example/1.m3u8',
      ),
    ).toBe(false);
    expect(
      catalog.channels[0].streams.some(
        stream => stream.url === 'https://stream.example/31.m3u8',
      ),
    ).toBe(false);
  });
});
