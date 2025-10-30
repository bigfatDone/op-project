import { inject, provide, ref, Ref, UnwrapRef } from '@vue/composition-api'
/**
 * 即将废弃，这部分逻辑应该写在业务代码中
 * 局部状态工厂
 * inject向父祖组件寻找是否有相同key的状态，没有的话初始化一个，并provide给子孙组件
 * @param dataFactory
 * @param stateKey
 * @returns
 */
export function localState<T>(dataFactory: () => T, stateKey: Symbol): Ref<UnwrapRef<T>> {
  const res = inject<Ref<UnwrapRef<T>>>(stateKey)
  if (res) return res
  const data = ref(dataFactory())
  provide(stateKey, data)
  return data
}
