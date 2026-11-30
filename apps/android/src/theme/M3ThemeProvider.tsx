import React, {useMemo} from 'react';
import {View} from 'react-native';
import {vars} from 'nativewind';
import {getMaterialColors} from '@expo/ui/jetpack-compose';
import {M3_COLOR_ROLES, roleToCssVar} from './colors';
import {
  createCoherentAccentRoles,
  LEGACY_NEUTRAL_SURFACE_ROLES,
} from './seeds';
import {M3HostThemeContext, M3PaletteContext} from './M3PaletteContext';
import useThemeStore from '../lib/zustand/themeStore';

export const FIXED_THEME_PRIMARY = '#FF1744';
export const FIXED_THEME_SECONDARY = '#43E07A';

export const M3ThemeProvider = ({children}: {children: React.ReactNode}) => {
  const primary = useThemeStore(state => state.primary);
  const source = useThemeStore(state => state.source);
  const effectivePrimary = source === 'custom' ? primary : FIXED_THEME_PRIMARY;
  const palette = useMemo(() => {
    const generatedPalette = getMaterialColors({
      scheme: 'dark',
      ...(source === 'custom' ? {seedColor: effectivePrimary} : {}),
    });
    const brandAccentRoles =
      source === 'custom'
        ? createCoherentAccentRoles(effectivePrimary)
        : {};
    const greenAccentRoles = createCoherentAccentRoles(FIXED_THEME_SECONDARY);
    return {
      ...generatedPalette,
      ...brandAccentRoles,
      secondary: greenAccentRoles.secondary,
      onSecondary: greenAccentRoles.onSecondary,
      secondaryContainer: greenAccentRoles.secondaryContainer,
      onSecondaryContainer: greenAccentRoles.onSecondaryContainer,
      secondaryFixed: greenAccentRoles.secondaryFixed,
      secondaryFixedDim: greenAccentRoles.secondaryFixedDim,
      onSecondaryFixed: greenAccentRoles.onSecondaryFixed,
      onSecondaryFixedVariant: greenAccentRoles.onSecondaryFixedVariant,
      ...LEGACY_NEUTRAL_SURFACE_ROLES,
      background: '#000000',
      onBackground: '#F2F2F2',
      onSurface: '#F2F2F2',
      onSurfaceVariant: '#C4C4C4',
      outline: '#909090',
      outlineVariant: '#454545',
    } as const;
  }, [effectivePrimary, source]);
  const hostTheme = useMemo(
    () => ({
      colorScheme: 'dark' as const,
      ...(source === 'custom' ? {seedColor: effectivePrimary} : {}),
    }),
    [effectivePrimary, source],
  );

  const style = useMemo(() => {
    const entries = M3_COLOR_ROLES.map(role => [
      roleToCssVar(role),
      palette[role],
    ]);
    return vars(Object.fromEntries(entries));
  }, [palette]);

  return (
    <M3HostThemeContext.Provider value={hostTheme}>
      <M3PaletteContext.Provider value={palette}>
        <View style={[{flex: 1}, style]}>{children}</View>
      </M3PaletteContext.Provider>
    </M3HostThemeContext.Provider>
  );
};

export {useM3Colors} from './M3PaletteContext';
