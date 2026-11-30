import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React from 'react';
import {Modal, Pressable, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useM3Colors} from '../../theme/M3PaletteContext';
import AppText from '../ui/Text';

type AppMenuProps = {
  visible: boolean;
  onClose: () => void;
  onOpenLibrary: () => void;
  onOpenSettings: () => void;
  onOpenProviders?: () => void;
};

const MenuAction = ({
  icon,
  label,
  onPress,
}: {
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  label: string;
  onPress: () => void;
}) => {
  const colors = useM3Colors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({pressed}) => ({
        alignItems: 'center',
        backgroundColor: pressed ? '#271016' : '#141416',
        borderColor: '#30262A',
        borderRadius: 16,
        borderWidth: 1,
        flexDirection: 'row',
        gap: 14,
        minHeight: 58,
        opacity: pressed ? 0.82 : 1,
        paddingHorizontal: 16,
      })}>
      <MaterialCommunityIcons name={icon} color={colors.primary} size={23} />
      <AppText role="titleMediumEmphasized" style={{color: colors.onSurface}}>
        {label}
      </AppText>
      <View style={{flex: 1}} />
      <MaterialCommunityIcons
        name="chevron-right"
        color={colors.onSurfaceVariant}
        size={20}
      />
    </Pressable>
  );
};

const AppMenu = ({
  visible,
  onClose,
  onOpenLibrary,
  onOpenSettings,
  onOpenProviders,
}: AppMenuProps) => {
  const colors = useM3Colors();
  const insets = useSafeAreaInsets();

  const runAction = (action: () => void) => {
    onClose();
    requestAnimationFrame(action);
  };

  return (
    <Modal
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      transparent
      visible={visible}>
      <View
        style={{
          backgroundColor: 'rgba(0,0,0,0.72)',
          flex: 1,
          flexDirection: 'row',
          justifyContent: 'flex-end',
        }}>
        <Pressable
          accessibilityLabel="Close menu"
          onPress={onClose}
          style={{bottom: 0, left: 0, position: 'absolute', right: 0, top: 0}}
        />
        <View
          style={{
            backgroundColor: '#09090B',
            borderBottomLeftRadius: 24,
            borderColor: '#35121D',
            borderLeftWidth: 1,
            borderTopLeftRadius: 24,
            gap: 11,
            maxWidth: 350,
            paddingBottom: Math.max(insets.bottom, 22),
            paddingHorizontal: 18,
            paddingTop: Math.max(insets.top, 24),
            width: '84%',
          }}>
          <View
            style={{
              alignItems: 'center',
              flexDirection: 'row',
              gap: 11,
              marginBottom: 14,
            }}>
            <View
              style={{
                alignItems: 'center',
                backgroundColor: colors.primary,
                borderRadius: 12,
                height: 42,
                justifyContent: 'center',
                width: 42,
              }}>
              <AppText role="titleLargeEmphasized" style={{color: '#FFFFFF'}}>
                9
              </AppText>
            </View>
            <View style={{flex: 1}}>
              <AppText role="headlineSmallEmphasized" style={{color: '#FFFFFF'}}>
                9Wolf
              </AppText>
              <AppText role="bodySmall" style={{color: colors.onSurfaceVariant}}>
                Your streaming library
              </AppText>
            </View>
            <Pressable
              accessibilityLabel="Close menu"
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
          <MenuAction
            icon="bookmark-outline"
            label="Library"
            onPress={() => runAction(onOpenLibrary)}
          />
          {onOpenProviders ? (
            <MenuAction
              icon="source-branch"
              label="Providers"
              onPress={() => runAction(onOpenProviders)}
            />
          ) : null}
          <MenuAction
            icon="cog-outline"
            label="Settings"
            onPress={() => runAction(onOpenSettings)}
          />
        </View>
      </View>
    </Modal>
  );
};

export default AppMenu;
