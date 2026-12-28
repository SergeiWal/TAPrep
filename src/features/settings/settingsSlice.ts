import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Lang } from '../../content/types';
import { stateImported } from '../persistence/actions';

export type Theme = 'light' | 'dark';

export interface SettingsState {
  lang: Lang;
  theme: Theme;
}

export const detectSettings = (): SettingsState => ({
  lang: typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('ru') ? 'ru' : 'en',
  theme: typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
});

const settingsSlice = createSlice({
  name: 'settings',
  initialState: detectSettings,
  reducers: {
    langChanged: (state, action: PayloadAction<Lang>) => {
      state.lang = action.payload;
    },
    themeToggled: (state) => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
    },
  },
  extraReducers: (builder) => {
    builder.addCase(stateImported, (state, action) => action.payload.settings ?? state);
  },
});

export const { langChanged, themeToggled } = settingsSlice.actions;
export const settingsReducer = settingsSlice.reducer;
