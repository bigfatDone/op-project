import { defineConfig } from 'vite'
import commonPlugins from './common-plugins'
import { external, globals } from './external'
import glob from 'fast-glob'
import fs from 'fs'
import { resolve, makePathCompatibly } from './utils'
import path from 'path'
import { alias, css } from './baseConfig'

async function buildEs() {
  const components = []
  const inputs = {}

  const getComponentFiles = async () => {
    const packagePath = resolve('../packages/**/package.json')
    const files = await glob([makePathCompatibly(packagePath), '!**/node_modules/**/*'])
    files.forEach((file) => {
      const content = fs.readFileSync(file, 'utf-8')
      const pkg = JSON.parse(content)
      const pkgMainPath = path.resolve(file, '../', pkg.main)
      inputs[pkg.name] = makePathCompatibly(pkgMainPath)
      components.push({
        name: pkg.name,
        lib: inputs[pkg.name]
      })
    })
  }
  await getComponentFiles()

  return defineConfig({
    plugins: commonPlugins,
    resolve: {
      alias
    },
    esbuild: {
      pure: ['console.log', 'console.info', 'console.error', 'console.warn']
    },
    css,
    build: {
      lib: {
        entry: resolve('../src/components/index.js'),
        name: 'oppein-component'
      },
      cssCodeSplit: false,
      rollupOptions: {
        input: inputs,
        external: external,
        output: [
          {
            entryFileNames: ({ facadeModuleId }) => {
              const module = components.filter((x) => x.lib === facadeModuleId)
              return `${module[0].name}/index.js`
            },
            globals: globals,
            format: 'esm',
            dir: resolve('../lib/es')
          },
          {
            entryFileNames: ({ facadeModuleId }) => {
              const module = components.filter((x) => x.lib === facadeModuleId)
              return `${module[0].name}.cjs.js`
            },
            globals: globals,
            format: 'commonjs',
            exports: 'named',
            dir: resolve('../lib/cjs')
          }
        ]
      }
    }
  })
}
export default buildEs
