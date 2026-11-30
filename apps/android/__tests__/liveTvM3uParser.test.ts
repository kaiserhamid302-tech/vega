import {
  MAX_M3U_CHANNELS,
  parseM3UPlaylist,
} from '../src/lib/live-tv/m3uParser';

describe('parseM3UPlaylist', () => {
  it('groups multiple public streams and keeps channel metadata', () => {
    const playlist = parseM3UPlaylist(
      [
        '#EXTM3U',
        '#EXTINF:-1 tvg-id="news.bd" tvg-logo="https://logos.example/news.png" group-title="News",News One',
        'https://streams.example/one.m3u8',
        '#EXTINF:-1 tvg-id="news.bd" group-title="News",News One HD',
        'https://streams.example/two.m3u8',
      ].join('\n'),
      'My channels',
    );

    expect(playlist.name).toBe('My channels');
    expect(playlist.channels).toHaveLength(1);
    expect(playlist.channels[0]).toMatchObject({
      name: 'News One',
      logo: 'https://logos.example/news.png',
      categories: ['News'],
      source: 'custom',
    });
    expect(playlist.channels[0].streams).toHaveLength(2);
    expect(playlist.channels[0].streams[0].type).toBe('m3u8');
  });

  it('skips insecure schemes and credential-bearing stream URLs', () => {
    const playlist = parseM3UPlaylist(
      [
        '#EXTM3U',
        '#EXTINF:-1,Invalid scheme',
        'file:///tmp/channel.m3u8',
        '#EXTINF:-1,Credentials',
        'https://user:pass@streams.example/private.m3u8',
        '#EXTINF:-1,Public',
        'https://streams.example/public.m3u8',
      ].join('\n'),
      'Safe list',
    );

    expect(playlist.channels).toHaveLength(1);
    expect(playlist.channels[0].name).toBe('Public');
    expect(playlist.skippedEntries).toBe(2);
  });

  it('rejects non-M3U text and limits very large imports', () => {
    expect(() => parseM3UPlaylist('https://streams.example/a.m3u8', 'bad')).toThrow(
      'not an M3U playlist',
    );
    const large = [
      '#EXTM3U',
      ...Array.from({length: MAX_M3U_CHANNELS + 1}, (_, index) =>
        `#EXTINF:-1,Channel ${index}\nhttps://stream.example/${index}.m3u8`,
      ),
    ].join('\n');
    const parsed = parseM3UPlaylist(large, 'Large list');
    expect(parsed.channels).toHaveLength(MAX_M3U_CHANNELS);
    expect(parsed.skippedEntries).toBeGreaterThan(0);
  });
});
