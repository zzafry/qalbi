import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // CLAUDE.md rule 1: pages and components reach the database only through src/server/data.
  {
    files: ['src/app/**', 'src/components/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['@/server/db', '@/generated/prisma/*'], message: 'Use a function from @/server/data instead.' },
          ],
        },
      ],
    },
  },
  // CLAUDE.md rule 5: env vars are read only through src/config.
  {
    files: ['src/**'],
    ignores: ['src/config/**', 'src/server/db.ts'],
    rules: {
      'no-restricted-properties': [
        'error',
        { object: 'process', property: 'env', message: 'Read env vars through @/config/env or @/config/env.public.' },
      ],
    },
  },
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts', 'src/generated/**']),
])

export default eslintConfig
