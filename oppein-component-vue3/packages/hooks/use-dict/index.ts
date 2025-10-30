import type { ComputedRef, Ref } from 'vue-demi'
import { computed, ref } from 'vue-demi'
import { request } from '@oppein-component-plus/services'
import type { DictData } from '@oppein-component-plus/services/api'

const CACHE_DIC_DATA: Record<string, DictData[]> = {}

export function useDictData(typeList: string[] = []) {
  /**
   * 全量字典数据，key为字典类型，value为字典数据
   */
  const dictData: Record<string, Ref<DictData[]>> = {}
  for (const type of typeList) {
    dictData[type] = ref([])
  }

  function createDictData(codes: string[]) {
    if (!codes && !Array.isArray(codes)) {
      return dictData
    }
    for (const type of codes) {
      if (!dictData[type]) {
        dictData[type] = ref([])
      }
    }
    return dictData
  }

  /**
   * 请求typeList的所有字典数据，如果有缓存则直接返回缓存数据
   */
  async function getDictData(codes?: string[]) {
    const noCacheTypeList: string[] = []
    const _typeList = [...typeList]
    if (codes) {
      createDictData(codes)
      _typeList.push(...codes)
    }
    // 先查缓存
    for (const type of _typeList) {
      if (CACHE_DIC_DATA[type]) {
        dictData[type].value = CACHE_DIC_DATA[type]
      }
      else {
        noCacheTypeList.push(type)
      }
    }
    if (noCacheTypeList.length === 0) {
      return dictData
    }
    const res = await request<Record<string, DictData[]>, any>('GET_DIC_BY_TYPE', { typeList: noCacheTypeList })
    if (res.status && res.data) {
      for (const type of noCacheTypeList) {
        dictData[type].value = res.data[type]
        CACHE_DIC_DATA[type] = res.data[type]
      }
    }
    return dictData
  }

  /**
   * 指定code获取树形字典数据, 执行后会直接覆盖dictData[code].value
   * @param code
   */
  async function getTreeDictData(code: string) {
    if (!code && typeof code !== 'string') {
      console.error('必须传入单个字典code')
      return ref([])
    }
    if (!CACHE_DIC_DATA[code] || (CACHE_DIC_DATA[code] && CACHE_DIC_DATA[code].every(x => !x.children || x.children.length === 0))) {
      const res = await request<DictData[], any>('GET_TREE_DIC_BY_CODE', { code })
      const data = res.data[0].children
      if (data) {
        handleNoDataChildren(data)
        dictData[code].value = data
        CACHE_DIC_DATA[code] = data
      }
    }
    else {
      dictData[code].value = CACHE_DIC_DATA[code]
    }
    return dictData[code]
  }

  function handleNoDataChildren(arr: DictData[]) {
    arr.forEach((item) => {
      if (item.children && item.children.length === 0) {
        delete item.children
      }
      else if (item.children) {
        handleNoDataChildren(item.children)
      }
    })
  }

  /**
   * 返回字典数据，如果effective为true则过滤有效数据
   * @param effective 是否过滤有效数据
   * @returns 处理后的字典数据
   */
  function returnDictData(effective?: 0 | 1): Record<string, ComputedRef<DictData[]>> {
    const newDictData: Record<string, ComputedRef<DictData[]>> = {}
    for (const type of typeList) {
      newDictData[type] = computed(() => {
        if (effective === undefined) {
          return dictData[type].value
        }
        return filterEffectiveData(dictData[type].value)
      })
    }
    return newDictData

    // 处理所有字典数据, 如果有children，递归处理children
    function filterEffectiveData(data: DictData[]) {
      return data.filter((item) => {
        return item.effective === effective
      }).map((item) => {
        if (item.children) {
          item.children = filterEffectiveData(item.children)
        }
        return item
      })
    }
  }

  return {
    getDictData,
    getTreeDictData,
    returnDictData,
    dictData,
  }
}
