import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React, {useState} from 'react';
import {Alert, Modal, Pressable, ScrollView, TextInput, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import type {CustomLiveTvPlaylist} from '../../lib/live-tv/types';
import {useM3Colors} from '../../theme/M3PaletteContext';
import AppText from '../ui/Text';

type Props = {
  visible: boolean;
  playlists: CustomLiveTvPlaylist[];
  activePlaylistId: string | null;
  onSelect: (playlistId: string | null) => void;
  onRename: (playlistId: string, name: string) => void;
  onRemove: (playlistId: string) => void;
  onClose: () => void;
};

const LiveTvPlaylistSheet = ({
  visible,
  playlists,
  activePlaylistId,
  onSelect,
  onRename,
  onRemove,
  onClose,
}: Props) => {
  const colors = useM3Colors();
  const insets = useSafeAreaInsets();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const startRename = (playlist: CustomLiveTvPlaylist) => {
    setEditingId(playlist.id);
    setEditingName(playlist.name);
  };

  const saveRename = () => {
    const name = editingName.trim();
    if (!editingId || !name) return;
    onRename(editingId, name.slice(0, 80));
    setEditingId(null);
    setEditingName('');
  };

  const confirmRemove = (playlist: CustomLiveTvPlaylist) => {
    Alert.alert(
      'Remove playlist?',
      `“${playlist.name}” will be removed from this device. IPTV-org channels stay available.`,
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => onRemove(playlist.id),
        },
      ],
    );
  };

  const selectPlaylist = (playlistId: string | null) => {
    setEditingId(null);
    onSelect(playlistId);
    onClose();
  };

  return (
    <Modal
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
      transparent
      visible={visible}>
      <View
        style={{
          backgroundColor: 'rgba(0,0,0,0.72)',
          flex: 1,
          justifyContent: 'flex-end',
        }}>
        <Pressable
          accessibilityLabel="Close playlist manager"
          onPress={onClose}
          style={{bottom: 0, left: 0, position: 'absolute', right: 0, top: 0}}
        />
        <View
          style={{
            backgroundColor: '#101012',
            borderColor: '#4C1524',
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            borderWidth: 1,
            maxHeight: '82%',
            paddingBottom: Math.max(insets.bottom, 16),
            paddingHorizontal: 17,
            paddingTop: 16,
          }}>
          <View
            style={{
              alignItems: 'center',
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: 5,
            }}>
            <AppText role="titleLargeEmphasized" style={{color: '#FFFFFF'}}>
              M3U playlists
            </AppText>
            <Pressable
              accessibilityLabel="Close playlist manager"
              hitSlop={10}
              onPress={onClose}>
              <MaterialCommunityIcons
                name="close"
                size={23}
                color={colors.onSurfaceVariant}
              />
            </Pressable>
          </View>
          <AppText
            role="bodySmall"
            style={{color: colors.onSurfaceVariant, marginBottom: 13}}>
            Playlists stay on this device. Choose one to show its channels.
          </AppText>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{selected: activePlaylistId === null}}
              onPress={() => selectPlaylist(null)}
              testID="playlist-use-public"
              style={{
                alignItems: 'center',
                backgroundColor:
                  activePlaylistId === null ? '#35101B' : '#17171A',
                borderColor:
                  activePlaylistId === null ? colors.primary : '#302D33',
                borderRadius: 15,
                borderWidth: 1,
                flexDirection: 'row',
                gap: 11,
                marginBottom: 9,
                padding: 12,
              }}>
              <MaterialCommunityIcons
                name="earth"
                size={21}
                color={activePlaylistId === null ? colors.primary : colors.onSurface}
              />
              <View style={{flex: 1}}>
                <AppText role="titleSmallEmphasized" style={{color: '#FFFFFF'}}>
                  IPTV-org only
                </AppText>
                <AppText
                  role="labelSmall"
                  style={{color: colors.onSurfaceVariant}}>
                  Public channel catalog
                </AppText>
              </View>
              {activePlaylistId === null ? (
                <MaterialCommunityIcons
                  name="check-circle"
                  size={20}
                  color={colors.primary}
                />
              ) : null}
            </Pressable>

            {playlists.map(playlist => {
              const isActive = activePlaylistId === playlist.id;
              const isEditing = editingId === playlist.id;
              return (
                <View
                  key={playlist.id}
                  style={{
                    backgroundColor: isActive ? '#241018' : '#17171A',
                    borderColor: isActive ? colors.primary : '#302D33',
                    borderRadius: 15,
                    borderWidth: 1,
                    marginBottom: 9,
                    padding: 12,
                  }}>
                  <View
                    style={{
                      alignItems: 'center',
                      flexDirection: 'row',
                      gap: 10,
                    }}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{selected: isActive}}
                      onPress={() => selectPlaylist(playlist.id)}
                      style={{
                        alignItems: 'center',
                        flexDirection: 'row',
                        flex: 1,
                        gap: 10,
                      }}
                      testID={`playlist-select-${playlist.id}`}>
                      <MaterialCommunityIcons
                        name="playlist-play"
                        size={22}
                        color={isActive ? colors.primary : colors.onSurfaceVariant}
                      />
                      <View style={{flex: 1}}>
                        <AppText
                          numberOfLines={1}
                          role="titleSmallEmphasized"
                          style={{color: '#FFFFFF'}}>
                          {playlist.name}
                        </AppText>
                        <AppText
                          role="labelSmall"
                          style={{color: colors.onSurfaceVariant}}>
                          {playlist.channels.length.toLocaleString()} channels
                        </AppText>
                      </View>
                      {isActive ? (
                        <MaterialCommunityIcons
                          name="check-circle"
                          size={19}
                          color={colors.primary}
                        />
                      ) : null}
                    </Pressable>
                    <Pressable
                      accessibilityLabel={`Rename ${playlist.name}`}
                      onPress={() => startRename(playlist)}
                      style={{padding: 6}}
                      testID={`playlist-rename-${playlist.id}`}>
                      <MaterialCommunityIcons
                        name="pencil-outline"
                        size={19}
                        color={colors.onSurfaceVariant}
                      />
                    </Pressable>
                    <Pressable
                      accessibilityLabel={`Remove ${playlist.name}`}
                      onPress={() => confirmRemove(playlist)}
                      style={{padding: 6}}
                      testID={`playlist-delete-${playlist.id}`}>
                      <MaterialCommunityIcons
                        name="delete-outline"
                        size={19}
                        color={colors.error}
                      />
                    </Pressable>
                  </View>

                  {isEditing ? (
                    <View
                      style={{
                        flexDirection: 'row',
                        gap: 8,
                        marginTop: 10,
                      }}>
                      <TextInput
                        accessibilityLabel="Playlist name"
                        autoFocus
                        maxLength={80}
                        onChangeText={setEditingName}
                        onSubmitEditing={saveRename}
                        placeholder="Playlist name"
                        placeholderTextColor="#96939A"
                        returnKeyType="done"
                        style={{
                          backgroundColor: '#0A0A0C',
                          borderColor: '#4C1524',
                          borderRadius: 12,
                          borderWidth: 1,
                          color: '#FFFFFF',
                          flex: 1,
                          minHeight: 42,
                          paddingHorizontal: 11,
                        }}
                        value={editingName}
                      />
                      <Pressable
                        accessibilityRole="button"
                        disabled={!editingName.trim()}
                        onPress={saveRename}
                        style={{
                          alignItems: 'center',
                          backgroundColor: colors.primary,
                          borderRadius: 12,
                          justifyContent: 'center',
                          minWidth: 58,
                          opacity: editingName.trim() ? 1 : 0.5,
                          paddingHorizontal: 11,
                        }}
                        testID={`playlist-save-rename-${playlist.id}`}>
                        <AppText
                          role="labelMediumEmphasized"
                          style={{color: '#FFFFFF'}}>
                          Save
                        </AppText>
                      </Pressable>
                      <Pressable
                        accessibilityLabel="Cancel rename"
                        onPress={() => setEditingId(null)}
                        style={{justifyContent: 'center', paddingHorizontal: 5}}>
                        <AppText
                          role="labelMedium"
                          style={{color: colors.onSurfaceVariant}}>
                          Cancel
                        </AppText>
                      </Pressable>
                    </View>
                  ) : null}
                </View>
              );
            })}
          </ScrollView>

          <Pressable
            accessibilityRole="button"
            onPress={onClose}
            style={{
              alignItems: 'center',
              backgroundColor: '#242327',
              borderRadius: 14,
              justifyContent: 'center',
              marginTop: 6,
              minHeight: 44,
            }}>
            <AppText role="labelLargeEmphasized" style={{color: '#FFFFFF'}}>
              Done
            </AppText>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

export default LiveTvPlaylistSheet;
