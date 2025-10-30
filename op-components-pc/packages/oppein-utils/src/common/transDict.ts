import { syncGetDict } from './getDict'

/**
 * 同步转义字典
 * @param code
 * @param dictName
 * @returns
 */
export function transDict(code: string | undefined, dictName: string) {
  if (!code) return ''
  const dict = syncGetDict(dictName)
  const find = dict.value?.find((d) => d.value === code)
  if (find) {
    return find.label
  } else {
    if (dict.value?.length) {
      return `该code:${code}不存在于字典中`
    } else {
      return code
    }
  }
}
