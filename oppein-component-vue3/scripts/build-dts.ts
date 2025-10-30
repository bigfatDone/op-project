import dts from 'rollup-plugin-dts'
import type { RollupOptions } from 'rollup'
import { packages } from '../meta/packages'

const configs: RollupOptions[] = []

const pluginDts = dts({
  compilerOptions: {
    preserveSymlinks: false,
  },
})
const externals: string[] = ['vue', 'element-plus']

const allPackages = [...packages]
for (const {
  external,
  name,
  dts,
} of allPackages) {
  if (!dts)
    continue

  const functionNames = ['index']

  for (const fn of functionNames) {
    const input
      = fn === 'index'
        ? `packages/${name}/index.ts`
        : `packages/${name}/${fn}/index.ts`

    configs.push({
      input,
      output: [
        { file: `packages/${name}/dist/${fn}.d.cts` },
        { file: `packages/${name}/dist/${fn}.d.mts` },
        { file: `packages/${name}/dist/${fn}.d.ts` }, // for node10 compatibility
      ],
      plugins: [pluginDts],
      external: [...externals, ...(external || [])],
    })
  }
}

export default configs
