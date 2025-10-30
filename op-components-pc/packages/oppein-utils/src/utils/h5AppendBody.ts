import { onBeforeUnmount, onMounted, ref, Ref } from '@vue/composition-api'
/**
 * 在组件挂载后把挂载的dom移动到body的最后
 * 为了解决苹果h5中，u-list组件会影响u-picker等带有定位遮罩未能覆盖整个屏幕的问题
 * @param domRef
 * @returns
 */
export function h5AppendBody<Dom>(domRef?: Ref<(Vue & Dom) | null>): Ref<(Vue & Dom) | null> {
  const refDom: Ref<(Vue & Dom) | null> = domRef || ref(null)
  onMounted(() => {
    const el = refDom.value?.$el
    if (el && el.parentNode !== document.body) {
      el.parentNode?.removeChild(el)
      document.body.appendChild(el)
    }
  })
  onBeforeUnmount(() => {
    const el = refDom.value?.$el
    if (el && el.parentNode === document.body) {
      document.body.removeChild(el)
    }
  })
  return refDom
}
