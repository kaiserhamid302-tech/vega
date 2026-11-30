import {create} from 'zustand';
import {StorageService} from '../storage/StorageService';
import type {CustomLiveTvPlaylist} from '../live-tv/types';

const storage = new StorageService('live-tv');
const FAVORITES_KEY = 'favorites-v1';
const RECENT_KEY = 'recent-v1';
const PLAYLISTS_KEY = 'custom-playlists-v1';
const ACTIVE_PLAYLIST_KEY = 'active-playlist-v1';
const LEGACY_PLAYLIST_KEY = 'custom-playlist-v1';
const MAX_RECENT_CHANNELS = 50;

type LegacyCustomLiveTvPlaylist = Omit<CustomLiveTvPlaylist, 'id'>;

export const normalizeStoredLiveTvPlaylists = (
  saved: CustomLiveTvPlaylist[] | undefined,
  legacy: LegacyCustomLiveTvPlaylist | undefined,
): CustomLiveTvPlaylist[] =>
  saved ??
  (legacy ? [{...legacy, id: 'legacy-custom-playlist'}] : []);

const savedPlaylists = storage.getArray<CustomLiveTvPlaylist>(PLAYLISTS_KEY);
const legacyPlaylist =
  storage.getObject<LegacyCustomLiveTvPlaylist>(LEGACY_PLAYLIST_KEY);
const initialPlaylists = normalizeStoredLiveTvPlaylists(
  savedPlaylists,
  legacyPlaylist,
);

if (savedPlaylists === undefined && legacyPlaylist) {
  storage.setArray(PLAYLISTS_KEY, initialPlaylists);
  storage.setString(ACTIVE_PLAYLIST_KEY, initialPlaylists[0].id);
}

const savedActivePlaylistId = storage.getString(ACTIVE_PLAYLIST_KEY);
const initialActivePlaylistId = initialPlaylists.some(
  playlist => playlist.id === savedActivePlaylistId,
)
  ? savedActivePlaylistId!
  : (initialPlaylists[0]?.id ?? null);

interface LiveTvState {
  favoriteKeys: string[];
  recentKeys: string[];
  playlists: CustomLiveTvPlaylist[];
  activePlaylistId: string | null;
  toggleFavorite: (channelKey: string) => void;
  recordRecentlyWatched: (channelKey: string) => void;
  addPlaylist: (playlist: CustomLiveTvPlaylist) => void;
  selectPlaylist: (playlistId: string | null) => void;
  renamePlaylist: (playlistId: string, name: string) => void;
  removePlaylist: (playlistId: string) => void;
}

const useLiveTvStore = create<LiveTvState>(set => ({
  favoriteKeys: storage.getArray<string>(FAVORITES_KEY) ?? [],
  recentKeys: storage.getArray<string>(RECENT_KEY) ?? [],
  playlists: initialPlaylists,
  activePlaylistId: initialActivePlaylistId,

  toggleFavorite: channelKey => {
    set(state => {
      const favoriteKeys = state.favoriteKeys.includes(channelKey)
        ? state.favoriteKeys.filter(key => key !== channelKey)
        : [...state.favoriteKeys, channelKey];
      storage.setArray(FAVORITES_KEY, favoriteKeys);
      return {favoriteKeys};
    });
  },

  recordRecentlyWatched: channelKey => {
    set(state => {
      const recentKeys = [
        channelKey,
        ...state.recentKeys.filter(key => key !== channelKey),
      ].slice(0, MAX_RECENT_CHANNELS);
      storage.setArray(RECENT_KEY, recentKeys);
      return {recentKeys};
    });
  },

  addPlaylist: playlist => {
    set(state => {
      const playlists = [
        ...state.playlists.filter(item => item.id !== playlist.id),
        playlist,
      ];
      storage.setArray(PLAYLISTS_KEY, playlists);
      storage.setString(ACTIVE_PLAYLIST_KEY, playlist.id);
      return {playlists, activePlaylistId: playlist.id};
    });
  },

  selectPlaylist: playlistId => {
    set(state => {
      const activePlaylistId =
        playlistId && state.playlists.some(item => item.id === playlistId)
          ? playlistId
          : null;
      if (activePlaylistId) {
        storage.setString(ACTIVE_PLAYLIST_KEY, activePlaylistId);
      } else {
        storage.delete(ACTIVE_PLAYLIST_KEY);
      }
      return {activePlaylistId};
    });
  },

  renamePlaylist: (playlistId, name) => {
    const normalizedName = name.trim();
    if (!normalizedName) return;
    set(state => {
      const playlists = state.playlists.map(playlist =>
        playlist.id === playlistId
          ? {...playlist, name: normalizedName}
          : playlist,
      );
      storage.setArray(PLAYLISTS_KEY, playlists);
      return {playlists};
    });
  },

  removePlaylist: playlistId => {
    set(state => {
      const playlists = state.playlists.filter(
        playlist => playlist.id !== playlistId,
      );
      const activePlaylistId =
        state.activePlaylistId === playlistId
          ? (playlists[0]?.id ?? null)
          : state.activePlaylistId;
      storage.setArray(PLAYLISTS_KEY, playlists);
      if (activePlaylistId) {
        storage.setString(ACTIVE_PLAYLIST_KEY, activePlaylistId);
      } else {
        storage.delete(ACTIVE_PLAYLIST_KEY);
      }
      return {playlists, activePlaylistId};
    });
  },
}));

export default useLiveTvStore;
