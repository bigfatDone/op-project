import { ref } from 'vue-demi'
import { proxyGetCurrentInstance } from '@/helper/getCurrentInstance'

export default function useVModel(
  value,
  defaultValue,
  onChange,
  // eventName 不是 input 时，需要单独传入 eventName 用于事件输出
  eventName
) {
  const { emit, vnode } = proxyGetCurrentInstance()
  const internalValue = ref()
  internalValue.value = defaultValue

  // 受控模式
  if (Object.prototype.hasOwnProperty.call(vnode.componentOptions.propsData, 'value')) {
    return [
      value,
      (newValue, ...args) => {
        // input 事件为 v-model 语法糖
        emit?.('input', newValue, ...args)
        onChange?.(newValue, ...args)
        if (eventName && eventName !== 'input') {
          emit?.(eventName, newValue, ...args)
        }
      }
    ]
  }

  // 非受控模式
  return [
    internalValue,
    (newValue, ...args) => {
      internalValue.value = newValue
      onChange?.(newValue, ...args)
      if (eventName && eventName !== 'input') {
        emit?.(eventName, newValue, ...args)
      }
    }
  ]
}
