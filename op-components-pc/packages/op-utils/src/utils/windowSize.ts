import { debounce } from 'lodash-es'
import { ref } from 'vue-demi'
/**
 * window的宽度，窗口变化时变化
 */
export const windowWidth = ref(window.innerWidth)
/**
 * window高度，窗口变化时变化
 */
export const windowHeight = ref(window.innerHeight)
const resizeListener = debounce((entries: UIEvent) => {
  windowWidth.value = window.innerWidth
  windowHeight.value = window.innerHeight
}, 600)
window.addEventListener('resize', resizeListener)
