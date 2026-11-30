import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import React, {useState} from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
  View,
  findNodeHandle,
} from 'react-native';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {settingsStorage} from '../../lib/storage';
import {useM3Colors} from '../../theme/M3PaletteContext';
import AppText from '../ui/Text';
import {isTV} from '../../lib/tv/constants';
import {useTVFocusBorderColor} from '../../lib/tv/useTVFocusBorderColor';

type TabIconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

const TAB_ICONS: Record<string, TabIconName> = {
  HomeStack: 'home-variant',
  MoviesStack: 'movie-open',
  SeriesStack: 'television-classic',
  AnimeStack: 'ninja',
  LiveTvStack: 'television-play',
  SearchStack: 'magnify',
  DownloadsStack: 'download',
};

interface TabButtonProps {
  routeKey: string;
  routeName: string;
  isFocused: boolean;
  label: string;
  icon: TabIconName;
  accessibilityLabel?: string;
  isNavigationRail: boolean;
  showLabels: boolean;
  colors: any;
  onPress: () => void;
  onLongPress: () => void;
}

import {TVFocusable} from '../tv';

import useTVNavigationStore, {
  selectRailFocusHandle,
} from '../../lib/zustand/tvNavigationStore';

const useRailFocusHandle = isTV
  ? () => useTVNavigationStore(selectRailFocusHandle)
  : () => null;

const StreamingTabButton = ({
  routeKey,
  routeName,
  isFocused,
  label,
  icon,
  accessibilityLabel,
  isNavigationRail,
  showLabels,
  colors,
  onPress,
  onLongPress,
}: TabButtonProps) => {
  const focusBorderColor = useTVFocusBorderColor();
  const railFocusHandle = useRailFocusHandle();
  const tabRef = React.useRef<View>(null);
  const [tabHandle, setTabHandle] = useState<number | null>(null);
  const idleIconColor = routeName === 'LiveTvStack' ? colors.secondary : '#F3F1F4';

  if (isTV) {
    return (
      <TVFocusable
        ref={tabRef}
        registerScreenFocus={false}
        onLayout={() => {
          if (tabRef.current) {
            setTabHandle(findNodeHandle(tabRef.current));
          }
        }}
        nextFocusLeft={tabHandle}
        nextFocusRight={railFocusHandle ?? undefined}
        key={routeKey}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel || label}
        onPress={onPress}
        onLongPress={onLongPress}
        focusScale={1.08}
        showFocusBorder={false}
        style={{
          alignItems: 'center',
          height: showLabels ? 72 : 56,
          justifyContent: 'center',
          minWidth: 48,
          width: 88,
          marginVertical: 4,
        }}>
        {({focused}) => (
          <>
            <View
              pointerEvents="none"
              style={{
                alignItems: 'center',
                backgroundColor: isFocused
                  ? colors.primaryContainer
                  : focused
                    ? colors.surfaceContainerHighest
                    : 'transparent',
                borderColor: focused ? focusBorderColor : 'transparent',
                borderWidth: focused ? 2.5 : 0,
                borderRadius: 16,
                height: 38,
                justifyContent: 'center',
                width: 58,
              }}>
              <MaterialCommunityIcons
                name={icon}
                size={23}
                color={isFocused || focused ? colors.primary : idleIconColor}
              />
            </View>
            {showLabels ? (
              <AppText
                role={
                  isFocused || focused ? 'labelMediumEmphasized' : 'labelMedium'
                }
                numberOfLines={1}
                style={{
                  color:
                    isFocused || focused ? colors.primary : colors.onSurfaceVariant,
                  marginTop: 4,
                  textAlign: 'center',
                  fontWeight: focused ? '700' : isFocused ? '600' : '400',
                }}>
                {label}
              </AppText>
            ) : null}
          </>
        )}
      </TVFocusable>
    );
  }

  return (
    <TouchableOpacity
      key={routeKey}
      accessibilityRole="button"
      accessibilityState={isFocused ? {selected: true} : {}}
      accessibilityLabel={accessibilityLabel || label}
      activeOpacity={0.82}
      onLongPress={onLongPress}
      onPress={onPress}
      style={{
        alignItems: 'center',
        flex: isNavigationRail ? undefined : 1,
        height: isNavigationRail ? (showLabels ? 72 : 56) : showLabels ? 65 : 46,
        justifyContent: 'center',
        minWidth: isNavigationRail ? 48 : 0,
        width: isNavigationRail ? 88 : undefined,
        paddingHorizontal: isNavigationRail ? 0 : 1,
      }}>
      <View
        pointerEvents="none"
        style={{
          alignItems: 'center',
          backgroundColor: isFocused && isNavigationRail
            ? colors.primaryContainer
            : 'transparent',
          borderRadius: 15,
          height: 31,
          justifyContent: 'center',
          width: 42,
        }}>
        <MaterialCommunityIcons
          name={icon}
          size={21}
          color={isFocused ? colors.primary : idleIconColor}
        />
      </View>
      {showLabels ? (
        <AppText
          role={isFocused ? 'labelSmallEmphasized' : 'labelSmall'}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.78}
          style={{
            color: isFocused ? colors.primary : '#EAE8EC',
            marginTop: 3,
            maxWidth: '100%',
            textAlign: 'center',
            fontSize: 9.5,
            fontWeight: isFocused ? '700' : '500',
          }}>
          {label}
        </AppText>
      ) : null}
      {isFocused && !isNavigationRail ? (
        <View
          pointerEvents="none"
          style={{
            backgroundColor: colors.primary,
            borderRadius: 99,
            height: 2,
            marginTop: 3,
            shadowColor: colors.primary,
            shadowOffset: {width: 0, height: 0},
            shadowOpacity: 0.9,
            shadowRadius: 5,
            width: 24,
          }}
        />
      ) : null}
    </TouchableOpacity>
  );
};

const StreamingTabBar = ({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) => {
  const colors = useM3Colors();
  const insets = useSafeAreaInsets();
  const {width: windowWidth, height: windowHeight} = useWindowDimensions();
  const isNavigationRail = isTV || Math.min(windowWidth, windowHeight) >= 600;
  const showLabels = settingsStorage.showTabBarLabels();
  const activeRoute = state.routes[state.index];
  const activeTabKey = activeRoute?.key ?? null;
  const routes = state.routes.filter(route => TAB_ICONS[route.name]);

  React.useLayoutEffect(() => {
    if (isTV) useTVNavigationStore.getState().setActiveTabKey(activeTabKey);
  }, [activeTabKey]);

  // Library and Settings remain available through the top-right app menu, not
  // the seven-destination streaming navigation shown on Home and Live TV.
  if (!activeRoute) return null;

  return (
    <View
      style={{
        backgroundColor: '#000000',
        borderRightColor: isNavigationRail ? colors.outlineVariant : undefined,
        borderRightWidth: isNavigationRail ? StyleSheet.hairlineWidth : 0,
        height: isNavigationRail ? '100%' : undefined,
        paddingBottom: isNavigationRail
          ? Math.max(insets.bottom, 12)
          : Math.max(insets.bottom, 8),
        paddingLeft: isNavigationRail ? insets.left : 7,
        paddingRight: isNavigationRail ? 4 : 7,
        paddingTop: isNavigationRail ? Math.max(insets.top, 16) : 5,
        width: isNavigationRail ? 96 + insets.left : undefined,
      }}>
      <View
        style={{
          alignItems: isNavigationRail ? 'center' : undefined,
          backgroundColor: isNavigationRail ? 'transparent' : '#050506',
          borderColor: isNavigationRail ? 'transparent' : colors.primary,
          borderRadius: isNavigationRail ? 0 : 26,
          borderWidth: isNavigationRail ? 0 : 1.4,
          elevation: isNavigationRail ? 0 : 7,
          flex: isNavigationRail ? 1 : undefined,
          flexDirection: isNavigationRail ? 'column' : 'row',
          gap: isNavigationRail ? 8 : 0,
          height: isNavigationRail ? undefined : showLabels ? 72 : 52,
          justifyContent: isNavigationRail ? undefined : 'space-between',
          paddingHorizontal: isNavigationRail ? 0 : 2,
          paddingVertical: isNavigationRail ? 0 : 3,
          shadowColor: colors.primary,
          shadowOffset: {width: 0, height: 0},
          shadowOpacity: isNavigationRail ? 0 : 0.5,
          shadowRadius: isNavigationRail ? 0 : 8,
        }}>
        {routes.map(route => {
          const descriptor = descriptors[route.key];
          const focused = activeTabKey === route.key;
          const label =
            typeof descriptor.options.tabBarLabel === 'string'
              ? descriptor.options.tabBarLabel
              : typeof descriptor.options.title === 'string'
                ? descriptor.options.title
                : route.name;
          const icon = TAB_ICONS[route.name];

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              if (settingsStorage.isHapticFeedbackEnabled()) {
                ReactNativeHapticFeedback.trigger('effectTick', {
                  enableVibrateFallback: true,
                  ignoreAndroidSystemSettings: false,
                });
              }
              navigation.navigate(route.name, route.params);
            }
          };

          return (
            <StreamingTabButton
              key={route.key}
              routeKey={route.key}
              routeName={route.name}
              isFocused={focused}
              label={label}
              icon={icon}
              accessibilityLabel={descriptor.options.tabBarAccessibilityLabel}
              isNavigationRail={isNavigationRail}
              showLabels={showLabels}
              colors={colors}
              onPress={onPress}
              onLongPress={() =>
                navigation.emit({type: 'tabLongPress', target: route.key})
              }
            />
          );
        })}
      </View>
    </View>
  );
};

export default StreamingTabBar;
