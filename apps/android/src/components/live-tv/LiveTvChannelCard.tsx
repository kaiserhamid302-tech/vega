import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React, {useState} from 'react';
import {Image, Pressable, View} from 'react-native';
import type {LiveTvChannel} from '../../lib/live-tv/types';
import {useM3Colors} from '../../theme/M3PaletteContext';
import AppText from '../ui/Text';

type LiveTvChannelCardProps = {
  channel: LiveTvChannel;
  countryLabel: string;
  categoryLabel: string;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onPlay: () => void;
  onChooseSource: () => void;
};

const LiveTvChannelCard = ({
  channel,
  countryLabel,
  categoryLabel,
  isFavorite,
  onToggleFavorite,
  onPlay,
  onChooseSource,
}: LiveTvChannelCardProps) => {
  const colors = useM3Colors();
  const [logoFailed, setLogoFailed] = useState(false);
  const firstStream = channel.streams[0];
  const quality = firstStream?.quality || 'Live';
  const sourceLabel =
    channel.streams.length === 1
      ? '1 source'
      : `${channel.streams.length} sources`;
  const metadata = [countryLabel, categoryLabel].filter(Boolean).join(' · ');

  return (
    <View
      style={{
        alignItems: 'center',
        backgroundColor: '#111114',
        borderColor: '#262329',
        borderRadius: 18,
        borderWidth: 1,
        flexDirection: 'row',
        gap: 10,
        marginHorizontal: 14,
        marginBottom: 10,
        minHeight: 94,
        overflow: 'hidden',
        paddingHorizontal: 9,
        paddingVertical: 9,
        shadowColor: '#E5093A',
        shadowOffset: {width: -3, height: 0},
        shadowOpacity: 0.24,
        shadowRadius: 8,
      }}>
      <Pressable
        accessibilityLabel={`Choose a stream for ${channel.name}`}
        accessibilityRole="button"
        onPress={channel.streams.length > 1 ? onChooseSource : onPlay}
        style={{
          alignItems: 'center',
          backgroundColor: '#08080A',
          borderColor: '#262329',
          borderRadius: 12,
          borderWidth: 1,
          height: 66,
          justifyContent: 'center',
          overflow: 'hidden',
          width: 76,
        }}>
        {channel.logo && !logoFailed ? (
          <Image
            source={{uri: channel.logo}}
            resizeMode="contain"
            onError={() => setLogoFailed(true)}
            style={{height: '78%', width: '82%'}}
          />
        ) : (
          <View
            style={{
              alignItems: 'center',
              backgroundColor: '#281018',
              borderRadius: 10,
              height: '100%',
              justifyContent: 'center',
              width: '100%',
            }}>
            <MaterialCommunityIcons
              name="television-play"
              size={25}
              color={colors.primary}
            />
            <AppText
              numberOfLines={1}
              role="labelSmallEmphasized"
              style={{
                color: '#FFFFFF',
                marginTop: 2,
                maxWidth: 68,
                textAlign: 'center',
              }}>
              {channel.name}
            </AppText>
          </View>
        )}
      </Pressable>

      <View style={{flex: 1, minWidth: 0}}>
        <AppText
          numberOfLines={1}
          role="titleMediumEmphasized"
          style={{color: '#FFFFFF'}}>
          {channel.name}
        </AppText>
        <AppText
          numberOfLines={1}
          role="bodySmall"
          style={{color: colors.onSurfaceVariant, marginTop: 3}}>
          {metadata || (channel.source === 'custom' ? 'Custom playlist' : 'Public channel')}
        </AppText>
        <Pressable
          accessibilityRole="button"
          onPress={onChooseSource}
          style={{
            alignItems: 'center',
            alignSelf: 'flex-start',
            flexDirection: 'row',
            gap: 5,
            marginTop: 5,
          }}>
          <MaterialCommunityIcons
            name="monitor"
            size={13}
            color={colors.secondary}
          />
          <AppText role="labelSmall" style={{color: colors.secondary}}>
            {sourceLabel} · {quality}
          </AppText>
        </Pressable>
      </View>

      <Pressable
        accessibilityLabel={
          isFavorite
            ? `Remove ${channel.name} from favorites`
            : `Add ${channel.name} to favorites`
        }
        accessibilityRole="button"
        hitSlop={7}
        onPress={onToggleFavorite}
        style={{alignItems: 'center', justifyContent: 'center', padding: 3}}>
        <MaterialCommunityIcons
          name={isFavorite ? 'heart' : 'heart-outline'}
          size={22}
          color={isFavorite ? colors.primary : '#F4F2F4'}
        />
      </Pressable>

      <Pressable
        accessibilityLabel={`Play ${channel.name}`}
        accessibilityRole="button"
        onPress={onPlay}
        style={({pressed}) => ({
          alignItems: 'center',
          backgroundColor: colors.primary,
          borderRadius: 999,
          height: 38,
          justifyContent: 'center',
          opacity: pressed ? 0.75 : 1,
          width: 38,
          shadowColor: colors.primary,
          shadowOffset: {width: 0, height: 0},
          shadowOpacity: 0.5,
          shadowRadius: 8,
          elevation: 4,
        })}>
        <MaterialCommunityIcons
          name="play"
          size={23}
          color="#FFFFFF"
          style={{marginLeft: 2}}
        />
      </Pressable>
    </View>
  );
};

export default React.memo(LiveTvChannelCard);
