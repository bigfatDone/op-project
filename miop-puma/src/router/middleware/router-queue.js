import store from '@/store/index'
export default (to, from, next) => {
  const _routerQueue = store.state.app.routerQueue
  if (_routerQueue[_routerQueue.length - 1] === `${to.path}->${from.path}`) {
    store.commit('app/popRoute')
  } else {
    store.commit('app/pushRoute', `${from.path}->${to.path}`)
  }
  next()
}
