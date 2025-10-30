import type { Ref } from 'vue'
import { onMounted, ref } from 'vue'
import { useElementBounding, useWindowSize, watchThrottled } from '@vueuse/core'

/**
 * 元素高度自适应，高度参考为元素底部到屏幕底部的距离
 * @param elRef
 * @param offset
 * @returns
 */
// TODO: 增加minHeight参数
export function useAdaptHeight(elRef: Ref<HTMLElement>, offset: number = 60, minHeight: number = 0) {
  onMounted(() => {
    if (!elRef.value) {
      console.warn('elRef is null')
    }
  })

  const adaptHeight = ref<string>('')
  const adaptHeightNumber = ref<number>(0)
  const { top } = useElementBounding(elRef)

  const { height } = useWindowSize()
  watchThrottled(() => height.value, () => {
    const height = window.innerHeight - top.value - offset
    const _height = height < minHeight ? minHeight : height
    adaptHeight.value = `${_height.toString()}px`
  }, {
    throttle: 300,
  })

  onMounted(() => {
    const height = window.innerHeight - top.value - offset
    const _height = height < minHeight ? minHeight : height
    adaptHeightNumber.value = _height
    adaptHeight.value = `${_height.toString()}px`
  })

  return {
    adaptHeight,
    adaptHeightNumber,
  }
}
