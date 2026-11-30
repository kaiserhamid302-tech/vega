import {createContext, useContext} from 'react';
import type {MaterialColors} from './colors';

export type M3HostTheme = {
  colorScheme: 'dark';
  seedColor?: string;
};

const fallbackPalette: MaterialColors = {
  primary: '#FF1744',
  onPrimary: '#FFFFFF',
  primaryContainer: '#6F0A23',
  onPrimaryContainer: '#FFD9E0',
  inversePrimary: '#C70032',
  secondary: '#43E07A',
  onSecondary: '#003914',
  secondaryContainer: '#075326',
  onSecondaryContainer: '#B6F8C5',
  tertiary: '#B4F3C0',
  onTertiary: '#12391B',
  tertiaryContainer: '#27502E',
  onTertiaryContainer: '#D1F8D7',
  background: '#000000',
  onBackground: '#F2F2F2',
  surface: '#070708',
  onSurface: '#F2F2F2',
  surfaceVariant: '#29272B',
  onSurfaceVariant: '#C4C1C6',
  surfaceTint: '#FF1744',
  inverseSurface: '#E8E6E9',
  inverseOnSurface: '#28272A',
  error: '#FFB4AB',
  onError: '#690005',
  errorContainer: '#93000A',
  onErrorContainer: '#FFDAD6',
  outline: '#99959B',
  outlineVariant: '#444147',
  scrim: '#000000',
  surfaceBright: '#323035',
  surfaceDim: '#070708',
  surfaceContainer: '#111013',
  surfaceContainerHigh: '#1A191C',
  surfaceContainerHighest: '#242327',
  surfaceContainerLow: '#0D0C0F',
  surfaceContainerLowest: '#030304',
  primaryFixed: '#FFD9E0',
  primaryFixedDim: '#FF9BAF',
  onPrimaryFixed: '#3E0011',
  onPrimaryFixedVariant: '#6F0A23',
  secondaryFixed: '#B6F8C5',
  secondaryFixedDim: '#8CEFA5',
  onSecondaryFixed: '#00210A',
  onSecondaryFixedVariant: '#075326',
  tertiaryFixed: '#D1F8D7',
  tertiaryFixedDim: '#B4F3C0',
  onTertiaryFixed: '#00210A',
  onTertiaryFixedVariant: '#27502E',
};

export const M3PaletteContext = createContext<MaterialColors>(fallbackPalette);
export const M3HostThemeContext = createContext<M3HostTheme>({
  colorScheme: 'dark',
});

export const useM3Colors = (): MaterialColors => useContext(M3PaletteContext);
export const useM3HostTheme = (): M3HostTheme => useContext(M3HostThemeContext);
