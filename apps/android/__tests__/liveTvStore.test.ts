jest.mock('../src/lib/storage/StorageService', () => {
  const storedValues = new Map<string, unknown>();
  return {
    __mockStoredValues: storedValues,
    StorageService: class {
      getArray(key: string) {
        const value = storedValues.get(key);
        return Array.isArray(value) ? value : undefined;
      }

      getObject(key: string) {
        return storedValues.get(key);
      }

      getString(key: string) {
        const value = storedValues.get(key);
        return typeof value === 'string' ? value : undefined;
      }

      setArray(key: string, value: unknown[]) {
        storedValues.set(key, value);
      }

      setObject(key: string, value: unknown) {
        storedValues.set(key, value);
      }

      setString(key: string, value: string) {
        storedValues.set(key, value);
      }

      delete(key: string) {
        storedValues.delete(key);
      }
    },
  };
});

const mockStoredValues = jest.requireMock(
  '../src/lib/storage/StorageService',
).__mockStoredValues as Map<string, unknown>;
const liveTvStoreModule =
  require('../src/lib/zustand/liveTvStore') as typeof import('../src/lib/zustand/liveTvStore');
const useLiveTvStore = liveTvStoreModule.default;
import type {
  CustomLiveTvPlaylist,
  LiveTvChannel,
} from '../src/lib/live-tv/types';

const createPlaylist = (id: string, name: string): CustomLiveTvPlaylist => {
  const channel: LiveTvChannel = {
    key: `custom:${id}`,
    name: `${name} News`,
    categories: ['News'],
    languages: ['eng'],
    streams: [
      {
        id: `stream:${id}`,
        url: `https://streams.example/${id}.m3u8`,
        type: 'm3u8',
      },
    ],
    source: 'custom',
  };

  return {id, name, importedAt: 1, channels: [channel]};
};

describe('Live TV playlist storage', () => {
  beforeEach(() => {
    mockStoredValues.clear();
    useLiveTvStore.setState({
      playlists: [],
      activePlaylistId: null,
    });
  });

  it('stores multiple playlists locally and selects the most recently added', () => {
    const first = createPlaylist('first', 'First list');
    const second = createPlaylist('second', 'Second list');

    useLiveTvStore.getState().addPlaylist(first);
    useLiveTvStore.getState().addPlaylist(second);

    expect(useLiveTvStore.getState().playlists).toEqual([first, second]);
    expect(useLiveTvStore.getState().activePlaylistId).toBe('second');
    expect(mockStoredValues.get('custom-playlists-v1')).toEqual([
      first,
      second,
    ]);
    expect(mockStoredValues.get('active-playlist-v1')).toBe('second');
  });

  it('switches active lists, renames them, and picks a valid fallback on removal', () => {
    const first = createPlaylist('first', 'First list');
    const second = createPlaylist('second', 'Second list');
    const {addPlaylist, selectPlaylist, renamePlaylist, removePlaylist} =
      useLiveTvStore.getState();

    addPlaylist(first);
    addPlaylist(second);
    selectPlaylist('first');
    renamePlaylist('second', 'Family channels');

    expect(useLiveTvStore.getState().activePlaylistId).toBe('first');
    expect(useLiveTvStore.getState().playlists[1].name).toBe('Family channels');

    removePlaylist('first');
    expect(useLiveTvStore.getState().playlists).toHaveLength(1);
    expect(useLiveTvStore.getState().activePlaylistId).toBe('second');

    removePlaylist('second');
    expect(useLiveTvStore.getState().playlists).toEqual([]);
    expect(useLiveTvStore.getState().activePlaylistId).toBeNull();
    expect(mockStoredValues.has('active-playlist-v1')).toBe(false);
  });

  it('migrates the old single-playlist save without losing channels', () => {
    const legacy = createPlaylist('legacy-custom-playlist', 'Old list');
    const legacyValue = {
      name: legacy.name,
      importedAt: legacy.importedAt,
      channels: legacy.channels,
    };

    expect(
      liveTvStoreModule.normalizeStoredLiveTvPlaylists(undefined, legacyValue),
    ).toEqual([legacy]);
    expect(liveTvStoreModule.normalizeStoredLiveTvPlaylists([], legacyValue)).toEqual(
      [],
    );
  });
});
