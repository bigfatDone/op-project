import { resolve } from 'node:path'

export function resolvePath(...str: string[]) {
  return resolve(__dirname, ...str)
}

export const UTILS_PATH = resolvePath('../packages/utils/')

export const COMPONENTS_PATH = resolvePath('../packages/vue-component-plus/')

export const HOOKS_PATH = resolvePath('../packages/hooks/')

export const SERVICES_PATH = resolvePath('../packages/services/')

export const COMPONENTS_LIST_PATH = resolvePath('../packages/components/')
