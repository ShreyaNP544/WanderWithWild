import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores(['.next/**', 'next-env.d.ts']),
  {
    // Canvas and GSAP code kept close to its upstream template, which writes to
    // refs during render; the React Compiler rules don't fit it.
    files: ['components/landing/{canopy,parts}.tsx', 'components/landing/use-storyboard.ts'],
    rules: { 'react-hooks/refs': 'off', 'react-hooks/immutability': 'off', 'react-hooks/set-state-in-effect': 'off' },
  },
]);
