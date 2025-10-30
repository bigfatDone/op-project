import store from '@/store/index'

export default {
  bind(el, binding) {
    let isShow = store.getters['userInfo/hasPermission'](binding.value, binding.arg)
    el.style.display = isShow ? 'inline' : 'none'
  },
}
