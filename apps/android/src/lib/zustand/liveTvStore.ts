import {create} from 'zustand';
import {StorageService} from '../storage/StorageService';
import type {CustomLiveTvPlaylist} from '../live-tv/types';

const storage = new StorageService('live-tv');
const FAVORITES_KEY = 'favorites-v1';
const RECENT_KEY = 'recent-v1';
const PLAYLIST_KEY = 'custom-playlist-v1';
const MAX_RECENT_CHANNELS = 50;

interface LiveTvState {
  favoriteKeys: string[];
  recentKeys: string[];
  customPlaylist: CustomLiveTvPlaylist | null;
  toggleFavorite: (channelKey: string) => void;
  recordRecentlyWatched: (channelKey: string) => void;
  setCustomPlaylist: (playlist: CustomLiveTvPlaylist) => void;
  clearCustomPlaylist: () => void;
}

const useLiveTvStore = create<LiveTvState>(set => ({
  favoriteKeys: storage.getArray<string>(FAVORITES_KEY) ?? [],
  recentKeys: storage.getArray<string>(RECENT_KEY) ?? [],
  customPlaylist:
    storage.getObject<CustomLiveTvPlaylist>(PLAYLIST_KEY) ?? null,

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

  setCustomPlaylist: customPlaylist => {
    storage.setObject(PLAYLIST_KEY, customPlaylist);
    set({customPlaylist});
  },

  clearCustomPlaylist: () => {
    storage.delete(PLAYLIST_KEY);
    set({customPlaylist: null});
  },
}));

export default useLiveTvStore;
