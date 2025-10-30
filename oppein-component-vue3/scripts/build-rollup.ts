import esbuild from 'rollup-plugin-esbuild'
import { nodeResolve } from '@rollup/plugin-node-resolve'
import json from '@rollup/plugin-json'
import type { OutputOptions, RollupOptions } from 'rollup'
import { packages } from '../meta/packages'

const configs: RollupOptions[] = []

const pluginEsbuild = esbuild()
const pluginNodeResolve = nodeResolve()
// const pluginPure = pure()

const externals: string[] = ['vue']

const allPackages = [...packages]
for (const {
  external,
  name,
  mjs,
  cjs,
  build,
  target = 'es2018',
} of allPackages) {
  if (build === false)
    continue

  const functionNames = ['index']

  for (const fn of functionNames) {
    const input
      = fn === 'index'
        ? `packages/${name}/index.ts`
        : `packages/${name}/${fn}/index.ts`

    const output: OutputOptions[] = []

    if (mjs !== false) {
      output.push({
        file: `packages/${name}/dist/${fn}.mjs`,
        format: 'es',
      })
    }

    if (cjs !== false) {
      output.push({
        file: `packages/${name}/dist/${fn}.cjs`,
        format: 'cjs',
      })
    }

    configs.push({
      input,
      output,
      plugins: [
        target ? esbuild({ target }) : pluginEsbuild,
        pluginNodeResolve,
        json(),
      ],
      external: [...externals, ...(external || [])],
    })
  }
}

export default configs
