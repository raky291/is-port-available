import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['src/index.ts'],
  format: 'esm',
  dts: true,
  exports: {
    customExports(exports) {
      return {
        ...exports,
        '.': {
          types: './dist/index.d.mts',
          default: './dist/index.mjs',
        },
      }
    },
  },
  sourcemap: true,
  clean: true,
  target: 'node22',
})
