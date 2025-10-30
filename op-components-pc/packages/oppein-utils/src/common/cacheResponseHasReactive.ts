import { Ref, ref } from '@vue/composition-api'
/**
 * 接口_cache换了数据的话，通过这个工厂函数可以时这个数据具有响应性
 * @param updateResponse
 * @returns
 */
export function cacheResponseHasReactiveFactory<MapValue>(updateResponse: (key: string | number, cacheResponse: Ref<MapValue | null>) => Promise<void>) {
  const reactiveMap = new Map<string | number, Ref<MapValue | null>>()
  return (key: string | number) => {
    if (!key && key !== 0) return undefined
    let data = reactiveMap.get(key)
    if (!data) {
      data = ref(null)
      reactiveMap.set(key, data)
    }
    updateResponse(key, reactiveMap.get(key)!)
    return data
  }
}
