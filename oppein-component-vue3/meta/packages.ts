interface PackageManifest {
  name: string
  display: string
  addon?: boolean
  author?: string
  description?: string
  external?: string[]
  globals?: Record<string, string>
  manualImport?: boolean
  deprecated?: boolean
  submodules?: boolean
  build?: boolean
  cdn?: boolean
  cdnName?: string
  cjs?: boolean
  iife?: boolean
  mjs?: boolean
  dts?: boolean
  target?: string
  utils?: boolean
  copy?: string[]
}
const baseExternal = ['dayjs', 'vue-demi', '@oppein-lib/op-upload', 'axios', 'qs', 'js-base64', 'element-plus']

export const packages: PackageManifest[] = [
  {
    name: 'utils',
    display: 'Utils',
    dts: true,
    external: baseExternal.concat(['@oppein-component-plus/services']),
  },
  {
    name: 'services',
    display: 'Services',
    external: baseExternal.concat(['@oppein-component-plus/utils']),
    dts: true,
  },
  {
    name: 'hooks',
    display: 'Hooks',
    external: baseExternal.concat(['@oppein-component-plus/utils', '@oppein-component-plus/services']),
    dts: true,
  },
]
