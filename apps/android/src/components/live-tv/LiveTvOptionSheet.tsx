import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React, {useMemo, useState} from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  TextInput,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useM3Colors} from '../../theme/M3PaletteContext';
import AppText from '../ui/Text';

export type LiveTvOption = {value: string; label: string};

type LiveTvOptionSheetProps = {
  visible: boolean;
  title: string;
  value: string;
  options: LiveTvOption[];
  onSelect: (value: string) => void;
  onClose: () => void;
  clearLabel?: string;
};

const LiveTvOptionSheet = ({
  visible,
  title,
  value,
  options,
  onSelect,
  onClose,
  clearLabel = 'All',
}: LiveTvOptionSheetProps) => {
  const colors = useM3Colors();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const filteredOptions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return normalized
      ? options.filter(option => option.label.toLowerCase().includes(normalized))
      : options;
  }, [options, query]);

  const choose = (nextValue: string) => {
    onSelect(nextValue);
    setQuery('');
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
          backgroundColor: 'rgba(0,0,0,0.7)',
          flex: 1,
          justifyContent: 'flex-end',
        }}>
        <Pressable
          accessibilityLabel="Close filter"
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
            maxHeight: '78%',
            paddingBottom: Math.max(insets.bottom, 12),
            paddingHorizontal: 16,
            paddingTop: 12,
          }}>
          <View
            style={{
              alignItems: 'center',
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: 12,
            }}>
            <View>
              <AppText role="titleLargeEmphasized" style={{color: '#FFFFFF'}}>
                {title}
              </AppText>
              <AppText
                role="bodySmall"
                style={{color: colors.onSurfaceVariant, marginTop: 2}}>
                {options.length.toLocaleString()} options
              </AppText>
            </View>
            <Pressable
              accessibilityLabel="Close filter"
              accessibilityRole="button"
              hitSlop={10}
              onPress={onClose}>
              <MaterialCommunityIcons
                name="close"
                size={23}
                color={colors.onSurfaceVariant}
              />
            </Pressable>
          </View>
          <View
            style={{
              alignItems: 'center',
              backgroundColor: '#1B1B1E',
              borderColor: '#373238',
              borderRadius: 14,
              borderWidth: 1,
              flexDirection: 'row',
              gap: 9,
              marginBottom: 10,
              paddingHorizontal: 12,
            }}>
            <MaterialCommunityIcons
              name="magnify"
              size={19}
              color={colors.onSurfaceVariant}
            />
            <TextInput
              accessibilityLabel={`Search ${title.toLowerCase()}`}
              onChangeText={setQuery}
              placeholder={`Search ${title.toLowerCase()}...`}
              placeholderTextColor="#949199"
              returnKeyType="search"
              style={{color: '#FFFFFF', flex: 1, height: 44, padding: 0}}
              value={query}
            />
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => choose('')}
            style={{
              alignItems: 'center',
              backgroundColor: value ? '#18181B' : '#3A101D',
              borderColor: value ? '#302E33' : colors.primary,
              borderRadius: 12,
              borderWidth: 1,
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: 8,
              minHeight: 45,
              paddingHorizontal: 12,
            }}>
            <AppText role="bodyMedium" style={{color: '#FFFFFF'}}>
              {clearLabel}
            </AppText>
            {!value ? (
              <MaterialCommunityIcons
                name="check"
                size={20}
                color={colors.primary}
              />
            ) : null}
          </Pressable>
          <FlatList
            data={filteredOptions}
            keyboardShouldPersistTaps="handled"
            keyExtractor={item => item.value}
            renderItem={({item}) => {
              const selected = item.value === value;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{selected}}
                  onPress={() => choose(item.value)}
                  style={{
                    alignItems: 'center',
                    backgroundColor: selected ? '#35101B' : '#171719',
                    borderColor: selected ? colors.primary : '#28262B',
                    borderRadius: 12,
                    borderWidth: 1,
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    marginBottom: 7,
                    minHeight: 46,
                    paddingHorizontal: 12,
                  }}>
                  <AppText
                    numberOfLines={1}
                    role={selected ? 'bodyMediumEmphasized' : 'bodyMedium'}
                    style={{color: '#F5F3F6', flex: 1, marginRight: 8}}>
                    {item.label}
                  </AppText>
                  {selected ? (
                    <MaterialCommunityIcons
                      name="check"
                      size={20}
                      color={colors.primary}
                    />
                  ) : null}
                </Pressable>
              );
            }}
            ListEmptyComponent={
              <AppText
                role="bodyMedium"
                style={{
                  color: colors.onSurfaceVariant,
                  paddingHorizontal: 8,
                  paddingVertical: 20,
                }}>
                No matches found.
              </AppText>
            }
            showsVerticalScrollIndicator={false}
          />
        </View>
      </View>
    </Modal>
  );
};

export default LiveTvOptionSheet;
