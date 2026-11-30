import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import {FlashList} from '@shopify/flash-list';
import {useQuery} from '@tanstack/react-query';
import {File} from 'expo-file-system';
import * as DocumentPicker from 'expo-document-picker';
import React, {useCallback, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import AppMenu from '../../components/navigation/AppMenu';
import LiveTvChannelCard from '../../components/live-tv/LiveTvChannelCard';
import LiveTvOptionSheet, {
  type LiveTvOption,
} from '../../components/live-tv/LiveTvOptionSheet';
import LiveTvPlaylistSheet from '../../components/live-tv/LiveTvPlaylistSheet';
import AppText from '../../components/ui/Text';
import {
  MAX_M3U_FILE_BYTES,
  parseM3UPlaylist,
} from '../../lib/live-tv/m3uParser';
import {fetchLiveTvCatalog} from '../../lib/live-tv/iptvOrgService';
import type {
  LiveTvChannel,
  LiveTvCatalog,
  LiveTvStream,
} from '../../lib/live-tv/types';
import type {EpisodeLink, Stream} from '../../lib/providers/types';
import useContentStore from '../../lib/zustand/contentStore';
import useLiveTvStore from '../../lib/zustand/liveTvStore';
import {useM3Colors} from '../../theme/M3PaletteContext';
import type {RootStackParamList, TabStackParamList} from '../../App';
import {isTV} from '../../lib/tv/constants';

type Props = BottomTabScreenProps<TabStackParamList, 'LiveTvStack'>;
type LiveTvTab = 'all' | 'favorites' | 'recent';
type FilterKind = 'country' | 'category' | 'language';

const CATALOG_QUERY_KEY = ['live-tv', 'catalog-v1'];
const CATALOG_STALE_MS = 6 * 60 * 60 * 1000;
const createPlaylistId = () =>
  `m3u-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;

const Button = ({
  icon,
  label,
  onPress,
  selected = false,
  compact = false,
}: {
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  label: string;
  onPress: () => void;
  selected?: boolean;
  compact?: boolean;
}) => {
  const colors = useM3Colors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{selected}}
      onPress={onPress}
      style={({pressed}) => ({
        alignItems: 'center',
        backgroundColor: selected ? colors.primary : '#151518',
        borderColor: selected ? colors.primary : '#2B292F',
        borderRadius: 999,
        borderWidth: 1,
        flexDirection: 'row',
        gap: compact ? 5 : 7,
        justifyContent: 'center',
        minHeight: compact ? 35 : 41,
        opacity: pressed ? 0.8 : 1,
        paddingHorizontal: compact ? 10 : 13,
      })}>
      <MaterialCommunityIcons
        name={icon}
        size={compact ? 15 : 17}
        color={selected ? '#FFFFFF' : colors.onSurface}
      />
      <AppText
        role={selected ? 'labelMediumEmphasized' : 'labelMedium'}
        numberOfLines={1}
        style={{
          color: selected ? '#FFFFFF' : colors.onSurface,
          fontSize: compact ? 11 : 12,
        }}>
        {label}
      </AppText>
    </Pressable>
  );
};

const FilterChip = ({
  icon,
  label,
  active,
  onPress,
}: {
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  label: string;
  active: boolean;
  onPress: () => void;
}) => {
  const colors = useM3Colors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({pressed}) => ({
        alignItems: 'center',
        backgroundColor: active ? '#35101B' : '#121214',
        borderColor: active ? colors.primary : '#29272D',
        borderRadius: 999,
        borderWidth: 1,
        flexDirection: 'row',
        gap: 6,
        minHeight: 36,
        opacity: pressed ? 0.78 : 1,
        paddingHorizontal: 10,
      })}>
      <MaterialCommunityIcons
        name={icon}
        size={15}
        color={active ? colors.primary : colors.onSurface}
      />
      <AppText
        numberOfLines={1}
        role="labelSmallEmphasized"
        style={{color: '#F3F1F4', maxWidth: 105}}>
        {label}
      </AppText>
      <MaterialCommunityIcons
        name="chevron-down"
        size={15}
        color={colors.onSurfaceVariant}
      />
    </Pressable>
  );
};

const getStreamType = (stream: LiveTvStream): string =>
  stream.type || 'm3u8';

const LiveTvScreen = ({navigation}: Props) => {
  const colors = useM3Colors();
  const insets = useSafeAreaInsets();
  const provider = useContentStore(state => state.provider);
  const {
    playlists,
    activePlaylistId,
    favoriteKeys,
    recentKeys,
    toggleFavorite,
    recordRecentlyWatched,
    addPlaylist,
    selectPlaylist,
    renamePlaylist,
    removePlaylist,
  } = useLiveTvStore();
  const [activeTab, setActiveTab] = useState<LiveTvTab>('all');
  const [searchText, setSearchText] = useState('');
  const [countryFilter, setCountryFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [languageFilter, setLanguageFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterKind | null>(null);
  const [selectedChannel, setSelectedChannel] = useState<LiveTvChannel | null>(
    null,
  );
  const [menuVisible, setMenuVisible] = useState(false);
  const [playlistManagerVisible, setPlaylistManagerVisible] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [sortBySources, setSortBySources] = useState(true);
  const [importMessage, setImportMessage] = useState('');
  const activePlaylist =
    playlists.find(playlist => playlist.id === activePlaylistId) ?? null;

  const {
    data: catalog,
    error,
    isLoading,
    isRefetching,
    refetch,
  } = useQuery<LiveTvCatalog, Error>({
    queryKey: CATALOG_QUERY_KEY,
    queryFn: () => fetchLiveTvCatalog(),
    staleTime: CATALOG_STALE_MS,
    gcTime: 24 * 60 * 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  const channels = useMemo(() => {
    const seen = new Set<string>();
    return [...(catalog?.channels ?? []), ...(activePlaylist?.channels ?? [])]
      .filter(channel => {
        if (seen.has(channel.key)) return false;
        seen.add(channel.key);
        return true;
      })
      .sort((left, right) => left.name.localeCompare(right.name));
  }, [activePlaylist?.channels, catalog?.channels]);

  const countryOptions = useMemo<LiveTvOption[]>(() => {
    const values = new Map<string, string>(
      Object.entries(catalog?.countryNames ?? {}),
    );
    channels.forEach(channel => {
      if (channel.country && !values.has(channel.country)) {
        values.set(
          channel.country,
          channel.countryName || channel.country,
        );
      }
    });
    return [...values.entries()]
      .map(([value, label]) => ({value, label}))
      .sort((left, right) => left.label.localeCompare(right.label));
  }, [catalog?.countryNames, channels]);

  const categoryOptions = useMemo<LiveTvOption[]>(() => {
    const values = new Map<string, string>(
      Object.entries(catalog?.categoryNames ?? {}),
    );
    channels.forEach(channel =>
      channel.categories.forEach(category => {
        if (!values.has(category)) values.set(category, category);
      }),
    );
    return [...values.entries()]
      .map(([value, label]) => ({value, label}))
      .sort((left, right) => left.label.localeCompare(right.label));
  }, [catalog?.categoryNames, channels]);

  const languageOptions = useMemo<LiveTvOption[]>(() => {
    const values = new Map<string, string>(
      Object.entries(catalog?.languageNames ?? {}),
    );
    channels.forEach(channel =>
      channel.languages.forEach(language => {
        if (!values.has(language)) values.set(language, language);
      }),
    );
    return [...values.entries()]
      .map(([value, label]) => ({value, label}))
      .sort((left, right) => left.label.localeCompare(right.label));
  }, [catalog?.languageNames, channels]);

  const countryLabelFor = useCallback(
    (channel: LiveTvChannel) =>
      channel.countryName ||
      (channel.country ? catalog?.countryNames[channel.country] : '') ||
      channel.country ||
      '',
    [catalog?.countryNames],
  );

  const categoryLabelFor = useCallback(
    (channel: LiveTvChannel) =>
      channel.categories
        .slice(0, 1)
        .map(category => catalog?.categoryNames[category] || category)
        .join(''),
    [catalog?.categoryNames],
  );

  const filteredChannels = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    let result = channels.filter(channel => {
      if (activeTab === 'favorites' && !favoriteKeys.includes(channel.key)) {
        return false;
      }
      if (activeTab === 'recent' && !recentKeys.includes(channel.key)) {
        return false;
      }
      if (countryFilter && channel.country !== countryFilter) return false;
      if (
        categoryFilter &&
        !channel.categories.includes(categoryFilter)
      ) {
        return false;
      }
      if (languageFilter && !channel.languages.includes(languageFilter)) {
        return false;
      }
      if (
        query &&
        ![
          channel.name,
          channel.country,
          channel.countryName,
          ...channel.categories,
          ...channel.languages,
        ]
          .filter(Boolean)
          .some(value => String(value).toLowerCase().includes(query))
      ) {
        return false;
      }
      return true;
    });

    if (activeTab === 'recent') {
      const positions = new Map(recentKeys.map((key, index) => [key, index]));
      result = result.sort(
        (left, right) =>
          (positions.get(left.key) ?? Number.MAX_SAFE_INTEGER) -
          (positions.get(right.key) ?? Number.MAX_SAFE_INTEGER),
      );
    } else if (sortBySources) {
      result = result.sort(
        (left, right) =>
          right.streams.length - left.streams.length ||
          left.name.localeCompare(right.name),
      );
    }
    return result;
  }, [
    activeTab,
    categoryFilter,
    channels,
    countryFilter,
    favoriteKeys,
    languageFilter,
    recentKeys,
    searchText,
    sortBySources,
  ]);

  const filterSheet = useMemo(() => {
    if (!activeFilter) return null;
    const definitions: Record<
      FilterKind,
      {title: string; options: LiveTvOption[]; value: string; clearLabel: string}
    > = {
      country: {
        title: 'Country',
        options: countryOptions,
        value: countryFilter,
        clearLabel: 'All countries',
      },
      category: {
        title: 'Category',
        options: categoryOptions,
        value: categoryFilter,
        clearLabel: 'All categories',
      },
      language: {
        title: 'Language',
        options: languageOptions,
        value: languageFilter,
        clearLabel: 'All languages',
      },
    };
    return definitions[activeFilter];
  }, [
    activeFilter,
    categoryFilter,
    categoryOptions,
    countryFilter,
    countryOptions,
    languageFilter,
    languageOptions,
  ]);

  const openLivePlayer = useCallback(
    (channel: LiveTvChannel, stream: LiveTvStream) => {
      const rootNavigation =
        navigation.getParent<NativeStackNavigationProp<RootStackParamList>>();
      const episode: EpisodeLink = {
        id: `${channel.key}:${stream.id}`,
        title: channel.name,
        link: stream.url,
        sourceLink: stream.url,
        image: channel.logo,
      };
      const initialStream: Stream = {
        server: stream.title || (channel.source === 'custom' ? 'M3U playlist' : 'IPTV-org'),
        link: stream.url,
        type: getStreamType(stream),
        quality: stream.quality,
      };
      recordRecentlyWatched(channel.key);
      setSelectedChannel(null);
      rootNavigation?.navigate('Player', {
        linkIndex: 0,
        episodeList: [episode],
        type: 'movie',
        primaryTitle: channel.name,
        secondaryTitle: 'Live TV',
        poster: {poster: channel.logo, background: channel.logo},
        providerValue: provider.value || 'live-tv',
        infoUrl: channel.key,
        directUrl: stream.url,
        initialStream,
        isLiveTv: true,
      });
    },
    [navigation, provider.value, recordRecentlyWatched],
  );

  const playChannel = useCallback(
    (channel: LiveTvChannel) => {
      const firstStream = channel.streams[0];
      if (!firstStream) {
        Alert.alert('No stream available', 'This channel currently has no usable stream.');
        return;
      }
      openLivePlayer(channel, firstStream);
    },
    [openLivePlayer],
  );

  const chooseChannelAction = useCallback(
    (channel: LiveTvChannel) => {
      if (channel.streams.length > 1) {
        setSelectedChannel(channel);
      } else {
        playChannel(channel);
      }
    },
    [playChannel],
  );

  const importM3U = useCallback(() => {
    setIsImporting(true);
    setImportMessage('');
    const pick = DocumentPicker.getDocumentAsync({
      type: ['audio/x-mpegurl', 'application/vnd.apple.mpegurl', 'text/plain', 'application/octet-stream'],
      copyToCacheDirectory: true,
      multiple: false,
    });
    return pick
      .then(result => {
        if (result.canceled || !result.assets?.[0]) return undefined;
        const asset = result.assets[0];
        if (asset.size && asset.size > MAX_M3U_FILE_BYTES) {
          throw new Error('Playlist must be 5 MB or smaller.');
        }
        return new File(asset.uri).text().then(text => {
          const name = asset.name?.replace(/\.(m3u8?)$/i, '') || 'Custom M3U';
          const parsed = parseM3UPlaylist(text, name);
          addPlaylist({
            id: createPlaylistId(),
            name: parsed.name,
            importedAt: Date.now(),
            channels: parsed.channels,
          });
          setImportMessage(
            `${parsed.channels.length.toLocaleString()} channels added` +
              (parsed.skippedEntries
                ? ` · ${parsed.skippedEntries.toLocaleString()} invalid entries skipped`
                : ''),
          );
        });
      })
      .catch(importError => {
        const message =
          importError instanceof Error
            ? importError.message
            : 'Could not read this playlist.';
        Alert.alert('Could not import M3U', message);
      })
      .then(() => setIsImporting(false));
  }, [addPlaylist]);

  const selectedFilterOptions = filterSheet?.options ?? [];
  const selectedFilterValue = filterSheet?.value ?? '';
  const selectedFilterTitle = filterSheet?.title ?? '';
  const selectedFilterClearLabel = filterSheet?.clearLabel ?? '';
  const applyFilter = useCallback(
    (value: string) => {
      if (activeFilter === 'country') setCountryFilter(value);
      if (activeFilter === 'category') setCategoryFilter(value);
      if (activeFilter === 'language') setLanguageFilter(value);
      setActiveFilter(null);
    },
    [activeFilter],
  );

  const header = useMemo(
    () => (
      <View style={{paddingBottom: 8}}>
        <View
          style={{
            alignItems: 'center',
            flexDirection: 'row',
            justifyContent: 'space-between',
            paddingHorizontal: 18,
            paddingTop: 15,
          }}>
          <View style={{flex: 1}}>
            <View style={{alignItems: 'center', flexDirection: 'row', gap: 8}}>
              <MaterialCommunityIcons
                name="play"
                size={29}
                color={colors.primary}
              />
              <AppText role="headlineMediumEmphasized" style={{color: '#FFFFFF'}}>
                Live <AppText style={{color: colors.primary}}>TV</AppText>
              </AppText>
            </View>
            <AppText
              role="bodyMedium"
              style={{color: colors.onSurfaceVariant, marginTop: 5}}>
              Watch public channels from your region
            </AppText>
          </View>
          <View style={{alignItems: 'center', flexDirection: 'row', gap: 9}}>
            <Pressable
              accessibilityLabel="Refresh channel catalog"
              accessibilityRole="button"
              disabled={isRefetching}
              onPress={() => refetch()}
              style={{
                alignItems: 'center',
                backgroundColor: '#171719',
                borderColor: '#312B31',
                borderRadius: 999,
                borderWidth: 1,
                height: 42,
                justifyContent: 'center',
                width: 42,
              }}>
              <MaterialCommunityIcons
                name={isRefetching ? 'progress-clock' : 'refresh'}
                size={20}
                color={colors.onSurface}
              />
            </Pressable>
            <Pressable
              accessibilityLabel="Open app menu"
              accessibilityRole="button"
              onPress={() => setMenuVisible(true)}
              style={{
                alignItems: 'center',
                backgroundColor: '#171719',
                borderColor: '#312B31',
                borderRadius: 999,
                borderWidth: 1,
                height: 42,
                justifyContent: 'center',
                width: 42,
              }}>
              <MaterialCommunityIcons
                name="menu"
                size={21}
                color={colors.onSurface}
              />
            </Pressable>
          </View>
        </View>

        <View
          style={{
            alignItems: 'center',
            backgroundColor: '#131316',
            borderColor: '#5A1425',
            borderRadius: 17,
            borderWidth: 1,
            flexDirection: 'row',
            gap: 9,
            height: 48,
            marginHorizontal: 16,
            marginTop: 16,
            paddingHorizontal: 13,
          }}>
          <MaterialCommunityIcons
            name="magnify"
            size={20}
            color={colors.onSurface}
          />
          <TextInput
            accessibilityLabel="Search channels"
            onChangeText={setSearchText}
            placeholder="Search channels..."
            placeholderTextColor="#96939A"
            returnKeyType="search"
            style={{color: '#FFFFFF', flex: 1, height: 46, padding: 0}}
            value={searchText}
          />
          {searchText ? (
            <Pressable
              accessibilityLabel="Clear channel search"
              hitSlop={8}
              onPress={() => setSearchText('')}>
              <MaterialCommunityIcons
                name="close-circle"
                size={20}
                color={colors.onSurfaceVariant}
              />
            </Pressable>
          ) : null}
        </View>

        <View
          style={{
            flexDirection: 'row',
            gap: 7,
            marginTop: 12,
            paddingHorizontal: 16,
          }}>
          <Button
            icon="view-grid"
            label="All"
            selected={activeTab === 'all'}
            onPress={() => setActiveTab('all')}
          />
          <Button
            icon="star"
            label="Favorites"
            selected={activeTab === 'favorites'}
            onPress={() => setActiveTab('favorites')}
          />
          <Button
            icon="clock-outline"
            label="Recently watched"
            selected={activeTab === 'recent'}
            onPress={() => setActiveTab('recent')}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{gap: 7, paddingHorizontal: 16}}
          style={{marginTop: 9}}>
          <FilterChip
            icon="earth"
            label={
              countryFilter
                ? countryOptions.find(option => option.value === countryFilter)?.label || 'Country'
                : 'Country'
            }
            active={Boolean(countryFilter)}
            onPress={() => setActiveFilter('country')}
          />
          <FilterChip
            icon="view-grid-outline"
            label={
              categoryFilter
                ? catalog?.categoryNames[categoryFilter] || categoryFilter
                : 'Category'
            }
            active={Boolean(categoryFilter)}
            onPress={() => setActiveFilter('category')}
          />
          <FilterChip
            icon="translate"
            label={
              languageFilter
                ? catalog?.languageNames[languageFilter] || languageFilter
                : 'Language'
            }
            active={Boolean(languageFilter)}
            onPress={() => setActiveFilter('language')}
          />
        </ScrollView>

        <View
          style={{
            alignItems: 'center',
            backgroundColor: '#211016',
            borderColor: '#66132B',
            borderRadius: 17,
            borderWidth: 1,
            flexDirection: 'row',
            gap: 12,
            marginHorizontal: 16,
            marginTop: 14,
            minHeight: 78,
            overflow: 'hidden',
            paddingHorizontal: 14,
            shadowColor: colors.primary,
            shadowOffset: {width: 0, height: 4},
            shadowOpacity: 0.2,
            shadowRadius: 12,
          }}>
          <View
            style={{
              alignItems: 'center',
              backgroundColor: '#330D1A',
              borderColor: '#792037',
              borderRadius: 13,
              borderWidth: 1,
              height: 48,
              justifyContent: 'center',
              width: 53,
            }}>
            <MaterialCommunityIcons
              name="television-play"
              size={31}
              color={colors.primary}
            />
          </View>
          <View style={{flex: 1}}>
            <AppText role="titleLargeEmphasized" style={{color: '#FFFFFF'}}>
              Live <AppText style={{color: colors.primary}}>TV</AppText>
            </AppText>
            <AppText
              role="bodySmall"
              style={{color: colors.onSurfaceVariant, marginTop: 3}}>
              {activePlaylist
                ? `${activePlaylist.name} · ${activePlaylist.channels.length.toLocaleString()} channels`
                : `${(catalog?.channels.length ?? 0).toLocaleString()} public channels`}
            </AppText>
          </View>
          <Pressable
            accessibilityRole="button"
            disabled={isImporting}
            onPress={importM3U}
            style={({pressed}) => ({
              alignItems: 'center',
              backgroundColor: '#E20B3A',
              borderRadius: 999,
              flexDirection: 'row',
              gap: 4,
              opacity: pressed || isImporting ? 0.76 : 1,
              paddingHorizontal: 10,
              paddingVertical: 9,
            })}>
            <MaterialCommunityIcons
              name={isImporting ? 'progress-clock' : 'playlist-plus'}
              size={16}
              color="#FFFFFF"
            />
            <AppText role="labelSmallEmphasized" style={{color: '#FFFFFF'}}>
              {isImporting ? 'Importing' : 'Add M3U'}
            </AppText>
          </Pressable>
        </View>

        <View
          style={{
            alignItems: 'center',
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginHorizontal: 18,
            marginTop: 9,
          }}>
          <View
            style={{
              alignItems: 'center',
              flexDirection: 'row',
              flex: 1,
              gap: 6,
            }}>
            <MaterialCommunityIcons
              name={activePlaylist ? 'playlist-check' : 'playlist-music'}
              size={16}
              color={activePlaylist ? colors.secondary : colors.onSurfaceVariant}
            />
            <AppText
              numberOfLines={1}
              role="labelSmall"
              style={{
                color: activePlaylist ? colors.secondary : colors.onSurfaceVariant,
                flex: 1,
              }}>
              {activePlaylist
                ? `${activePlaylist.name} · ${activePlaylist.channels.length.toLocaleString()} channels`
                : 'No M3U playlist selected'}
            </AppText>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => setPlaylistManagerVisible(true)}
            style={{paddingHorizontal: 8, paddingVertical: 5}}
            testID="manage-playlists">
            <AppText role="labelSmallEmphasized" style={{color: colors.primary}}>
              Playlists
            </AppText>
          </Pressable>
        </View>

        {importMessage ? (
          <AppText
            role="labelSmall"
            style={{
              color: colors.secondary,
              marginHorizontal: 18,
              marginTop: 6,
            }}>
            {importMessage}
          </AppText>
        ) : null}

        {error && channels.length > 0 ? (
          <View
            style={{
              backgroundColor: '#281018',
              borderRadius: 12,
              marginHorizontal: 16,
              marginTop: 10,
              padding: 10,
            }}>
            <AppText role="bodySmall" style={{color: '#FFDDE3'}}>
              IPTV-org refresh failed. Your saved playlist stays available.
            </AppText>
          </View>
        ) : null}

        <View
          style={{
            alignItems: 'center',
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginBottom: 9,
            marginHorizontal: 17,
            marginTop: 16,
          }}>
          <View style={{alignItems: 'center', flexDirection: 'row', gap: 7}}>
            <MaterialCommunityIcons
              name="access-point"
              size={18}
              color={colors.secondary}
            />
            <AppText role="titleSmallEmphasized" style={{color: '#FFFFFF'}}>
              {filteredChannels.length.toLocaleString()} channels
            </AppText>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => setSortBySources(value => !value)}
            style={{
              alignItems: 'center',
              backgroundColor: '#17171A',
              borderColor: '#2D2B31',
              borderRadius: 999,
              borderWidth: 1,
              flexDirection: 'row',
              gap: 5,
              paddingHorizontal: 10,
              paddingVertical: 7,
            }}>
            <MaterialCommunityIcons
              name="sort"
              size={15}
              color={colors.primary}
            />
            <AppText role="labelSmallEmphasized" style={{color: '#F7F5F7'}}>
              {sortBySources ? 'Most sources' : 'A–Z'}
            </AppText>
            <MaterialCommunityIcons
              name="chevron-down"
              size={14}
              color={colors.onSurfaceVariant}
            />
          </Pressable>
        </View>
        <AppText
          role="labelSmall"
          style={{
            color: colors.onSurfaceVariant,
            marginHorizontal: 18,
            marginBottom: 9,
          }}>
          Only watch streams you are authorized to access. Availability and rights vary by broadcaster and region.
        </AppText>
      </View>
    ),
    [
      activeTab,
      catalog,
      channels.length,
      colors.onSurface,
      colors.onSurfaceVariant,
      colors.primary,
      colors.secondary,
      activePlaylist,
      countryFilter,
      countryOptions,
      error,
      filteredChannels.length,
      importMessage,
      importM3U,
      isImporting,
      isRefetching,
      languageFilter,
      categoryFilter,
      refetch,
      sortBySources,
    ],
  );

  const emptyContent = useMemo(() => {
    if (isLoading && channels.length === 0) {
      return (
        <View style={{alignItems: 'center', paddingTop: 38}}>
          <ActivityIndicator color={colors.primary} size="large" />
          <AppText
            role="bodyMedium"
            style={{color: colors.onSurfaceVariant, marginTop: 10}}>
            Loading public channel listings…
          </AppText>
        </View>
      );
    }
    if (error && channels.length === 0) {
      return (
        <View style={{alignItems: 'center', paddingHorizontal: 28, paddingTop: 34}}>
          <MaterialCommunityIcons
            name="wifi-alert"
            size={32}
            color={colors.primary}
          />
          <AppText
            role="titleMediumEmphasized"
            style={{color: '#FFFFFF', marginTop: 10, textAlign: 'center'}}>
            Could not load channel listings
          </AppText>
          <AppText
            role="bodySmall"
            style={{
              color: colors.onSurfaceVariant,
              marginTop: 5,
              textAlign: 'center',
            }}>
            Check your connection and retry, or import your own M3U playlist.
          </AppText>
          <Pressable
            accessibilityRole="button"
            onPress={() => refetch()}
            style={{
              backgroundColor: colors.primary,
              borderRadius: 999,
              marginTop: 14,
              paddingHorizontal: 18,
              paddingVertical: 10,
            }}>
            <AppText role="labelLargeEmphasized" style={{color: '#FFFFFF'}}>
              Retry
            </AppText>
          </Pressable>
        </View>
      );
    }
    return (
      <View style={{alignItems: 'center', paddingHorizontal: 28, paddingTop: 34}}>
        <MaterialCommunityIcons
          name={activeTab === 'favorites' ? 'heart-outline' : 'television-off'}
          size={33}
          color={colors.onSurfaceVariant}
        />
        <AppText
          role="titleMediumEmphasized"
          style={{color: '#FFFFFF', marginTop: 10, textAlign: 'center'}}>
          {activeTab === 'favorites'
            ? 'No favorite channels yet'
            : activeTab === 'recent'
              ? 'No recently watched channels'
              : 'No matching channels'}
        </AppText>
        <AppText
          role="bodySmall"
          style={{
            color: colors.onSurfaceVariant,
            marginTop: 5,
            textAlign: 'center',
          }}>
          {activeTab === 'favorites'
            ? 'Tap a heart on any channel to save it here.'
            : 'Try a different search or clear one of the filters.'}
        </AppText>
      </View>
    );
  }, [
    activeTab,
    channels.length,
    colors.onSurfaceVariant,
    colors.primary,
    error,
    isLoading,
    refetch,
  ]);

  const inProgressFooter =
    isRefetching && channels.length > 0 ? (
      <View style={{alignItems: 'center', paddingVertical: 14}}>
        <ActivityIndicator color={colors.primary} />
        <AppText
          role="labelSmall"
          style={{color: colors.onSurfaceVariant, marginTop: 5}}>
          Updating channel listings…
        </AppText>
      </View>
    ) : null;

  const sourceOptions = selectedChannel?.streams ?? [];
  const rootBottomPadding = Math.max(insets.bottom, isTV ? 10 : 6);

  return (
    <View style={{backgroundColor: '#050506', flex: 1}}>
      <FlashList
        data={filteredChannels}
        keyExtractor={item => item.key}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={emptyContent}
        ListFooterComponent={inProgressFooter}
        ListHeaderComponent={header}
        refreshControl={
          <RefreshControl
            colors={[colors.primary]}
            onRefresh={() => refetch()}
            progressBackgroundColor="#171719"
            refreshing={isRefetching}
            tintColor={colors.primary}
          />
        }
        renderItem={({item}) => (
          <LiveTvChannelCard
            channel={item}
            countryLabel={countryLabelFor(item)}
            categoryLabel={categoryLabelFor(item)}
            isFavorite={favoriteKeys.includes(item.key)}
            onToggleFavorite={() => toggleFavorite(item.key)}
            onPlay={() => playChannel(item)}
            onChooseSource={() => chooseChannelAction(item)}
          />
        )}
        showsVerticalScrollIndicator={false}
        style={{flex: 1}}
        contentContainerStyle={{
          paddingBottom: rootBottomPadding + 18,
        }}
      />

      <AppMenu
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onOpenLibrary={() => navigation.navigate('WatchListStack')}
        onOpenSettings={() => navigation.navigate('SettingsStack')}
      />

      <LiveTvPlaylistSheet
        visible={playlistManagerVisible}
        playlists={playlists}
        activePlaylistId={activePlaylistId}
        onSelect={selectPlaylist}
        onRename={renamePlaylist}
        onRemove={playlistId => {
          removePlaylist(playlistId);
          setImportMessage('Playlist removed from this device.');
        }}
        onClose={() => setPlaylistManagerVisible(false)}
      />

      {filterSheet ? (
        <LiveTvOptionSheet
          visible={Boolean(activeFilter)}
          title={selectedFilterTitle}
          value={selectedFilterValue}
          options={selectedFilterOptions}
          clearLabel={selectedFilterClearLabel}
          onSelect={applyFilter}
          onClose={() => setActiveFilter(null)}
        />
      ) : null}

      <Modal
        animationType="slide"
        onRequestClose={() => setSelectedChannel(null)}
        statusBarTranslucent
        transparent
        visible={Boolean(selectedChannel)}>
        <View
          style={{
            backgroundColor: 'rgba(0,0,0,0.72)',
            flex: 1,
            justifyContent: 'flex-end',
          }}>
          <Pressable
            accessibilityLabel="Close stream sources"
            onPress={() => setSelectedChannel(null)}
            style={{bottom: 0, left: 0, position: 'absolute', right: 0, top: 0}}
          />
          <View
            style={{
              backgroundColor: '#101012',
              borderColor: '#4C1524',
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              borderWidth: 1,
              maxHeight: '70%',
              paddingBottom: Math.max(insets.bottom, 16),
              paddingHorizontal: 17,
              paddingTop: 14,
            }}>
            <View
              style={{
                alignItems: 'center',
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginBottom: 12,
              }}>
              <View style={{flex: 1, marginRight: 10}}>
                <AppText
                  numberOfLines={1}
                  role="titleLargeEmphasized"
                  style={{color: '#FFFFFF'}}>
                  {selectedChannel?.name}
                </AppText>
                <AppText
                  role="bodySmall"
                  style={{color: colors.onSurfaceVariant, marginTop: 2}}>
                  Select a public stream source
                </AppText>
              </View>
              <Pressable
                accessibilityLabel="Close stream sources"
                hitSlop={10}
                onPress={() => setSelectedChannel(null)}>
                <MaterialCommunityIcons
                  name="close"
                  size={23}
                  color={colors.onSurfaceVariant}
                />
              </Pressable>
            </View>
            <FlatList
              data={sourceOptions}
              keyExtractor={item => item.id}
              renderItem={({item, index}) => (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    if (selectedChannel) openLivePlayer(selectedChannel, item);
                  }}
                  style={({pressed}) => ({
                    alignItems: 'center',
                    backgroundColor: '#19191C',
                    borderColor: '#302D34',
                    borderRadius: 14,
                    borderWidth: 1,
                    flexDirection: 'row',
                    gap: 11,
                    marginBottom: 8,
                    minHeight: 60,
                    opacity: pressed ? 0.8 : 1,
                    paddingHorizontal: 13,
                  })}>
                  <MaterialCommunityIcons
                    name="play-circle"
                    size={28}
                    color={colors.primary}
                  />
                  <View style={{flex: 1}}>
                    <AppText
                      numberOfLines={1}
                      role="titleSmallEmphasized"
                      style={{color: '#FFFFFF'}}>
                      {item.title || `Source ${index + 1}`}
                    </AppText>
                    <AppText
                      role="labelSmall"
                      style={{color: colors.secondary, marginTop: 3}}>
                      {item.quality || 'Live stream'} · {getStreamType(item)}
                    </AppText>
                  </View>
                  <MaterialCommunityIcons
                    name="arrow-right"
                    size={18}
                    color={colors.onSurfaceVariant}
                  />
                </Pressable>
              )}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default LiveTvScreen;
