import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
// 获取当前模块的文件路径
const __filename = fileURLToPath(import.meta.url)
// 获取当前模块的目录路径
const __dirname = dirname(__filename)

export function resolvePath(...str) {
  return resolve(__dirname, ...str)
}

export const PLOP_INDEX = resolvePath('./index.mjs')

/* 模板相关 */
export const LIST_PATH = resolvePath('../plop-templates/List.hbs')
export const DETAIL_PATH = resolvePath('../plop-templates/Detail.hbs')
export const FORM_TS_PATH = resolvePath('../plop-templates/composables/formTs.hbs')
export const FORM_TS_ONLY_LIST_PATH = resolvePath('../plop-templates/composables/formTsOnlyList.hbs')
export const INDEX_TS_PATH = resolvePath('../plop-templates/composables/indexTs.hbs')
export const PERMISSION_TS_PATH = resolvePath('../plop-templates/composables/permissionTs.hbs')
export const TABLE_TS_PATH = resolvePath('../plop-templates/composables/tableTs.hbs')
export const API_TS_PATH = resolvePath('../plop-templates/apiTs.hbs')
export const ROUTE_JSON_PATH = resolvePath('../plop-templates/route.hbs')

export const BASE_JSON_PATH = resolvePath('./base.json')

// 组件模板
export const DIALOG_DETAIL_DIALOG_PATH = resolvePath('../plop-templates/components/DialogDetail/Dialog.hbs')
export const DIALOG_DETAIL_FORM_PATH = resolvePath('../plop-templates/components/DialogDetail/FormDetail.hbs')
export const DIALOG_DETAIL_INDEX_PATH = resolvePath('../plop-templates/components/DialogDetail/indexTs.hbs')
