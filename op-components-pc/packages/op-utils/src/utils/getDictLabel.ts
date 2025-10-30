import { getDictSync } from './getDict'

/**
 * 同步转义字典，可以直接绑定到template上
 * @param code 需要转成label的字典code，例如：“PTD”
 * @param dictName 查询code对应label的字典的名称，例如:"ROOT_Brand"
 * @returns
 */
export function getDictLabelSync(code: string | undefined, dictName: string) {
  if (!code) return ''
  const dict = getDictSync(dictName)
  const find = dict.value?.find((d) => d.value === code)
  if (find) {
    return find.label
  } else {
    return code
  }
}
