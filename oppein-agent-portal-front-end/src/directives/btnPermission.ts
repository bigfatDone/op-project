import { DirectiveBinding } from 'vue'
import { useUserStore } from '@/store/modules/user'

export const vBtnPermission = {
  mounted(el: HTMLElement, binding: DirectiveBinding) {
    const { value: code, arg: system } = binding
    const userStore = useUserStore()

    if (userStore.isButtonPermission(code, system)) {
      el.style.display = ''
    } else {
      el.style.display = 'none'
    }
  },
}
