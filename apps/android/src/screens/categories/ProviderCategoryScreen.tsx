import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React, {useMemo} from 'react';
import {ActivityIndicator, ScrollView, View} from 'react-native';
import AppText from '../../components/ui/Text';
import Slider from '../../components/Slider';
import {useHomePageData} from '../../lib/hooks/useHomePageData';
import useContentStore from '../../lib/zustand/contentStore';
import {useM3Colors} from '../../theme/M3PaletteContext';
import type {CategoryKind} from './types';

const CATEGORY_DETAILS: Record<
  CategoryKind,
  {title: string; subtitle: string; pattern: RegExp}
> = {
  movies: {
    title: 'Movies',
    subtitle: 'Browse films from your active provider',
    pattern: /movie|film|cinema/i,
  },
  series: {
    title: 'Series',
    subtitle: 'Find shows and episodes from your provider',
    pattern: /series|show|episode|television|tv\b/i,
  },
  anime: {
    title: 'Anime',
    subtitle: 'Explore anime and animation catalogs',
    pattern: /anime|manga|cartoon|animation/i,
  },
};

const ProviderCategoryScreen = ({kind}: {kind: CategoryKind}) => {
  const colors = useM3Colors();
  const provider = useContentStore(state => state.provider);
  const installedProviders = useContentStore(state => state.installedProviders);
  const {
    data = [],
    isLoading,
    error,
  } = useHomePageData({
    provider,
    enabled: Boolean(installedProviders.length && provider.value),
  });
  const details = CATEGORY_DETAILS[kind];
  const matchingRows = useMemo(
    () =>
      data.filter(row =>
        details.pattern.test(`${row.title} ${row.filter}`),
      ),
    [data, details.pattern],
  );
  const rows = matchingRows.length > 0 ? matchingRows : data;

  return (
    <ScrollView
      contentContainerStyle={{paddingBottom: 30}}
      style={{backgroundColor: colors.background, flex: 1}}
      showsVerticalScrollIndicator={false}>
      <View style={{paddingHorizontal: 18, paddingTop: 24}}>
        <AppText role="headlineMediumEmphasized" style={{color: '#FFFFFF'}}>
          {details.title}
        </AppText>
        <AppText
          role="bodyMedium"
          style={{color: colors.onSurfaceVariant, marginTop: 5}}>
          {details.subtitle}
        </AppText>
        {provider.display_name ? (
          <View
            style={{
              alignItems: 'center',
              alignSelf: 'flex-start',
              backgroundColor: '#171719',
              borderColor: '#38202A',
              borderRadius: 999,
              borderWidth: 1,
              flexDirection: 'row',
              gap: 7,
              marginTop: 12,
              paddingHorizontal: 11,
              paddingVertical: 7,
            }}>
            <MaterialCommunityIcons
              name="play-network-outline"
              size={15}
              color={colors.primary}
            />
            <AppText role="labelMedium" style={{color: '#EAE8EB'}}>
              {provider.display_name}
            </AppText>
          </View>
        ) : null}
      </View>

      {isLoading && rows.length === 0 ? (
        <View
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 220,
          }}>
          <ActivityIndicator color={colors.primary} size="large" />
          <AppText
            role="bodyMedium"
            style={{color: colors.onSurfaceVariant, marginTop: 12}}>
            Loading provider catalogs…
          </AppText>
        </View>
      ) : null}

      {!provider.value || installedProviders.length === 0 ? (
        <View
          style={{
            alignItems: 'center',
            marginHorizontal: 18,
            marginTop: 26,
            padding: 20,
            backgroundColor: '#141416',
            borderRadius: 18,
          }}>
          <MaterialCommunityIcons
            name="playlist-plus"
            size={32}
            color={colors.primary}
          />
          <AppText
            role="titleMediumEmphasized"
            style={{color: '#FFFFFF', marginTop: 10}}>
            Add a provider to browse titles
          </AppText>
          <AppText
            role="bodySmall"
            style={{color: colors.onSurfaceVariant, marginTop: 5, textAlign: 'center'}}>
            Open the menu and choose Providers to add or select a source.
          </AppText>
        </View>
      ) : null}

      {error && rows.length === 0 ? (
        <View style={{paddingHorizontal: 18, paddingTop: 22}}>
          <AppText role="bodyMedium" style={{color: colors.error}}>
            {error.message}
          </AppText>
        </View>
      ) : null}

      {matchingRows.length === 0 && data.length > 0 ? (
        <View
          style={{
            marginHorizontal: 18,
            marginTop: 18,
            padding: 12,
            backgroundColor: '#171719',
            borderRadius: 12,
          }}>
          <AppText
            role="bodySmall"
            style={{color: colors.onSurfaceVariant}}>
            This provider does not label a separate {details.title.toLowerCase()}{' '}
            catalog, so its available sections are shown below.
          </AppText>
        </View>
      ) : null}

      {rows.map((row, index) => (
        <Slider
          key={`${provider.value}:${kind}:${row.filter}:${index}`}
          title={row.title}
          posts={row.Posts || []}
          filter={row.filter}
          providerValue={provider.value}
          isLoading={Boolean(row.isLoading)}
          error={row.error}
          scrollKey={`${provider.value}:${kind}:${row.filter}:${index}`}
        />
      ))}
    </ScrollView>
  );
};

export default ProviderCategoryScreen;
