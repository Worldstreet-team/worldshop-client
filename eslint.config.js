import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores([
    'dist',
    // installed from the WorldStreet design system and never edited here
    'worldstreet',
    'src/lib/utils.ts',
    'src/lib/motion-tokens.ts',
    'src/lib/breakpoints.ts',
  ]),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
  },
  {
    // shadcn components export their variants beside the component
    files: ['src/components/patterns/**/*.{ts,tsx}', 'src/components/ui/**/*.tsx'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  {
    // The WorldStore UI (src/ws) was written for Next.js. Its page modules export
    // `metadata` beside the component, as Next requires, and are loaded through
    // asPage rather than hot-swapped, so the fast-refresh rule does not apply. Its
    // convention of an underscore for a deliberately unused name is kept.
    files: ['src/ws/**/*.{ts,tsx}'],
    rules: {
      'react-refresh/only-export-components': 'off',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', destructuredArrayIgnorePattern: '^_' }],
    },
  },
])
