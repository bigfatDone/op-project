import { reactive, ref } from 'vue-demi'
import { getDitByDitTypes, getTreeDictByCode } from '~pkg/request-server/api/uc'

const CACHE_DIC_DATA = {}

export function useDictData(typeList) {
  const dictData = {}
  for (let type of typeList) {
    dictData[type] = ref([])
  }

  const getDictData = async () => {
    const noCacheTypeList = []
    // 先查缓存
    for (let type of typeList) {
      if (CACHE_DIC_DATA[type]) {
        dictData[type].value = CACHE_DIC_DATA[type]
      } else {
        noCacheTypeList.push(type)
      }
    }
    if (noCacheTypeList.length === 0) {
      return dictData
    }
    const res = await getDitByDitTypes({ typeList: noCacheTypeList })
    if (res.status && res.data) {
      for (let type of noCacheTypeList) {
        dictData[type].value = res.data[type]
        CACHE_DIC_DATA[type] = res.data[type]
      }
    }
    return dictData
  }

  const getTreeDictData = async (code) => {
    if (!code && typeof code !== 'string') {
      console.error('必须传入单个字典code')
      return ref([])
    }
    if (!CACHE_DIC_DATA[code] || (CACHE_DIC_DATA[code] && CACHE_DIC_DATA[code].every((x) => !x.children || x.children.length === 0))) {
      const res = await getTreeDictByCode(code)
      const data = res.data[0].children
      handleNoDataChildren(data)
      dictData[code].value = data
      CACHE_DIC_DATA[code] = data
    } else {
      dictData[code].value = CACHE_DIC_DATA[code]
    }
    return dictData[code]
  }

  function handleNoDataChildren(arr) {
    arr.forEach((item) => {
      if (item.children && item.children.length === 0) {
        delete item.children
      } else {
        handleNoDataChildren(item.children)
      }
    })
  }

  return {
    getDictData,
    getTreeDictData,
    ...dictData
  }
}
