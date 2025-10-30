import { debounce } from 'lodash-es'
import { ref } from 'vue-demi'
/**
 * body的宽度，窗口变化时变化
 */
export const bodyWidth = ref(0)
/**
 * body高度，窗口变化时变化
 */
export const bodyHeight = ref(0)
const resizeObserverFun = debounce((entries) => {
  const body = entries[0]
  const borderBoxSize = body.borderBoxSize[0]
  bodyWidth.value = borderBoxSize.inlineSize
  bodyHeight.value = borderBoxSize.blockSize
}, 600)
const resizeObserver = new ResizeObserver(resizeObserverFun)
resizeObserver.observe(document.body)
