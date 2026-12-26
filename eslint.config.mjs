import next from 'eslint-config-next/core-web-vitals'
import typescript from 'eslint-config-next/typescript'

const config = [
  ...next,
  ...typescript,
  {
    // Signing in or out needs a full page load, so that no page keeps the old account's view.
    rules: { '@next/next/no-location-assign-relative-destination': 'off' },
  },
  {
    ignores: [
      '.next/',
      'src/payload-types.ts',
      'src/migrations/',
      'src/app/(payload)/admin/importMap.js',
      'playwright-report/',
      'test-results/',
    ],
  },
]

export default config
