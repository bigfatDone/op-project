import { reqGetDictCacheMapByTypeToPost, UCDictCacheCO } from '@src/request/mtdsbase/internal/dict/getDictCacheMapByTypeToPost/post'
import { Ref, ref } from 'vue-demi'
import { debounce } from 'lodash-es'
/** 请求已经返回的数据 */
const resultMap = new Map<string, Ref<UCDictCacheCO[] | null>>()

/** promise map */
const resultPromiseMap = new Map<string, Promise<UCDictCacheCO[]>>()
/** resolve map */
const resolveMap = new Map<string, (value: UCDictCacheCO[]) => void>()

/** 准备发起请求的字典code */
const requestParams: string[] = []

const axiosDict = async () => {
  const codes = [...requestParams]
  requestParams.length = 0
  const res = await reqGetDictCacheMapByTypeToPost({ dictTypeList: codes })
  Object.keys(res).forEach((code) => {
    const dict = res[code]

    // TODO:设计来源要前端增加一个无设计来源字段，以后后端字典里加了就删除这项
    if (code === 'ROOT_MARKET_DESIGN_SOURCE_TYPE') {
      dict.push({
        id: '',
        parentId: '',
        parentIds: '',
        value: '',
        label: '无设计来源',
        code: '',
        type: '',
        description: '',
        sort: 0,
        platformType: '',
        remarks: '',
        effective: 1,
        extendAttr1: '',
        extendAttr2: '',
        extendAttr3: '',
        parentIdsName: ''
      })
    }
    // 上面的代码不应该存在的，只是解决数据问题

    // 有需要resolve的异步获取字典时，响应他们
    const resolve = resolveMap.get(code)
    if (resolve) {
      resolve(dict)
      resolveMap.delete(code)
    }
    // 接口已经响应，删除对应的promise
    resultPromiseMap.delete(code)

    // 往已返回数据中添加至
    const result = resultMap.get(code)
    if (result) {
      if (!result.value) {
        result.value = dict
      }
    } else {
      resultMap.set(code, ref(dict))
    }
  })
}

const debounceAxiosDict = debounce(axiosDict, 600)

/**
 * 异步获取字典，做了去抖动和缓存
 * @param code
 * @param effective 是否有效，是只查有效，否查全部
 */
export async function getDict(code: string, effective?: boolean): Promise<UCDictCacheCO[]> {
  // 如果有缓存，返回缓存
  let res: UCDictCacheCO[]
  const result = resultMap.get(code)
  if (result?.value) {
    res = result.value
  } else {
    // 如果有请求中的，返回请求中的
    const resultPromise = resultPromiseMap.get(code)
    if (resultPromise) {
      res = await resultPromise
    } else {
      // 如果都没有
      // 往节流参数中塞值
      const retPromise = resultPromiseMap.get(code)
      if (retPromise) {
        // 这个字典code已经存在请求队列中了
        res = await retPromise
      } else {
        // 这个字典code没有在请求队列中
        requestParams.push(code)
        const promise = new Promise<UCDictCacheCO[]>((resolve, reject) => {
          resolveMap.set(code, resolve)
        })
        // 往请求中的塞值
        resultPromiseMap.set(code, promise)
        // 发起节流请求
        debounceAxiosDict()
        res = await promise
      }
    }
  }
  if (effective) {
    return res.filter((r) => r.effective)
  } else {
    return res
  }
}

/**
 * 同步获取字典，做了去抖动和缓存，当字典更新时需要删除这里的缓存
 */
export function getDictSync(code: string): Ref<UCDictCacheCO[] | null> {
  // 有缓存返回缓存
  const result = resultMap.get(code)
  if (result) return result

  // 往缓存中写入空数据
  const resolve = ref(null)
  resultMap.set(code, resolve)
  // 往节流参数中塞值
  requestParams.push(code)
  // 发起节流请求
  debounceAxiosDict()
  return resultMap.get(code) as Ref<UCDictCacheCO[] | null>
}
