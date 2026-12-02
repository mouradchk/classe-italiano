/** Thème « cahier d'écolier italien » : papier crème, encre bleue, stylo rouge. */
import { Platform, useColorScheme } from 'react-native';

const light = {
  paper: '#FBF7EE',
  card: '#FFFFFF',
  grid: '#DCE6F1',
  margin: '#EBA5A5',
  ink: '#1E2A3B',
  inkSoft: '#5D677A',
  inkFaint: '#98A0AE',
  border: '#E4DCCB',
  green: '#0B7A3E',
  greenSoft: '#E3F2E8',
  red: '#C62828',
  redSoft: '#FCE8E6',
  amber: '#B26A00',
  amberSoft: '#FFF2D6',
  blue: '#1F4E9E',
  blueSoft: '#E6EEFA',
  board: '#264A3B',
  chalk: '#F4F1E8',
  highlight: '#FFE680',
};

export type Palette = typeof light;

const dark: Palette = {
  paper: '#14171C',
  card: '#1D2229',
  grid: '#262D36',
  margin: '#6B3A3A',
  ink: '#ECE8DF',
  inkSoft: '#AEB5C1',
  inkFaint: '#717A88',
  border: '#2E353F',
  green: '#4CC487',
  greenSoft: '#173527',
  red: '#F0625F',
  redSoft: '#3A1D1D',
  amber: '#F2B54A',
  amberSoft: '#3A2E14',
  blue: '#8DB2F2',
  blueSoft: '#1C2A42',
  board: '#1D3A2E',
  chalk: '#F4F1E8',
  highlight: '#6B5A12',
};

export function useColors(): Palette {
  return useColorScheme() === 'dark' ? dark : light;
}

export const Font = {
  hand: 'PatrickHand_400Regular',
  body: 'Nunito_400Regular',
  bodyBold: 'Nunito_700Bold',
  bodyBlack: 'Nunito_800ExtraBold',
};

export const Space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
export const Radius = { sm: 8, md: 14, lg: 20 };
export const MAX_WIDTH = 720;

/**
 * Espace sous un élément collé en bas de l'écran (barre d'accueil de l'iPhone).
 * Sur le web (app ajoutée à l'écran d'accueil), on lit directement la marge
 * de sécurité du navigateur : la mesure de la bibliothèque y renvoie 0.
 */
export function bottomSpace(base: number, nativeInset: number): number {
  if (Platform.OS === 'web') {
    return `calc(${base}px + max(env(safe-area-inset-bottom, 0px), var(--home-bar, 0px)))` as unknown as number;
  }
  return base + nativeInset;
}
