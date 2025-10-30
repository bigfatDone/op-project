import store from '../store/index'
// Loading 为自定义loading
const Loading = {
  show() {
    store.dispatch('showLoading', true)
  },

  hide() {
    store.dispatch('showLoading', false)
  }
}

export function showLoading(title = '', mask = true) {
  const config = { title, mask }
  title && (config.title = title)
  uni.showLoading(config)
}

export function hideLoading() {
  uni.hideLoading()
}

export default Loading
